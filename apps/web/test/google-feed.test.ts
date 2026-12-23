// The Google product feed: same ids, prices, stock and addresses as the pages, in one language, and nothing Google refuses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshStore } from './helpers.ts';
import { catalog } from '../src/lib/catalog.ts';
import { googleFeed } from '../src/lib/google-feed.ts';
import { guidesFor } from '../src/lib/guides.ts';
import { speak } from '../src/lib/i18n.ts';
import { getNiche } from '../src/lib/niches.ts';

const coffee = getNiche('coffee')!, umrah = getNiche('umrah')!;
const en = speak('en', 'm', ''), ar = speak('ar', 'm', '');
const parse = (xml: string) => [...xml.matchAll(/<item>(.*?)<\/item>/gs)].map((m) => Object.fromEntries([...m[1].matchAll(/<g:(\w+)>(?!<g:)([^<]*)<\/g:\1>/gs)].reverse().map((x) => [x[1], x[2]])));

test('one item per bag size and box, matching the page, in the language asked for', async () => {
  freshStore();
  const cat = await catalog();
  const live = cat.productsOf('coffee').filter((p) => (p.status ?? 'live') === 'live' && p.images?.length);
  const xml = googleFeed(coffee, cat, en)!, items = parse(xml);
  assert.equal(items.length, live.reduce((n, p) => n + p.variants.length, 0) + coffee.bundles.length);
  assert.equal(new Set(items.map((x) => x.id)).size, items.length, 'ids are unique');
  const p = cat.productBySlug('coffee', 'amber')!, a = items.find((x) => x.id === 'amber-250g')!;
  assert.equal(a.link, 'https://cairoroast.com/p/amber?weight=250&amp;lang=en');
  assert.match(xml, new RegExp(`amber-250g.*?<g:price>${(p.variants[0].price ?? p.price).toFixed(2)} EGP</g:price><g:condition>new`, 's'));
  assert.ok(items.every((x) => /coffee/i.test(x.title)), 'every title says it is coffee');
  assert.match(xml, /<g:shipping><g:country>EG<\/g:country><g:price>75\.00 EGP<\/g:price><\/g:shipping>/);
  for (const x of items) {
    assert.match(x.id, /^[A-Za-z0-9_-]{1,50}$/);
    assert.ok(['in_stock', 'out_of_stock'].includes(x.availability));
    assert.ok(x.title.length <= 150 && x.description && x.image_link.startsWith('https://') && x.brand === 'Cairo Roast');
    assert.ok(!/[؀-ۿ]/.test(x.title + x.description), `${x.id}: English only`);
  }
  assert.ok(!/bonds|بوندز/i.test(xml), 'no supplier name');
  const arabic = googleFeed(coffee, cat, ar)!;
  assert.deepEqual(parse(arabic).map((x) => x.id), items.map((x) => x.id), 'same ids in both languages');
  assert.ok(parse(arabic).every((x) => /[؀-ۿ]/.test(x.title) && !x.link.includes('lang=en')));
  assert.ok(!/bonds|بوندز/i.test(arabic));
});

test('sold out says so; a store without a page per size has no feed', async () => {
  freshStore();
  const cat = await catalog();
  assert.equal(googleFeed(umrah, cat, ar), null);
  const real = cat.productsOf.bind(cat);
  cat.productsOf = (n) => real(n).map((p) => ({ ...p, variants: p.variants.map((v) => ({ ...v, stock: 0 })) }));
  try {
    const bags = parse(googleFeed(coffee, cat, en)!).filter((x) => x.item_group_id);
    assert.ok(bags.length && bags.every((x) => x.availability === 'out_of_stock'));
  } finally { cat.productsOf = real; }
});

test('gift guide: the box it recommends holds the coffees it names', () => {
  const g = guidesFor('coffee').find((x) => x.box)!;
  assert.deepEqual(coffee.bundles.find((b) => b.id === g.box)!.parts.map((x) => x.product), g.products);
});
