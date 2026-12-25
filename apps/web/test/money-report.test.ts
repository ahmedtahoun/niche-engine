// Admin → Money: the profit of an order, package shares, and linking Bosta shipments to orders.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { freshStore, makeOrder } from './helpers.ts';
import { matchDeliveries, pullFromBosta, setTracking } from '../src/lib/bosta-link.ts';
import type { DeliveryView } from '../src/lib/bosta.ts';
import { queueShipment } from '../src/lib/fulfillment.ts';
import { moneyReport, packageShare, parseCosts, stockReport, timesPaid, type Cost } from '../src/lib/money-report.ts';
import { orderById, type Order } from '../src/lib/orders.ts';
import type { Product } from '../src/lib/types.ts';

const pack: Cost = { id: 'p', date: '2026-11-25', kind: 'package', label: 'x', amount: 2000, orders: 20, until: '2026-12-25' };
const PRODUCT = { id: 'amber', variants: [{ label: '250', stock: 1 }], cost: { 250: 171 } } as unknown as Product;
let n = 1;
const order = (o: Partial<Order> & { total?: number; cod?: number; fee?: number; tracking?: string; qty?: number } = {}): Order => ({
  id: n++, niche: 'coffee', status: 'delivered', type: 'new', payment: 'cod', createdAt: '2026-12-10T10:00:00.000Z', version: 0, sellerState: { bonds: 'handed' }, cart: [],
  customer: { name: 'منى', phone: '01012345678', governorate: 'القاهرة', area: '', address: '', landmark: '' },
  items: [{ sellerId: 'bonds', productId: 'amber', name: 'أمبر', variant: '250', qty: o.qty ?? 1, unitPrice: 410 }],
  quote: { total: o.total ?? 500, shipping: 90, deposit: 0, depositRequired: false } as Order['quote'],
  ...(o.tracking ? { shipments: { bonds: { deliveryId: 'd', tracking: o.tracking, status: 'delivered' as const, cod: o.cod ?? 500, ...(o.fee !== undefined ? { fee: o.fee } : {}), madeAt: '2026-12-10T12:00:00.000Z' } } } : {}),
  ...o,
}) as Order;

test('a package is shared over its orders, inside its dates; the newest one counts', () => {
  assert.equal(packageShare([pack], '2026-12-01T10:00:00Z'), 100);
  assert.equal(packageShare([pack], '2026-11-24T10:00:00Z'), 0);
  assert.equal(packageShare([pack], '2026-12-26T10:00:00Z'), 0);
  assert.equal(packageShare([pack, { ...pack, id: 'q', date: '2026-12-05', amount: 1000 }], '2026-12-10T10:00:00Z'), 50);
  assert.deepEqual(parseCosts('nonsense'), []);
});

test('net profit: sales minus coffee, Bosta, package, returns and other costs', () => {
  const costs: Cost[] = [pack, { id: 'o', date: '2026-12-11', kind: 'other', label: 'Ads', amount: 50 }];
  const r = moneyReport([
    order({ tracking: '11111111', fee: 26.22 }),
    order({ tracking: '22222222', fee: 11.4, cod: 0 }), // paid by transfer
    order({ status: 'cancelled', tracking: '33333333', fee: 26.22 }), // came back
    order({ status: 'cancelled' }), // never shipped: left out
    order({ status: 'accepted' }),
  ], [PRODUCT], costs);
  assert.equal(r.rows.length, 4);
  assert.equal(r.done.sales, 1000);
  assert.equal(r.done.goods, 342);
  assert.equal(Math.round(r.lostShipping * 100), 12622);
  assert.equal(Math.round(r.done.net * 100), Math.round((1000 - 342 - 37.62 - 200 - 126.22 - 50) * 100));
  assert.deepEqual([r.done.bosta, r.done.direct], [500, 500]);
  assert.equal(r.open.toCollect, 500);
  assert.deepEqual(r.unknown, { fee: 0, goods: 0 });
});

test('a monthly cost counts once a month until it is stopped', () => {
  const pay: Cost = { id: 'm', date: '2026-12-25', kind: 'other', label: 'Salary', amount: 1000, monthly: true };
  assert.equal(timesPaid(pay, '', '2026-12-24'), 0);
  assert.equal(timesPaid(pay, '', '2027-01-24'), 1);
  assert.equal(timesPaid(pay, '', '2027-02-25'), 3);
  assert.equal(timesPaid(pay, '2027-01-26', '2027-02-25'), 1);
  assert.equal(timesPaid({ ...pay, until: '2027-01-30' }, '', '2027-06-01'), 2);
  assert.equal(timesPaid({ ...pay, date: '2027-01-31' }, '', '2027-02-28'), 2, 'short month');
  assert.equal(timesPaid({ ...pay, monthly: undefined }, '', '2027-06-01'), 1);
  assert.equal(moneyReport([], [], [pay], '', new Date('2027-02-26T10:00:00Z')).done.net, -3000);
});

