// Card payments (Paymob): nothing ships before the money arrives, one payment counts once and for one order only.
import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOMER, freshStore } from './helpers.ts';
import { catalog } from '../src/lib/catalog.ts';
import { getNiche } from '../src/lib/niches.ts';
import { awaitsCard, cardPaid, draftOrder, orderById, type Order } from '../src/lib/orders.ts';
import { codSplit, moveOrderTo, settleShipments } from '../src/lib/fulfillment.ts';
import { orderToRow, rowToOrder, type OrderRow } from '../src/lib/store/rows.ts';
import { store } from '../src/lib/store/index.ts';
import { cardAvailable, payWays, cardCheckoutUrl, readReturn, readWebhook, recordPayment, signature, switchToCash } from '../src/lib/paymob.ts';

const KEYS = { PAYMOB_SECRET_KEY: 'egy_sk_live_x', PAYMOB_PUBLIC_KEY: 'egy_pk_live_x', PAYMOB_HMAC_SECRET: 'hmac-for-tests', PAYMOB_CARD_INTEGRATION_ID: '123' };
beforeEach(() => { freshStore(); Object.assign(process.env, KEYS); });
afterEach(() => { for (const k of Object.keys(KEYS)) delete process.env[k]; });

let next = 7000;
/** A fake Paymob: remembers the request and answers like /v1/intention/. */
const fake = (calls: { body: any; auth: string }[] = [], status = 201, withOrder = true) => (async (_u: string, init: RequestInit) => {
  calls.push({ body: JSON.parse(String(init.body)), auth: (init.headers as Record<string, string>).Authorization });
  return new Response(JSON.stringify(status < 300 ? { client_secret: 'cs_1', ...(withOrder ? { intention_order_id: ++next } : {}) } : { detail: 'no' }), { status });
}) as unknown as typeof fetch;

async function cardOrder(phone = CUSTOMER.phone, qty = 1): Promise<Order> {
  const cfg = getNiche('coffee')!, cat = await catalog();
  const p = cat.products.find((x) => x.niche === 'coffee' && x.status === 'live')!;
  const cart = [{ kind: 'item' as const, slug: p.slug, variant: p.variants[0].label, qty }];
  const quote = cat.quote(cfg, cart, { isFirstOrder: true, walletBalance: 0, useWallet: false });
  assert.ok(quote.total > 0);
  const o = await store().createOrder(draftOrder({ niche: 'coffee', status: 'awaiting_confirm', type: 'new', payment: 'card', card: { refs: {}, payments: [] }, cart, quote, customer: { ...CUSTOMER, phone } }), null);
  assert.ok(o !== 'wallet_conflict');
  return o as Order;
}

/** Opens a payment page and returns its reference and Paymob order number. */
async function open(id: number) {
  assert.match((await cardCheckoutUrl(id, fake()))!, /unifiedcheckout\/\?publicKey=egy_pk_live_x&clientSecret=cs_1$/);
  return Object.entries((await orderById(id))!.card!.refs).at(-1)!;
}

const notice = (o: Order, ref: string, paymobOrder: string, x: Record<string, unknown> = {}, id = 555) => {
  const obj = { id, amount_cents: Math.round(o.quote.total * 100), created_at: '2026-12-24T18:00:00', currency: 'EGP', error_occured: false, has_parent_transaction: false, integration_id: 123,
    is_3d_secure: true, is_auth: false, is_capture: false, is_refunded: false, is_standalone_payment: true, is_voided: false, owner: 9, pending: false, success: true,
    order: { id: Number(paymobOrder), merchant_order_id: ref }, source_data: { pan: '2346', sub_type: 'Visa', type: 'card' }, ...x };
  const flat = { ...obj, order: obj.order.id, 'source_data.pan': '2346', 'source_data.sub_type': 'Visa', 'source_data.type': 'card' };
  return { payload: { type: 'TRANSACTION', obj }, flat, hmac: signature(flat, KEYS.PAYMOB_HMAC_SECRET) };
};
const pay = async (n: ReturnType<typeof notice>) => { const t = readWebhook(n.payload, n.hmac); assert.ok(t && t !== 'bad'); return recordPayment(t); };

test('the card option needs all four settings; test keys show to a tester only', () => {
  assert.equal(cardAvailable(false, KEYS), true);
  assert.equal(cardAvailable(false, { ...KEYS, PAYMOB_HMAC_SECRET: '' }), false);
  assert.equal(cardAvailable(false, {}), false);
  const t = { ...KEYS, PAYMOB_SECRET_KEY: 'egy_sk_test_x' };
  assert.equal(cardAvailable(false, t), false);
  assert.equal(cardAvailable(true, t), true);
});

