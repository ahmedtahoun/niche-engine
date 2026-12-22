// Search results: titles, structured data that matches the page, and one address per store.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshStore } from './helpers.ts';
import { catalog } from '../src/lib/catalog.ts';
import { speak } from '../src/lib/i18n.ts';
import { getNiche } from '../src/lib/niches.ts';
import { bundleJsonLd, productJsonLd, seoTitle, variantByGrams } from '../src/lib/product-ld.ts';
import { canonicalOrigin, parseDomains } from '../src/lib/routing.ts';

const coffee = getNiche('coffee')!, umrah = getNiche('umrah')!;
const en = speak('en', 'm', ''), ar = speak('ar', 'm', '');
const amber = async (stock: [number, number]) => {
  freshStore();
  const cat = await catalog();
  const p = cat.productBySlug('coffee', 'amber')!;
  return { cat, p: { ...p, variants: p.variants.map((v, i) => ({ ...v, stock: stock[i] })) } };
};

test('coffee: each bag size has its own price, stock, address and delivery fee', async () => {
  const { cat, p } = await amber([5, 0]);
  const ld = productJsonLd({ cfg: coffee, p, s: en, seller: cat.sellerOf(p) }) as any;
  assert.equal(ld['@type'], 'ProductGroup');
  assert.deepEqual(ld.variesBy, ['https://schema.org/size']);
  const [small, big] = ld.hasVariant;
  assert.equal(small.offers.price, p.variants[0].price);
  assert.equal(big.offers.price, p.variants[1].price);
  assert.equal(small.offers.availability, 'https://schema.org/InStock');
  assert.equal(big.offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(small.offers.url, 'https://cairoroast.com/p/amber?weight=250&lang=en');
  assert.equal(small.offers.shippingDetails.shippingRate.value, coffee.shippingEgp);
  assert.equal(big.offers.shippingDetails.shippingRate.value, big.offers.price >= coffee.freeShippingOverEgp! ? 0 : coffee.shippingEgp);
  assert.deepEqual([small.offers.shippingDetails.deliveryTime.transitTime.minValue, small.offers.shippingDetails.deliveryTime.transitTime.maxValue], [2, 4]);
  assert.ok(ld.image.every((x: string) => x.startsWith('https://')));
  assert.ok(!('aggregateRating' in ld), 'no rating without real reviews');
  assert.ok(!/bonds/i.test(JSON.stringify(ld)), 'no supplier name');
  assert.equal(variantByGrams(p, '1000')?.label, p.variants[1].label);
  assert.equal(variantByGrams(p, '500'), undefined);
});

test('discovery box: its price, and sold out when one coffee in it is', async () => {
  const { cat } = await amber([1, 1]);
  const bv = cat.bundleView(coffee, 'discovery_box')!;
  assert.equal((bundleJsonLd({ cfg: coffee, bv, s: en }) as any)[0].offers.price, bv.price);
  assert.equal((bundleJsonLd({ cfg: coffee, bv, s: en }) as any)[0].offers.availability, 'https://schema.org/InStock');
  const out = { ...bv, parts: bv.parts.map((pt, i) => (i ? pt : { ...pt, product: { ...pt.product, variants: pt.product.variants.map((v) => ({ ...v, stock: 0 })) } })) };
  assert.equal((bundleJsonLd({ cfg: coffee, bv: out, s: en }) as any)[0].offers.availability, 'https://schema.org/OutOfStock');
});

test('Sakina keeps its own titles and product data', async () => {
  freshStore();
  const cat = await catalog();
  assert.equal(umrah.brand.homeTitle, undefined);
  for (const p of cat.productsOf('umrah')) {
    assert.equal(seoTitle(umrah, p, ar), p.nameAr);
    const ld = productJsonLd({ cfg: umrah, p, s: ar, seller: cat.sellerOf(p) }) as any;
    assert.equal(ld['@type'], 'Product');
    assert.equal(ld.offers['@type'], 'AggregateOffer');
    assert.equal(ld.offers.shippingDetails.deliveryTime, undefined);
  }
  for (const b of umrah.bundles) assert.equal(bundleJsonLd({ cfg: umrah, bv: cat.bundleView(umrah, b.id)!, s: ar }), null);
});

test('one address: www and http go to https without www; localhost and previews are left alone', () => {
  const domains = parseDomains('cairoroast.com=coffee,www.cairoroast.com=coffee,www.only.com=umrah');
  const go = (host: string, proto: string | null = 'https') => canonicalOrigin({ host, proto, domains });
  assert.equal(go('www.cairoroast.com'), 'https://cairoroast.com');
  assert.equal(go('cairoroast.com', 'http'), 'https://cairoroast.com');
  assert.equal(go('cairoroast.com'), null);
  assert.equal(go('cairoroast.com', null), null);
  assert.equal(go('www.only.com'), null, 'no bare domain set up');
  assert.equal(go('localhost:3100', 'http'), null);
  assert.equal(go('cairoroast.example.workers.dev', 'http'), null);
});
