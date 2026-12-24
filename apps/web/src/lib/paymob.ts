// Card and mobile-wallet payments through Paymob's hosted checkout (server only), the same flow as shop.wheretospot.com.
//
// The order is saved first as "awaiting_confirm" and nothing ships. The customer pays on Paymob's own page
// (card numbers never touch this site). Paymob then calls /api/paymob (server to server) and sends the
// customer back to /api/paymob/return. Both are signed with the HMAC secret, and a payment counts once,
// by its transaction id, only for the order whose own payment page it came from.
//
// Settings (Cloudflare secrets, never in git): PAYMOB_SECRET_KEY, PAYMOB_PUBLIC_KEY, PAYMOB_HMAC_SECRET,
// and PAYMOB_CARD_INTEGRATION_ID and/or PAYMOB_WALLET_INTEGRATION_ID (one integration per way to pay; the customer
// picks on Paymob's page). Without the three keys and one integration, the option doesn't show. With test keys, only a
// checkout opened with ?paytest=1 shows it, and a test payment never ships an order.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NicheConfig } from '@niche-engine/core';
import { orderAlerts, orderAlert } from '../bot/alerts.ts';
import type { Outgoing } from '../bot/types.ts';
import { autoAccept } from './fulfillment.ts';
import { getNiche } from './niches.ts';
import { cardPaid, mutateOrder, orderById, type Order } from './orders.ts';
import { origin, siteUrl } from './site.ts';

type Env = Record<string, string | undefined>;

export function paymobConfig(env: Env = process.env) {
  const secretKey = env.PAYMOB_SECRET_KEY?.trim() ?? '';
  const publicKey = env.PAYMOB_PUBLIC_KEY?.trim() ?? '';
  const hmacSecret = env.PAYMOB_HMAC_SECRET?.trim() ?? '';
  const idOf = (x?: string) => { const n = Number(x?.trim() || 0); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
  const cardId = idOf(env.PAYMOB_CARD_INTEGRATION_ID), walletId = idOf(env.PAYMOB_WALLET_INTEGRATION_ID);
  if (!secretKey || !publicKey || !hmacSecret || !(cardId || walletId)) return null;
  return { secretKey, publicKey, hmacSecret, cardId, walletId, integrationIds: [cardId, walletId].filter(Boolean), test: /_test_/.test(secretKey), base: (env.PAYMOB_API_BASE || 'https://accept.paymob.com').replace(/\/$/, '') };
}

/** Can this checkout offer cards? Test keys show only to a tester (?paytest=1). */
export function cardAvailable(tester = false, env: Env = process.env): boolean {
  const c = paymobConfig(env);
  return Boolean(c && (!c.test || tester));
}

/** Which ways to pay Paymob's page offers, for the texts. */
export type PayWays = 'card' | 'wallet' | 'both';
export function payWays(env: Env = process.env): PayWays {
  const c = paymobConfig(env);
  return c?.walletId ? (c.cardId ? 'both' : 'wallet') : 'card';
}

/** What is still to pay on an order, in piastres. */
export const dueCents = (o: Pick<Order, 'quote' | 'card'>) => Math.round((o.quote.total - cardPaid(o)) * 100);

/** Payment pages one order can open (stops a script filling the order with references). */
const MAX_PAGES = 30;

const returnBase = (cfg: NicheConfig) => (process.env.PAYMOB_RETURN_BASE || origin(cfg)).replace(/\/$/, '');

/** Opens a payment page for an unpaid card order and returns its address, or null when it can't be opened now. */
export async function cardCheckoutUrl(orderId: number, fetcher: typeof fetch = fetch): Promise<string | null> {
  const c = paymobConfig();
  const before = await orderById(orderId);
  const cfg = before && getNiche(before.niche);
  if (!c || !before || !cfg || before.payment !== 'card' || before.status !== 'awaiting_confirm') return null;
  if (Object.keys(before.card?.refs ?? {}).length >= MAX_PAGES) return null;
  // Unique per attempt: Paymob refuses a reused reference.
  const ref = `ORD-${orderId}-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  const o = await mutateOrder(orderId, (x) => {
    if (x.payment !== 'card' || x.status !== 'awaiting_confirm' || dueCents(x) <= 0) return false;
    x.card = { refs: { ...x.card?.refs, [ref]: '' }, payments: x.card?.payments ?? [] };
    return true;
  });
  if (!o) return null;
  const amount = dueCents(o);
  const [first, ...rest] = o.customer.name.trim().split(/\s+/);
  const cut = (x: string, n: number) => [...x].slice(0, n).join('') || 'NA';
  const base = returnBase(cfg);
  try {
    const res = await fetcher(`${c.base}/v1/intention/`, {
      method: 'POST',
      headers: { Authorization: `Token ${c.secretKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        amount, currency: 'EGP', payment_methods: c.integrationIds,
        // One line for the whole order, so discounts and delivery always add up to the amount.
        items: [{ name: cut(`${cfg.brand.nameEn} order ${o.id}`, 50), amount, quantity: 1, description: cut(o.items.map((i) => `${i.qty}x ${i.name}`).join(', '), 255) }],
        billing_data: {
          first_name: cut(first, 50), last_name: cut(rest.join(' ') || first, 50), phone_number: `+2${o.customer.phone}`,
          email: `orders@${cfg.brand.domain ?? 'example.com'}`, street: cut(o.customer.address, 200), building: 'NA', floor: 'NA', apartment: 'NA',
          city: cut(o.customer.area, 50), state: cut(o.customer.governorate, 50), country: 'EG',
        },
        special_reference: ref,
        notification_url: `${base}/api/paymob`,
        redirection_url: `${base}/api/paymob/return`,
      }),
    });
    const body = (await res.json().catch(() => null)) as { client_secret?: string; intention_order_id?: number | string } | null;
    if (!res.ok || !body?.client_secret) {
      console.error(`[paymob] order ${orderId}: HTTP ${res.status} ${JSON.stringify(body)?.slice(0, 300)}`);
      return null;
    }
    // Paymob's own order number for this page. Its signature covers this number but not our reference, so a
    // payment is matched on both: one payment can't be reported again for another order.
    const paymobOrder = String(body.intention_order_id ?? '');
    if (paymobOrder) await mutateOrder(orderId, (x) => { if (!x.card || !(ref in x.card.refs)) return false; x.card.refs[ref] = paymobOrder; return true; });
    else console.error(`[paymob] order ${orderId}: no intention_order_id in the reply; its payment will need a manual check`);
    return `${c.base}/unifiedcheckout/?publicKey=${encodeURIComponent(c.publicKey)}&clientSecret=${encodeURIComponent(body.client_secret)}`;
  } catch (e) {
    console.error(`[paymob] order ${orderId}:`, (e as Error).message);
    return null;
  }
}

