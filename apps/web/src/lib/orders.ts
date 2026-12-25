// Orders. Stored in the database; every change goes through mutateOrder(), which
// re-reads the order, applies the change and saves it only if nobody else changed
// it in between (otherwise it retries with the fresh copy).
import { store } from './store/index.ts';
import type { CartLine, OrderItem, Quote } from './types.ts';

export type OrderStatus = 'awaiting_confirm' | 'confirmed' | 'accepted' | 'picked' | 'delivered' | 'refused' | 'cancelled';
/** Each seller's part of a (possibly multi-seller) order. */
export type SellerPart = 'pending' | 'accepted' | 'rejected' | 'handed';

/** One Bosta delivery per seller per order. */
export interface Shipment {
  deliveryId: string;
  tracking: string;
  status: 'created' | 'picked' | 'in_transit' | 'delivered' | 'returned' | 'exception' | 'cancelled';
  cod: number;
  /** Bosta's own state code (bosta.ts BOSTA_STATES), its reason for a failed attempt, and when it last changed. */
  state?: number;
  note?: string;
  updatedAt?: string;
  /** What Bosta charges for it, VAT included (a prepaid package is on top), and when it was created at Bosta. */
  fee?: number;
  madeAt?: string;
}

export const ORDER_SOURCES = ['web', 'whatsapp', 'phone', 'instagram', 'facebook', 'other'] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export interface Order {
  id: number;
  niche: string;
  status: OrderStatus;
  createdAt: string;
  deliveredAt?: string;
  type: 'new' | 'repeat';
  payment: 'cod' | 'instapay' | 'card';
  /** Card payments (Paymob): the payment pages opened (our reference → Paymob's order number) and the money received. */
  card?: { refs: Record<string, string>; payments: { id: string; amount: number; label: string; at: string }[] };
  /** Delivery details as typed at checkout. */
  customer: { name: string; phone: string; governorate: string; area: string; address: string; landmark: string; /** Bosta district picked at checkout (area is its name). */ districtId?: string };
  cart: CartLine[];
  quote: Quote;
  items: OrderItem[];
  sellerState: Record<string, SellerPart>;
  shipments?: Record<string, Shipment>;
  promoCode?: string;
  /** Where the order came from (website by default; the admin adds WhatsApp, phone… orders). */
  source?: OrderSource;
  /** Campaign link the customer arrived from (utm_… or an ad click), kept on website orders. */
  utm?: Utm;
  needsAttention?: string;
  /** Changes on every save; an update based on an older version is refused. */
  version: number;
}

export interface Utm { source?: string; medium?: string; campaign?: string; content?: string }

/** Cleans campaign tags from the browser: short, plain text, lower case; null when there's nothing. */
export function cleanUtm(raw: unknown): Utm | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: Utm = {};
  for (const k of ['source', 'medium', 'campaign', 'content'] as const) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v !== 'string') continue;
    const clean = v.toLowerCase().replace(/[^\p{L}\p{N} ._\-]/gu, '').trim().slice(0, 60);
    if (clean) out[k] = clean;
  }
  return Object.keys(out).length ? out : null;
}

/** "instagram / box_launch" for the admin. */
export const utmLabel = (u?: Utm) => (u ? [u.source, u.campaign].filter(Boolean).join(' / ') : '');

export type OrderDraft = Omit<Order, 'id' | 'createdAt' | 'items' | 'sellerState' | 'version'>;

/** Money received by card on an order (EGP). */
export const cardPaid = (o: Pick<Order, 'card'>) => (o.card?.payments ?? []).reduce((a, p) => a + p.amount, 0);
/** A card order whose payment hasn't arrived yet: nothing ships until it does. */
export const awaitsCard = (o: Pick<Order, 'payment' | 'status' | 'card' | 'quote'>) => o.payment === 'card' && o.status === 'awaiting_confirm' && cardPaid(o) < o.quote.total;
export const PAYMENT_LABEL: Record<Order['payment'], string> = { cod: 'cash on delivery', instapay: 'InstaPay', card: 'card (Paymob)' };

