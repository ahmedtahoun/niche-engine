// Puts Bosta's number, cash and charges on our orders: shipments made by hand in Bosta's dashboard (or whose
// number was lost) are found by our reference, or by the customer's phone, and their fees are read.
import { deliver } from '../bot/transport.ts';
import { BostaError, STATE_CODES, listDeliveries, viewDelivery, type DeliveryView } from './bosta.ts';
import { applyTracking, codSplit } from './fulfillment.ts';
import { mutateOrder, type Order, type Shipment } from './orders.ts';
import { store } from './store/index.ts';

const DAY = 864e5;
/** A shipment made by hand goes out within days of its order. */
const WINDOW = 10 * DAY;
const linked = (o: Order) => Object.values(o.shipments ?? {}).filter((s) => s.status !== 'cancelled');
const cash = (o: Order) => Object.values(codSplit(o)).reduce((a, b) => a + b, 0);

/**
 * Which Bosta shipment belongs to which order that has none. Our own reference ("1030-bonds") wins. Without a
 * reference: same phone, made from a day before to 10 days after the order; the same cash first, then the
 * nearest date. A reference from another shop on the account is never used, nor one shipment twice.
 * A cancelled order gets one only when no other order of that customer fits.
 */
export function matchDeliveries(orders: Order[], deliveries: DeliveryView[]): Map<number, DeliveryView> {
  const out = new Map<number, DeliveryView>();
  const used = new Set(orders.flatMap((o) => Object.values(o.shipments ?? {}).map((s) => s.tracking)));
  const need = orders.filter((o) => !linked(o).length && Object.keys(o.sellerState).length === 1);
  const take = (o: Order, d: DeliveryView) => { out.set(o.id, d); used.add(d.tracking); };
  for (const o of need) {
    const d = deliveries.find((x) => !used.has(x.tracking) && x.reference === `${o.id}-${Object.keys(o.sellerState)[0]}`);
    if (d) take(o, d);
  }
  const free = deliveries.filter((d) => !d.reference && d.madeAt && d.state !== 48 && d.state !== 49);
  for (const live of [true, false]) {
    const pairs = need.filter((o) => !out.has(o.id) && (o.status !== 'cancelled') === live).flatMap((o) => free
      .filter((d) => d.phone === o.customer.phone)
      .map((d) => ({ o, d, gap: Date.parse(d.madeAt!) - Date.parse(o.createdAt), off: Math.abs(d.cod - cash(o)) <= 1 ? 0 : 1 }))
      .filter((x) => x.gap > -DAY && x.gap < WINDOW))
      .sort((a, b) => a.off - b.off || Math.abs(a.gap) - Math.abs(b.gap));
    for (const { o, d } of pairs) if (!out.has(o.id) && !used.has(d.tracking)) take(o, d);
  }
  return out;
}

/** Saves a Bosta shipment on an order that has none. An order still on its way then follows Bosta's status. */
async function attach(o: Order, d: DeliveryView): Promise<boolean> {
  const seller = Object.keys(o.sellerState)[0];
  const status = STATE_CODES[d.state] ?? 'created';
  const active = ['confirmed', 'accepted', 'picked'].includes(o.status);
  const s: Shipment = {
    deliveryId: d.deliveryId, tracking: d.tracking, cod: d.cod, updatedAt: new Date().toISOString(),
    ...(active ? { status: 'created' as const } : { status, state: d.state }),
    ...(d.fee !== undefined ? { fee: d.fee } : {}), ...(d.madeAt ? { madeAt: d.madeAt } : {}),
  };
  const saved = await mutateOrder(o.id, (x) => { if (linked(x).length) return false; x.shipments = { ...x.shipments, [seller]: s }; return true; });
  if (saved && active && STATE_CODES[d.state]) await deliver(await applyTracking(d.tracking, status, { state: d.state, note: d.note }));
  return Boolean(saved);
}

/** Reads one shipment's cash and charge from Bosta and keeps them on its order. */
async function readCharge(o: Order, tracking: string): Promise<boolean> {
  const d = await viewDelivery(o.niche, tracking);
  if (d.fee === undefined) return false;
  return Boolean(await mutateOrder(o.id, (x) => {
    const s = Object.values(x.shipments ?? {}).find((y) => y.tracking === tracking);
    if (!s) return false;
    s.fee = d.fee;
    if (d.madeAt) s.madeAt = d.madeAt;
    // A return shipment reports no cash; a delivered one reports what was collected.
    if (d.state === 45) s.cod = d.cod;
    return true;
  }));
}

/** Orders per run: Cloudflare limits how many calls one request may make. */
const PER_RUN = 10;
const FINAL = ['delivered', 'returned'];
const waiting = (o: Order) => Object.values(o.shipments ?? {}).filter((s) => FINAL.includes(s.status) && s.fee === undefined && !s.tracking.startsWith('DEMO'));

export interface Pulled { linked: number; charges: number; left: number; error?: string }

/** Finds missing Bosta numbers and reads missing charges, a few orders at a time. `left` says how many remain. */
export async function pullFromBosta(niche: string): Promise<Pulled> {
  let error: string | undefined, links = 0, charges = 0, budget = PER_RUN;
  let orders = await store().listOrders({ niche, limit: 1000 });
  const need = orders.filter((o) => !linked(o).length);
  let found = new Map<number, DeliveryView>();
  if (need.length) {
    try {
      const since = new Date(Math.min(...need.map((o) => Date.parse(o.createdAt))) - DAY).toISOString();
      found = matchDeliveries(orders, await listDeliveries(niche, since));
    } catch (e) { error = (e as Error).message; }
  }
  for (const [id, d] of found) {
    if (budget-- <= 0) break;
    if (await attach(orders.find((o) => o.id === id)!, d)) links++;
  }
  if (links) orders = await store().listOrders({ niche, limit: 1000 });
  const open = orders.flatMap((o) => waiting(o).map((s) => ({ o, s })));
  for (const { o, s } of open.slice(0, PER_RUN)) {
    try { if (await readCharge(o, s.tracking)) charges++; } catch (e) { error = (e as Error).message; }
  }
  return { linked: links, charges, left: Math.max(0, found.size - links) + (open.length - charges), ...(error ? { error } : {}) };
}

/** Sets or removes ('') the Bosta number of an order by hand. Returns what went wrong, or null. */
export async function setTracking(o: Order, tracking: string): Promise<string | null> {
  const seller = Object.keys(o.sellerState)[0];
  if (Object.keys(o.sellerState).length !== 1) return 'This order has several sellers.';
  const drop = () => mutateOrder(o.id, (x) => { if (!x.shipments?.[seller]) return false; delete x.shipments[seller]; return true; });
  if (!tracking) { await drop(); return null; }
  if (!/^\d{6,15}$/.test(tracking)) return 'A Bosta number is 6 to 15 digits.';
  const [other] = await store().listOrders({ tracking, limit: 1 });
  if (other) return other.id === o.id ? null : `That number is already on order #${other.id}.`;
  let d: DeliveryView;
  try { d = await viewDelivery(o.niche, tracking); } catch (e) { return e instanceof BostaError && e.status === 404 ? 'Bosta has no shipment with that number.' : (e as Error).message; }
  await drop();
  return (await attach({ ...o, shipments: {} }, d)) ? null : 'The order changed meanwhile. Try again.';
}