// ---------- what Paymob sends back ----------

export interface Txn { id: string; ref: string; /** Paymob's own order number (signed). */ paymobOrder: string; amountCents: number; currency: string; success: boolean; pending: boolean; reversed: boolean; /** Paid from a mobile wallet, not a card. */ wallet: boolean; label: string }

/** Paymob's signed fields, in its order (joined, then HMAC SHA-512). */
const SIGNED = ['amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction', 'id', 'integration_id', 'is_3d_secure', 'is_auth', 'is_capture',
  'is_refunded', 'is_standalone_payment', 'is_voided', 'order', 'owner', 'pending', 'source_data.pan', 'source_data.sub_type', 'source_data.type', 'success'] as const;

type Flat = Record<string, unknown>;

export function signature(t: Flat, secret: string) {
  return createHmac('sha512', secret).update(SIGNED.map((k) => String(t[k] ?? '')).join('')).digest('hex');
}

function signed(t: Flat, hmac: string | null): boolean {
  const secret = paymobConfig()?.hmacSecret;
  if (!secret || !hmac) return false;
  const a = Buffer.from(signature(t, secret)), b = Buffer.from(hmac.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

const yes = (x: unknown) => x === true || x === 'true';
const toTxn = (t: Flat, ref: unknown): Txn => ({
  id: String(t.id ?? ''), ref: String(ref ?? ''), paymobOrder: String(t.order ?? ''), amountCents: Number(t.amount_cents), currency: String(t.currency ?? ''),
  success: yes(t.success), pending: yes(t.pending), reversed: yes(t.is_voided) || yes(t.is_refunded) || yes(t.is_void) || yes(t.is_refund),
  wallet: String(t['source_data.type'] ?? '').toLowerCase() === 'wallet',
  label: [t['source_data.sub_type'], t['source_data.pan'] ? `•••• ${String(t['source_data.pan']).slice(-4)}` : ''].filter(Boolean).join(' ').slice(0, 60),
});

/** The webhook's transaction; 'bad' when the signature is wrong, null when it isn't a transaction. */
export function readWebhook(payload: unknown, hmac: string | null): Txn | 'bad' | null {
  const p = payload as { type?: string; obj?: Record<string, unknown> } | null;
  if (p?.type !== 'TRANSACTION' || !p.obj || typeof p.obj !== 'object') return null;
  const order = (p.obj.order ?? {}) as Record<string, unknown>, src = (p.obj.source_data ?? {}) as Record<string, unknown>;
  const t: Flat = { ...p.obj, order: order.id, 'source_data.pan': src.pan, 'source_data.sub_type': src.sub_type, 'source_data.type': src.type };
  return signed(t, hmac) ? toTxn(t, order.merchant_order_id) : 'bad';
}

/** The transaction in the customer's return address; null when the signature is wrong. */
export function readReturn(q: URLSearchParams): Txn | null {
  const t: Flat = Object.fromEntries(q);
  for (const k of ['pan', 'sub_type', 'type']) t[`source_data.${k}`] ??= t[`source_data_${k}`];
  t.order ??= t.order_id;
  return signed(t, q.get('hmac')) ? toTxn(t, t.merchant_order_id) : null;
}

/** Order number inside our reference "ORD-41-ab12…". The signature doesn't cover it: recordPayment checks Paymob's order number too. */
export const orderOfRef = (ref: string) => Number(/^ORD-(\d+)-[0-9a-f]{12}$/.exec(ref)?.[1] ?? 0);

export interface Recorded { order: Order | null; /** This call completed the payment (run once per order). */ completed: boolean; messages: Outgoing[] }

/**
 * Saves a successful payment on its order, once, and sends the order on its way when it's fully paid.
 * Money that arrives on an order that can't simply ship (cancelled, switched to cash, test keys) is
 * saved and flagged for the team instead.
 */
export async function recordPayment(t: Txn): Promise<Recorded> {
  const none: Recorded = { order: null, completed: false, messages: [] };
  if (!t.success || t.pending || t.reversed || !t.id || t.currency !== 'EGP' || !(t.amountCents > 0)) return none;
  const id = orderOfRef(t.ref);
  const test = paymobConfig()?.test ?? false;
  let ships = false, flagged = '';
  const saved = id ? await mutateOrder(id, (o) => {
    ships = false; flagged = '';
    const page = o.card?.refs[t.ref];
    if (!o.card || page === undefined || (page && page !== t.paymobOrder) || o.card.payments.some((p) => p.id === t.id)) return false;
    o.card.payments.push({ id: t.id, amount: t.amountCents / 100, label: t.label, at: new Date().toISOString() });
    const waiting = o.payment === 'card' && o.status === 'awaiting_confirm';
    if (!page) flagged = `card payment to check by hand in Paymob before shipping (transaction ${t.id})`;
    else if (test) flagged = 'TEST card payment (Paymob test keys), no real money: do not ship';
    else if (o.status === 'cancelled' || o.status === 'refused') flagged = `card payment arrived on a ${o.status} order: refund it in Paymob (transaction ${t.id})`;
    else if (dueCents(o) < 0) flagged = `customer paid more than the order total: check Paymob (transaction ${t.id})`;
    else if (!waiting) flagged = `paid by card after switching to cash: check what the courier collects (transaction ${t.id})`;
    else if (dueCents(o) > 0) flagged = 'card payment is less than the order total';
    else { ships = true; o.status = 'confirmed'; }
    if (flagged) o.needsAttention = flagged;
    return true;
  }) : null;
  if (!saved) {
    const o = id ? await orderById(id) : null;
    // Seen already (the webhook and the customer's return both report it): nothing to do.
    if (o?.card?.payments.some((p) => p.id === t.id)) return { order: o, completed: false, messages: [] };
    console.error(`[paymob] payment ${t.id} (${t.amountCents} piastres) matches no order: ${t.ref}`);
    return { ...none, messages: orderAlerts(o?.niche ?? process.env.DEFAULT_NICHE ?? 'coffee', [`⚠️ وصل دفع على Paymob مش لاقيله طلب: ${t.amountCents / 100} ج\nرقم العملية في Paymob: ${t.id}`]) };
  }
  const messages = orderAlerts(saved.niche, [`💳 ${flagged ? '⚠️ ' : ''}اتدفع ${(t.amountCents / 100).toLocaleString('en-US')} ج ${t.wallet ? 'بالمحفظة' : 'بالكارت'} · طلب #${saved.id}${flagged ? `\n${flagged}` : ''}\n${saved.customer.name}`]);
  if (ships) messages.push(...(getNiche(saved.niche)?.risk.autoAccept ? await autoAccept(saved.id) : orderAlert(saved, 'confirmed')));
  return { order: await orderById(saved.id), completed: ships, messages };
}

/** The unpaid order goes to cash on delivery. False when it was paid, cancelled or moved on meanwhile. */
export async function switchToCash(orderId: number): Promise<Outgoing[] | null> {
  const o = await mutateOrder(orderId, (x) => {
    if (x.payment !== 'card' || x.status !== 'awaiting_confirm' || cardPaid(x) > 0) return false;
    x.payment = 'cod'; x.status = 'confirmed';
    return true;
  });
  if (!o) return null;
  const out = orderAlerts(o.niche, [`💵 طلب #${o.id}: العميل حوّل من الكارت لكاش عند الاستلام`]);
  return [...out, ...(getNiche(o.niche)?.risk.autoAccept ? await autoAccept(o.id) : orderAlert(o, 'confirmed'))];
}

export const orderPage = (o: Order, result: string) => {
  const cfg = getNiche(o.niche)!;
  const own = process.env.PAYMOB_RETURN_BASE;
  return own ? `${own.replace(/\/$/, '')}/${o.niche}/order/${o.id}?pay=${result}` : siteUrl(cfg, `/order/${o.id}?pay=${result}`);
};