/** Adds the per-seller fields to a new order. */
export function draftOrder(o: OrderDraft): Omit<Order, 'id' | 'createdAt' | 'version'> {
  const items = o.quote.items;
  const sellerState = Object.fromEntries([...new Set(items.map((i) => i.sellerId))].map((s) => [s, 'pending' as SellerPart]));
  return { ...o, items, sellerState };
}

export async function getOrder(niche: string, id: number): Promise<Order | null> {
  const o = await store().getOrder(id);
  return o && o.niche === niche ? o : null;
}

export const orderById = (id: number) => store().getOrder(id);

/** A customer's orders in one niche, newest first (cancelled ones left out). */
export async function ordersFor(phone: string, niche: string): Promise<Order[]> {
  return (await store().listOrders({ phone, niche })).filter((o) => o.status !== 'cancelled');
}

/**
 * Applies `change` to the latest copy of an order and saves it.
 * `change` returns false when the change isn't allowed (nothing is saved).
 * It may run more than once if another request changed the order at the same
 * time, so it must only edit the order: send messages after this returns.
 */
export async function mutateOrder(id: number, change: (o: Order) => boolean): Promise<Order | null> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const o = await store().getOrder(id);
    if (!o || !change(o)) return null;
    const saved = await store().updateOrder(o);
    if (saved) return saved;
  }
  throw new Error(`order ${id}: too many concurrent changes`);
}

// ---------- pure state changes (used inside mutateOrder) ----------

export function applyStatus(o: Order, from: OrderStatus[], to: OrderStatus): boolean {
  if (!from.includes(o.status)) return false;
  o.status = to;
  if (to === 'delivered') o.deliveredAt = new Date().toISOString();
  return true;
}

/** Updates one seller's part and rolls the order status forward when every seller is done. */
export function applySellerPart(o: Order, sellerId: string, part: SellerPart): boolean {
  if (!(sellerId in o.sellerState) || !['confirmed', 'accepted'].includes(o.status)) return false;
  const current = o.sellerState[sellerId];
  const allowed: Record<SellerPart, SellerPart[]> = { pending: [], accepted: ['pending'], rejected: ['pending'], handed: ['accepted'] };
  if (!allowed[part].includes(current)) return false;
  o.sellerState[sellerId] = part;
  const parts = Object.values(o.sellerState);
  if (part === 'rejected') o.needsAttention = 'seller_rejected';
  if (parts.every((p) => p === 'accepted' || p === 'handed')) o.status = 'accepted';
  if (parts.every((p) => p === 'handed')) o.status = 'picked';
  return true;
}

export const itemsOfSeller = (o: Order, sellerId: string) => o.items.filter((i) => i.sellerId === sellerId);

/**
 * The same order sent twice (a double tap, or a resend after a network drop): same cart and
 * delivery details from the same phone within two minutes. Checkout returns the first one.
 */
export const DUPLICATE_WINDOW_MS = 2 * 60_000;
export function findDuplicate(recent: Order[], o: { cart: CartLine[]; customer: Order['customer'] }, now = Date.now()): Order | null {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const who = (c: Order['customer']) => [c.phone, c.name, c.governorate, c.area, c.address, c.landmark];
  return recent.find((x) => x.status !== 'cancelled' && now - Date.parse(x.createdAt) < DUPLICATE_WINDOW_MS && same(x.cart, o.cart) && same(who(x.customer), who(o.customer))) ?? null;
}

/**
 * What each line of an order is made of, by line key: the products inside a box, one entry for a plain product.
 * Read from the order's own saved items (they follow the lines, in order), so it stays right when a box changes
 * later. Stops at the first line that doesn't add up, rather than guess.
 */
export function lineContents(q: Pick<Order['quote'], 'lines' | 'items'>): Record<string, Order['items']> {
  const out: Record<string, Order['items']> = {};
  let at = 0;
  for (const l of q.lines) {
    const mine: Order['items'] = [];
    let sum = 0;
    while (at < q.items.length && sum < l.amount) {
      const i = q.items[at++];
      mine.push(i);
      sum += i.unitPrice * i.qty;
    }
    if (sum !== l.amount) break;
    out[l.key] = mine;
  }
  return out;
}
