// Admin → Money: what came in, what each order really cost (coffee, Bosta, package) and what is left.
// Pure: orders, products and costs in, numbers out (tested).
import { codSplit } from './fulfillment.ts';
import type { Order } from './orders.ts';
import { variantOf } from './product-stats.ts';
import { countedStock, type Product } from './types.ts';

/**
 * A cost that isn't on any single order. A Bosta package is prepaid: its price is shared out over the
 * shipments it covers (price ÷ orders, from `date` until `until` or the next package). The rest (pickups,
 * ads, bags…) comes off the total of the period its date falls in. A `monthly` one (a salary) counts on its
 * date and again on that day of every month, up to `until` when it has one.
 */
export interface Cost { id: string; date: string; kind: 'package' | 'other'; label: string; amount: number; orders?: number; until?: string; monthly?: boolean }

export const COSTS_KEY = (niche: string) => `money:costs:${niche}`;

export function parseCosts(raw: string | null): Cost[] {
  try { const x = JSON.parse(raw ?? '[]'); return Array.isArray(x) ? (x as Cost[]) : []; } catch { return []; }
}

const cairoDay = (iso: string) => new Date(Date.parse(iso) + 2 * 36e5).toISOString().slice(0, 10);

/** How many times a cost was paid from day `from` up to today (days as YYYY-MM-DD). The 31st falls on a short month's last day. */
export function timesPaid(c: Cost, from: string, today: string): number {
  if (!c.monthly) return c.date >= from ? 1 : 0;
  const [y, m, d] = c.date.split('-').map(Number);
  const end = c.until && c.until < today ? c.until : today;
  for (let k = 0, n = 0; ; k++) {
    const last = new Date(Date.UTC(y, m + k, 0)).getUTCDate();
    const day = new Date(Date.UTC(y, m - 1 + k, Math.min(d, last))).toISOString().slice(0, 10);
    if (day > end) return n;
    if (day >= from) n++;
  }
}

/** A shipment's part of the prepaid package it went out on. */
export function packageShare(costs: Cost[], shippedAt: string): number {
  const day = cairoDay(shippedAt);
  const p = costs.filter((c) => c.kind === 'package' && c.date <= day && (c.orders ?? 0) > 0).sort((a, b) => b.date.localeCompare(a.date))[0];
  return p && !(p.until && day > p.until) ? p.amount / p.orders! : 0;
}

export interface MoneyRow {
  order: Order;
  group: 'done' | 'open' | 'lost';
  /** What the customer pays for the order (0 when it was refused or cancelled). */
  sales: number;
  /** Buying price of the goods; null when a product has none. */
  goods: number | null;
  /** Bosta's charge with VAT; null when unknown (no Bosta number, or not read yet). */
  fee: number | null;
  share: number;
  /** Left after goods and shipping, with what is known. */
  net: number;
  /** Something above is unknown, so `net` is too high. */
  partial: boolean;
  tracking?: string;
  /** Cash Bosta collected (delivered) or will collect (open). */
  bosta: number;
  /** The rest of the total: transfer, deposit, card, or cash in hand. */
  direct: number;
}

function goodsCost(o: Order, products: Map<string, Product>): number | null {
  let sum = 0;
  for (const i of o.items) {
    const p = products.get(i.productId);
    const cost = i.unitCost ?? (p ? p.cost?.[variantOf(p, i.variant)] : undefined);
    if (cost === undefined) return null;
    sum += cost * i.qty;
  }
  return sum;
}

export function moneyRow(o: Order, products: Map<string, Product>, costs: Cost[]): MoneyRow {
  const group = o.status === 'delivered' ? 'done' : o.status === 'refused' || o.status === 'cancelled' ? 'lost' : 'open';
  const ships = Object.values(o.shipments ?? {}).filter((s) => s.status !== 'cancelled' && !s.tracking.startsWith('DEMO'));
  const fee = ships.length && ships.every((s) => s.fee !== undefined) ? ships.reduce((n, s) => n + s.fee!, 0) : null;
  const share = ships.reduce((n, s) => n + packageShare(costs, s.madeAt ?? o.createdAt), 0);
  const sales = group === 'lost' ? 0 : o.quote.total;
  const goods = group === 'lost' ? 0 : goodsCost(o, products);
  const bosta = group === 'lost' ? 0 : ships.length ? ships.reduce((n, s) => n + s.cod, 0)
    : group === 'open' ? Object.values(codSplit(o)).reduce((a, b) => a + b, 0) : 0;
  return {
    order: o, group, sales, goods, fee, share, net: sales - (goods ?? 0) - (fee ?? 0) - share,
    partial: goods === null || (fee === null && (group === 'done' || ships.length > 0)),
    ...(ships[0] ? { tracking: ships[0].tracking } : {}), bosta, direct: Math.max(0, sales - bosta),
  };
}

