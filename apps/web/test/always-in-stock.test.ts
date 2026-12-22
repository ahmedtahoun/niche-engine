// Sizes a niche always sells (coffee: 1 kg): never sold out, never counted down, real count kept in the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshStore } from './helpers.ts';
import { catalog, saveProduct } from '../src/lib/catalog.ts';
import { getNiche } from '../src/lib/niches.ts';
import { returnStock, takeStock } from '../src/lib/stock.ts';
import { store } from '../src/lib/store/index.ts';

const coffee = getNiche('coffee')!;
const KG = '1 كجم', Q = '250 جم';

test('1 kg is always available for every coffee; 250 g keeps its real stock', async () => {
  freshStore();
  const db = async (slug: string) => (await store().listProducts()).find((p) => p.slug === slug)!;
  const raw = structuredClone(await db('amber'));
  for (const v of raw.variants) v.stock = v.label === KG ? 0 : 2;
  await store().saveProduct(raw);

  const cat = await catalog();
  for (const p of cat.productsOf('coffee')) assert.ok(p.variants.find((v) => v.label === KG)!.stock > 0, p.slug);
  assert.equal((await db('amber')).variants.find((v) => v.label === KG)!.stock, 0, 'reading does not change the database');

  const quote = (variant: string, qty: number) => cat.quote(coffee, [{ kind: 'item', slug: 'amber', variant, qty, choice: { grind: 'beans' } }], { walletBalance: 0, useWallet: false, isFirstOrder: true });
  assert.deepEqual(quote(KG, 5).problems, []);
  assert.ok(quote(Q, 3).problems.some((x) => x.startsWith('low_stock')), '250 g still runs out');

  const items = [...quote(KG, 5).items, ...quote(Q, 1).items];
  await takeStock({ items });
  const counts = async () => (await db('amber')).variants.map((v) => [v.label, v.stock, 'counted' in v]);
  assert.deepEqual(new Map((await counts()).map(([l, n]) => [l, n])), new Map<unknown, unknown>([[Q, 1], [KG, 0]]));
  assert.ok((await counts()).every(([, , flag]) => !flag), 'the marker is never saved');
  await returnStock({ items });
  await saveProduct(structuredClone((await catalog()).productBySlug('coffee', 'amber')!));
  assert.deepEqual(new Map((await counts()).map(([l, n]) => [l, n])), new Map<unknown, unknown>([[Q, 2], [KG, 0]]));
});

test('other stores count every size', async () => {
  freshStore();
  assert.equal(getNiche('umrah')!.alwaysInStock, undefined);
  assert.ok((await catalog()).productsOf('umrah').every((p) => p.variants.every((v) => v.counted === undefined)));
});