test('mobile wallets: offered next to cards, or alone, and paid the same way', async () => {
  assert.equal(payWays(KEYS), 'card');
  assert.equal(payWays({ ...KEYS, PAYMOB_WALLET_INTEGRATION_ID: '456' }), 'both');
  const only = { ...KEYS, PAYMOB_CARD_INTEGRATION_ID: '', PAYMOB_WALLET_INTEGRATION_ID: '456' };
  assert.equal(payWays(only), 'wallet');
  assert.equal(cardAvailable(false, only), true);
  assert.equal(cardAvailable(false, { ...only, PAYMOB_WALLET_INTEGRATION_ID: 'x' }), false);
  process.env.PAYMOB_WALLET_INTEGRATION_ID = '456';
  try {
    const o = await cardOrder();
    const calls: { body: any; auth: string }[] = [];
    await cardCheckoutUrl(o.id, fake(calls));
    assert.deepEqual(calls[0].body.payment_methods, [123, 456]);
  } finally { delete process.env.PAYMOB_WALLET_INTEGRATION_ID; }
  const flat: Record<string, unknown> = { id: 9, amount_cents: 100, currency: 'EGP', success: true, order: 1, 'source_data.type': 'wallet', 'source_data.sub_type': 'wallet', 'source_data.pan': '01000000123' };
  const back = readReturn(new URLSearchParams({ ...Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, String(v)])), hmac: signature(flat, KEYS.PAYMOB_HMAC_SECRET) }));
  assert.equal(back?.wallet, true);
  assert.equal(back?.label, 'wallet •••• 0123');
});

test('Paymob is asked for the exact order total, and the order waits', async () => {
  const o = await cardOrder();
  const calls: { body: any; auth: string }[] = [];
  await cardCheckoutUrl(o.id, fake(calls));
  const { body, auth } = calls[0];
  assert.equal(auth, 'Token egy_sk_live_x');
  assert.equal(body.amount, Math.round(o.quote.total * 100));
  assert.equal(body.items[0].amount, body.amount);
  assert.deepEqual(body.payment_methods, [123]);
  assert.equal(body.currency, 'EGP');
  assert.equal(body.notification_url, 'https://cairoroast.com/api/paymob');
  const now = (await orderById(o.id))!;
  assert.equal(awaitsCard(now), true);
  assert.equal(now.shipments, undefined);
});

test('a paid order is confirmed and accepted once, though both notices arrive; the courier collects nothing', async () => {
  const o = await cardOrder();
  const [ref, po] = await open(o.id);
  const n = notice(o, ref, po);
  const first = await pay(n);
  assert.equal(first.completed, true);
  const back = readReturn(new URLSearchParams({ ...Object.fromEntries(Object.entries(n.flat).map(([k, v]) => [k, String(v)])), merchant_order_id: ref, hmac: n.hmac }));
  assert.ok(back?.success);
  assert.equal((await recordPayment(back!)).completed, false);
  await settleShipments();
  const now = (await orderById(o.id))!;
  assert.equal(cardPaid(now), o.quote.total);
  assert.equal(now.status, 'accepted');
  assert.ok(Object.values(codSplit(now)).every((x) => x === 0));
});

test('wrong signature, changed amount, failed, pending or refunded payments change nothing', async () => {
  const o = await cardOrder();
  const [ref, po] = await open(o.id);
  const n = notice(o, ref, po);
  assert.equal(readWebhook(n.payload, 'bad'), 'bad');
  assert.equal(readWebhook(n.payload, null), 'bad');
  assert.equal(readWebhook({ ...n.payload, obj: { ...n.payload.obj, amount_cents: 1 } }, n.hmac), 'bad');
  assert.equal(readWebhook({ type: 'TOKEN', obj: {} }, n.hmac), null);
  for (const x of [{ success: false }, { pending: true }, { is_refunded: true }, { is_voided: true }]) await pay(notice(o, ref, po, x));
  assert.equal(cardPaid((await orderById(o.id))!), 0);
  assert.equal((await orderById(o.id))!.status, 'awaiting_confirm');
});

