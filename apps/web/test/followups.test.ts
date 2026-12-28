// After a delivery: who gets a reorder or review message, when, and what the cart suggests for free delivery.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { againToken, followUps, followUpText, markSent, readAgain, reorderDay, sentOf, stopped, stopReminders, type Sent } from '../src/lib/followups.ts';
import { getNiche } from '../src/lib/niches.ts';
import type { Order } from '../src/lib/orders.ts';
import { waLink } from '../src/lib/site.ts';
import { suggest, type Suggestable } from '../src/lib/suggest.ts';
import type { Product } from '../src/lib/types.ts';
import { freshStore } from './helpers.ts';

const cfg = getNiche('coffee')!;
const NOW = Date.parse('2026-12-22T12:00:00Z');
const ago = (d: number) => new Date(NOW - d * 864e5).toISOString();
const none: Sent = { reorder: {}, review: {} };
const order = (id: number, days: number, x: Partial<Order> & { variant?: string; qty?: number; phone?: string } = {}) => ({
  id, niche: 'coffee', status: 'delivered', createdAt: ago(days + 2), deliveredAt: ago(days), type: 'new', payment: 'cod', cart: [], sellerState: {}, version: 0, quote: { total: 1 },
  customer: { name: 'منى أحمد', phone: x.phone ?? `0100000${1000 + id}`, governorate: 'القاهرة', area: '', address: '', landmark: '' },
  items: [{ sellerId: 's', productId: 'p1', name: 'قهوة أمبر', variant: x.variant ?? '250 جم · حبوب', qty: x.qty ?? 1, unitPrice: 1 }], ...x,
}) as unknown as Order;
const product = (reviews: unknown[] = []) => ({ id: 'p1', nameAr: 'قهوة أمبر بلند', en: { name: 'Amber Blend' }, reviews }) as unknown as Product;
const due = (orders: Order[], sent = none, products = [product()]) => followUps(orders, products, sent, cfg, NOW).map((f) => `${f.kind}:${f.order.id}`);

test('reorder day follows the weight bought, within sensible limits', () => {
  assert.equal(reorderDay(order(1, 0), 20), 11, '250 g at 20 g a day, two days early');
  assert.equal(reorderDay(order(1, 0, { variant: '1 كجم' }), 20), 48);
  assert.equal(reorderDay(order(1, 0, { variant: '1 كجم', qty: 5 }), 20), 60, 'never later than 60 days');
  assert.equal(reorderDay(order(1, 0, { variant: 'مقاس 2' }), 20), null, 'no weight: no guess');
});

test('a review message from day 3, then a reorder message; each once', () => {
  assert.deepEqual(due([order(1, 2)]), []);
  assert.deepEqual(due([order(1, 3)]), ['review:1']);
  assert.deepEqual(due([order(1, 11)]), ['reorder:1']);
  assert.deepEqual(due([order(1, 40)]), [], 'too late: left alone');
  assert.deepEqual(due([order(1, 3)], { reorder: {}, review: { 1: '2026-12-20' } }), []);
  assert.deepEqual(due([order(1, 11)], { reorder: { 1: '2026-12-20' }, review: {} }), []);
  assert.deepEqual(due([order(1, 4)], none, [product([{ name: 'x', tags: [], text: 'y', stars: 5, orderId: 1 }])]), [], 'already reviewed');
});

test('nobody is messaged who refused a delivery or has a newer order', () => {
  const phone = '01001112223';
  assert.deepEqual(due([order(1, 11, { phone }), order(2, 1, { phone, status: 'confirmed', deliveredAt: undefined })]), []);
  assert.deepEqual(due([order(1, 11, { phone }), order(2, 30, { phone, status: 'refused' })]), []);
  assert.deepEqual(due([order(1, 11, { phone }), order(2, 1, { phone, status: 'cancelled' })]), ['reorder:1'], 'a cancelled order does not count');
  assert.deepEqual(followUps([order(1, 11, { niche: 'umrah' })], [], none, getNiche('umrah')!, NOW), [], 'only stores with reorder settings');
});