test('unknown charges and buying prices are flagged, not hidden', () => {
  const r = moneyReport([order(), order({ tracking: '44444444', fee: 10, items: [{ sellerId: 'bonds', productId: 'new', name: 'x', variant: '250', qty: 1, unitPrice: 450 }] })], [PRODUCT], []);
  assert.deepEqual(r.unknown, { fee: 1, goods: 1 });
  assert.ok(r.rows.every((x) => x.partial));
});

test('stock: worth at buying and selling price; goods without a buying price are set apart', () => {
  const p = (o: object) => ({ price: 400, ...o }) as unknown as Product;
  const s = stockReport([
    p({ id: 'a', variants: [{ label: '250', stock: 7 }, { label: '1k', stock: 999, counted: 0, price: 1480 }], cost: { 250: 171, '1k': 685 } }),
    p({ id: 'b', variants: [{ label: '250', stock: 999, counted: 2, price: 500 }] }),
  ]);
  assert.deepEqual([s.units, s.cost, s.sale, s.profit], [9, 1197, 3800, 1603]);
  assert.deepEqual(s.unpriced, { units: 2, sale: 1000 });
  assert.equal(s.rows.length, 2);
});

const dv = (o: Partial<DeliveryView>): DeliveryView => ({ deliveryId: 'x', tracking: String(80000000 + n++), reference: '', phone: '01012345678', cod: 500, state: 45, note: '', madeAt: '2026-12-11T10:00:00.000Z', ...o });

test('matching: our reference, then phone with the same cash, never another shop or twice', () => {
  const a = order({ total: 610 }), b = order({ total: 700, createdAt: '2026-12-12T10:00:00.000Z' }), gone = order({ status: 'cancelled', total: 700 }), byRef = order({ customer: { ...order().customer, phone: '01099999999' } });
  const d610 = dv({ cod: 610 }), d700 = dv({ cod: 700, madeAt: '2026-12-13T10:00:00.000Z' }), other = dv({ reference: 'WTS-1076', cod: 700 }), ref = dv({ reference: `${byRef.id}-bonds`, phone: '01000000000' });
  const m = matchDeliveries([gone, b, a, byRef], [other, d700, d610, ref]);
  assert.equal(m.get(a.id), d610);
  assert.equal(m.get(b.id), d700);
  assert.equal(m.get(byRef.id), ref);
  assert.equal(m.has(gone.id), false);
  assert.equal(matchDeliveries([a], [dv({ cod: 610, madeAt: '2026-12-30T10:00:00.000Z' }), dv({ cod: 610, state: 49 })]).size, 0, 'too late, or cancelled');
});

// ---------- against a fake Bosta ----------
let close = () => {};
const list: Record<string, unknown>[] = [];
before(async () => {
  const s = createServer(async (req, res) => {
    for await (const _ of req) { /* drain */ }
    const t = /\/deliveries\/business\/(\d+)/.exec(req.url ?? '')?.[1];
    const d = t ? list.find((x) => x.trackingNumber === t) : null;
    res.writeHead(t && !d ? 404 : 200, { 'Content-Type': 'application/json' });
    // The list has no charges, like Bosta's own.
    res.end(JSON.stringify(t ? { success: Boolean(d), data: d } : { success: true, data: { deliveries: list.map(({ shipmentFees: _f, ...x }) => x) } }));
  });
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', r));
  process.env.BOSTA_API_BASE = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  process.env.BOSTA_API_KEY = 'k';
  close = () => { s.close(); };
  freshStore();
});
after(() => close());

test('one click finds the lost shipment and reads its charge with VAT; a second click changes nothing', async () => {
  const o = await makeOrder({ status: 'delivered', cart: [{ kind: 'item', slug: 'black-nada-abaya', variant: '2', qty: 1 }], phone: '01055550001' });
  list.push({ _id: 'z', trackingNumber: '5363118034', businessReference: '', cod: 485, shipmentFees: 23, createdAt: new Date().toString(), state: { code: 45 }, receiver: { phone: '+201055550001' } });
  const r = await pullFromBosta('umrah');
  assert.deepEqual([r.linked, r.charges, r.left], [1, 1, 0]);
  const s = Object.values((await orderById(o.id))!.shipments!)[0];
  assert.deepEqual([s.tracking, s.fee, s.cod, s.status], ['5363118034', 26.22, 485, 'delivered']);
  assert.equal((await orderById(o.id))!.status, 'delivered');
  assert.deepEqual(await pullFromBosta('umrah'), { linked: 0, charges: 0, left: 0 });
  assert.match((await setTracking(o, '999'))!, /digits/);
  assert.match((await setTracking(o, '12345678'))!, /no shipment/);
  assert.equal(await setTracking(o, ''), null);
  assert.equal(Object.keys((await orderById(o.id))!.shipments ?? {}).length, 0);
});

test('on Cloudflare the shipment work is kept alive until its number is saved', () => {
  const kept: Promise<unknown>[] = [];
  const key = Symbol.for('__cloudflare-context__'), g = globalThis as unknown as Record<symbol, unknown>;
  g[key] = { ctx: { waitUntil: (p: Promise<unknown>) => kept.push(p) } };
  try { queueShipment(999999, 'none'); } finally { delete g[key]; }
  assert.equal(kept.length, 1);
});