test('one payment cannot be reported again for another order', async () => {
  const a = await cardOrder(), b = await cardOrder('01112345678');
  const [refA, poA] = await open(a.id);
  const [refB] = await open(b.id);
  const n = notice(a, refA, poA);
  assert.equal((await pay(n)).completed, true);
  // Our reference isn't covered by Paymob's signature: swapping it keeps the signature valid.
  const swapped = readWebhook({ ...n.payload, obj: { ...n.payload.obj, order: { id: Number(poA), merchant_order_id: refB } } }, n.hmac);
  assert.ok(swapped && swapped !== 'bad');
  assert.equal((await recordPayment(swapped)).completed, false);
  assert.equal(cardPaid((await orderById(b.id))!), 0);
});

test('less than the total, a cancelled order or test keys: flagged for the team, never shipped', async () => {
  const less = await cardOrder();
  const [r1, p1] = await open(less.id);
  assert.equal((await pay(notice(less, r1, p1, { amount_cents: 100 }))).completed, false);
  assert.match((await orderById(less.id))!.needsAttention!, /less than/);

  const gone = await cardOrder('01112345678');
  const [r2, p2] = await open(gone.id);
  await moveOrderTo(gone.id, 'cancelled', ['awaiting_confirm']);
  await pay(notice(gone, r2, p2));
  const g = (await orderById(gone.id))!;
  assert.equal(g.status, 'cancelled');
  assert.match(g.needsAttention!, /refund it in Paymob/);

  const t = await cardOrder('01212345678');
  const [r3, p3] = await open(t.id);
  process.env.PAYMOB_SECRET_KEY = 'egy_sk_test_x';
  await pay(notice(t, r3, p3));
  assert.equal((await orderById(t.id))!.status, 'awaiting_confirm');
  assert.match((await orderById(t.id))!.needsAttention!, /TEST/);
});

test('without Paymob’s order number the money is saved but a person checks it first', async () => {
  const o = await cardOrder();
  await cardCheckoutUrl(o.id, fake([], 201, false));
  const [ref] = Object.keys((await orderById(o.id))!.card!.refs);
  assert.equal((await pay(notice(o, ref, '1'))).completed, false);
  assert.match((await orderById(o.id))!.needsAttention!, /check by hand/);
});

test('switching to cash ships cash on delivery for the full amount; a late card payment is flagged', async () => {
  const o = await cardOrder();
  const [ref, po] = await open(o.id);
  assert.ok(await switchToCash(o.id));
  await settleShipments();
  const cash = (await orderById(o.id))!;
  assert.equal(cash.payment, 'cod');
  assert.notEqual(cash.status, 'awaiting_confirm');
  assert.equal(Object.values(codSplit(cash)).reduce((a, b) => a + b, 0), o.quote.total);
  assert.equal(await cardCheckoutUrl(o.id, fake()), null);
  await pay(notice(o, ref, po));
  assert.match((await orderById(o.id))!.needsAttention!, /after switching to cash/);
  assert.equal(await switchToCash(o.id), null);
});

test('cancelling a paid order tells the team to refund it', async () => {
  const o = await cardOrder();
  const [ref, po] = await open(o.id);
  await pay(notice(o, ref, po));
  await settleShipments();
  await moveOrderTo(o.id, 'cancelled', ['confirmed', 'accepted']);
  assert.match((await orderById(o.id))!.needsAttention!, /refund .* in Paymob/);
});

test('a payment page that cannot open leaves the order waiting', async () => {
  const o = await cardOrder();
  assert.equal(await cardCheckoutUrl(o.id, fake([], 400)), null);
  assert.equal(awaitsCard((await orderById(o.id))!), true);
});

test('a card order is stored without a database change and reads back the same', async () => {
  const o = await cardOrder();
  await open(o.id);
  const x = (await orderById(o.id))!;
  const row = orderToRow(x);
  assert.equal(row.payment, 'instapay', 'the payment column allows cod and instapay only');
  const back = rowToOrder({ ...row, id: x.id, created_at: x.createdAt } as OrderRow);
  assert.equal(back.payment, 'card');
  assert.deepEqual(back.card, x.card);
  assert.equal('card' in back.customer, false);
  assert.equal(rowToOrder({ ...orderToRow({ ...x, payment: 'instapay', card: undefined }), id: 1, created_at: x.createdAt } as OrderRow).payment, 'instapay');
  assert.equal(rowToOrder({ ...orderToRow({ ...x, payment: 'cod' }), id: 1, created_at: x.createdAt } as OrderRow).payment, 'cod');
});