test('messages: first name, coffee, cart link in the right language, a way to stop', () => {
  const f = { kind: 'reorder' as const, order: order(7, 11) };
  const ar = followUpText(f, cfg, [product()]), en = followUpText(f, cfg, [product()], 'en');
  assert.match(ar, /أهلاً منى،.*قهوة أمبر بلند/s); assert.match(ar, /هنوقفه/);
  assert.match(en, /Amber Blend/); assert.match(en, /we'll stop/); assert.match(en, /lang=en/);
  assert.ok(ar.includes(`again=${againToken(7)}`));
  assert.ok(!/again=/.test(followUpText({ ...f, kind: 'review' }, cfg, [product()])));
});

test('messages offer the real code, and never promise it on a box alone', () => {
  const o = (cart: unknown[]) => order(7, 11, { cart } as Partial<Order>);
  const bag = { kind: 'item', slug: 'amber', variant: '250 جم', qty: 1 }, box = { kind: 'bundle', id: 'discovery', variant: 'x', qty: 1 };
  const promo = cfg.promos.find((p) => p.code === cfg.reorder!.offerCode)!;
  assert.ok(promo, 'the offered code exists');
  const text = (kind: 'review' | 'reorder', cart: unknown[], c = cfg) => followUpText({ kind, order: o(cart) }, c, [product()]);
  assert.match(text('review', [box]), /خصم 10% على أي كيس بكود ROAST10:\nhttps:\/\/cairoroast\.com/);
  assert.match(text('reorder', [bag]), /ROAST10/);
  assert.doesNotMatch(text('reorder', [box]), /ROAST10|خصم/);
  assert.doesNotMatch(text('review', [bag], { ...cfg, promos: [] }), /خصم|undefined/);
});

test('WhatsApp links carry no emoji that turns into a black question mark', () => {
  const sent = (t: string) => new URL(waLink('01001112223', t)).searchParams.get('text');
  assert.equal(sent('أهلاً منى 👋 معاك محمصة القاهرة ☕\nشكراً 🤍'), 'أهلاً منى معاك محمصة القاهرة ☕\nشكراً');
  for (const kind of ['review', 'reorder'] as const) for (const lang of ['ar', 'en'] as const) {
    const t = followUpText({ kind, order: order(7, 11) }, cfg, [product()], lang);
    assert.equal(sent(t), t, 'what the admin shows is what is sent');
  }
});

test('the "same again" link is signed', () => {
  assert.equal(readAgain(againToken(1042)), 1042);
  assert.equal(readAgain(againToken(1042).replace('1042', '1043')), null);
  for (const bad of ['', '1042', '1042-', 'x-y', `1042-${'é'.repeat(24)}`]) assert.equal(readAgain(bad), null, bad);
});

test('what was sent and who said stop are remembered', async () => {
  freshStore();
  await markSent('coffee', 'review', 5); await markSent('coffee', 'reorder', 5);
  const s = await sentOf('coffee');
  assert.ok(s.review[5] && s.reorder[5]);
  await stopReminders('coffee', 'abc'); await stopReminders('coffee', 'def');
  assert.deepEqual([...(await stopped('coffee'))].sort(), ['abc', 'def']);
});

test('free delivery suggestion: one bag that is enough, same taste first, cheapest', () => {
  const c = (slug: string, amount: number, family?: string) => ({ slug, amount, family }) as Suggestable;
  const all = [c('amber', 410, 'choc'), c('chrome', 420, 'choc'), c('neutron', 400), c('limu', 590, 'fruit')];
  const cart = [{ kind: 'item' as const, slug: 'amber', variant: '250 جم', qty: 1 }];
  assert.equal(suggest(all, cart, 390)?.slug, 'chrome');
  assert.equal(suggest(all, cart, 500)?.slug, 'limu', 'the same taste is not enough here');
  assert.equal(suggest(all, [], 390)?.slug, 'neutron');
  assert.equal(suggest(all, cart, 700), null, 'no promise it cannot keep');
  assert.equal(suggest(all, cart, 0), null);
});
