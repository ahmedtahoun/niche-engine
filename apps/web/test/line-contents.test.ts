// The admin order page lists the products inside a box, read from the order itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Catalog } from '../src/lib/catalog.ts';
import { getNiche } from '../src/lib/niches.ts';
import { lineContents } from '../src/lib/orders.ts';
import { BONDS_PRODUCTS, BONDS } from '../src/lib/seeds/bonds.ts';

const cfg = getNiche('coffee')!;
const cat = new Catalog([BONDS], BONDS_PRODUCTS);
const grind = { grind: 'beans' };
const box = (qty: number) => ({ kind: 'bundle' as const, id: 'discovery_box', variant: '', qty, choice: grind });
const amber = (qty: number) => ({ kind: 'item' as const, slug: 'amber', variant: '250 جم', qty, choice: grind });
const quote = (cart: Parameters<Catalog['quote']>[1]) => cat.quote(cfg, cart, { isFirstOrder: false, walletBalance: 0, useWallet: false });
const PARTS = ['bonds-chrome', 'bonds-ethiopia-limu', 'bonds-brazil-red-catuai'];
const ids = (x: { productId: string; qty: number }[]) => x.map((i) => [i.productId, i.qty]);

test('a box lists its coffees and the bag bought next to it stays apart, in any order', () => {
  for (const [cart, b, a] of [[[box(1), amber(1)], '0', '1'], [[amber(2), box(1)], '1', '0']] as const) {
    const q = quote([...cart]);
    const c = lineContents(q);
    assert.deepEqual(ids(c[b]), PARTS.map((p) => [p, 1]));
    assert.deepEqual(c[a].map((i) => i.productId), ['bonds-amber']);
  }
});

test('two boxes on one line count two bags of each; two box lines stay apart', () => {
  assert.deepEqual(ids(lineContents(quote([box(2)]))['0']), PARTS.map((p) => [p, 2]));
  const c = lineContents(quote([box(1), box(1)]));
  assert.deepEqual([ids(c['0']), ids(c['1'])], [PARTS.map((p) => [p, 1]), PARTS.map((p) => [p, 1])]);
});

test('an order that does not add up shows nothing instead of a guess', () => {
  const q = quote([box(1)]);
  assert.deepEqual(lineContents({ ...q, items: q.items.slice(0, 2) }), {});
});