export interface StockRow { product: Product; option: string; units: number; cost: number | null; price: number; profit: number | null }

/**
 * What the counted stock is worth. Profit is at today's prices, before delivery and ads, and only over
 * goods with a buying price: the others are counted in `unpriced`, never guessed.
 */
export function stockReport(products: Product[]) {
  const rows: StockRow[] = products.flatMap((p) => p.variants.map((v) => {
    const units = Math.max(0, countedStock(v)), cost = p.cost?.[v.label] ?? null, price = v.price ?? p.price;
    return { product: p, option: v.label, units, cost, price, profit: cost === null ? null : (price - cost) * units };
  })).filter((r) => r.units > 0).sort((a, b) => b.price * b.units - a.price * a.units);
  const sum = (f: (r: StockRow) => number) => rows.reduce((n, r) => n + f(r), 0);
  return {
    rows, units: sum((r) => r.units), cost: sum((r) => (r.cost ?? 0) * r.units), sale: sum((r) => r.price * r.units), profit: sum((r) => r.profit ?? 0),
    unpriced: { units: sum((r) => (r.cost === null ? r.units : 0)), sale: sum((r) => (r.cost === null ? r.price * r.units : 0)) },
  };
}

export interface MoneyReport {
  rows: MoneyRow[];
  done: { orders: number; sales: number; goods: number; fees: number; share: number; other: number; net: number; bosta: number; direct: number; chargedShipping: number };
  /** Shipping spent on orders that came back. */
  lostShipping: number;
  open: { orders: number; toCollect: number; net: number };
  /** Average real shipping cost of a delivered order whose charge is known. */
  perShipment: number | null;
  unknown: { fee: number; goods: number };
}

/** The report for orders placed from `since` on ('' = all time). */
export function moneyReport(orders: Order[], productList: Product[], costs: Cost[], since = '', now = new Date()): MoneyReport {
  const products = new Map(productList.map((p) => [p.id, p]));
  const rows = orders.filter((o) => o.createdAt >= since).map((o) => moneyRow(o, products, costs))
    // A cancelled order that never shipped cost nothing: leave it out.
    .filter((r) => r.group !== 'lost' || r.tracking);
  const sum = (list: MoneyRow[], f: (r: MoneyRow) => number) => list.reduce((n, r) => n + f(r), 0);
  const done = rows.filter((r) => r.group === 'done'), open = rows.filter((r) => r.group === 'open'), lost = rows.filter((r) => r.group === 'lost');
  const known = done.filter((r) => r.fee !== null);
  const perShipment = known.length ? sum(known, (r) => r.fee! + r.share) / known.length : null;
  const lostShipping = sum(lost, (r) => (r.fee ?? 0) + r.share);
  const other = costs.filter((c) => c.kind === 'other').reduce((n, c) => n + c.amount * timesPaid(c, since.slice(0, 10), cairoDay(now.toISOString())), 0);
  return {
    rows,
    done: {
      orders: done.length, sales: sum(done, (r) => r.sales), goods: sum(done, (r) => r.goods ?? 0), fees: sum(done, (r) => r.fee ?? 0), share: sum(done, (r) => r.share), other,
      net: sum(done, (r) => r.net) - lostShipping - other, bosta: sum(done, (r) => r.bosta), direct: sum(done, (r) => r.direct), chargedShipping: sum(done, (r) => r.order.quote.shipping),
    },
    lostShipping,
    // An open order without its charge yet: count the usual shipping cost, so the expected profit isn't too rosy.
    open: { orders: open.length, toCollect: sum(open, (r) => r.bosta), net: sum(open, (r) => (r.fee === null ? r.sales - (r.goods ?? 0) - (perShipment ?? 0) : r.net)) },
    perShipment,
    unknown: { fee: done.filter((r) => r.fee === null).length, goods: [...done, ...open].filter((r) => r.goods === null).length },
  };
}
