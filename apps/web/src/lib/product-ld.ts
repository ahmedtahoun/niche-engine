// Structured data (schema.org) for product and bundle pages. Prices, stock, delivery and returns are the ones the page shows.
import type { NicheConfig } from '@niche-engine/core';
import { gramsOf, priceRange, type BundleView } from './catalog.ts';
import type { Speaker } from './i18n.ts';
import { origin, siteUrl } from './site.ts';
import { ratingOf, type Product, type Seller, type Variant } from './types.ts';

const gramsOfVariant = (v: Variant) => (v.opts?.weight ? gramsOf(v.opts.weight) : null);
/** Coffee bags: every option is a weight and nothing else, so each one has its own address (?weight=250). */
const soldByWeight = (p: Product) => p.variants.length > 0 && p.variants.every((v) => gramsOfVariant(v) && Object.keys(v.opts!).length === 1);

/** The option an address asks for (?weight=1000), if this product has it. */
export const variantByGrams = (p: Product, weight?: string): Variant | undefined =>
  (weight && soldByWeight(p) ? p.variants.find((v) => String(gramsOfVariant(v)) === weight) : undefined);

/** Page title in search results: the category's wording around the name, or the name alone. */
export function seoTitle(cfg: NicheConfig, p: Product, s: Speaker): string {
  const t = cfg.categories.find((c) => c.id === p.category)?.seoTitle;
  return t ? ((s.en && t.en) || t.ar).replace('{name}', s.product(p)) : s.product(p);
}

/** Page description in search results. English is built from the tasting notes and sizes; Arabic is the product's own text. */
export function seoDescription(cfg: NicheConfig, p: Product, s: Speaker): string {
  if (!s.en || !cfg.categories.find((c) => c.id === p.category)?.seoTitle) return s.lead(p);
  const notes = p.profile?.notesEn?.slice(0, 3).map((n) => n.toLowerCase()).join(', ');
  const sizes = p.variants.map((v) => v.labelEn ?? v.label).join(' and ');
  return `Buy ${s.product(p)} coffee beans online in Egypt${notes ? `: ${notes}` : ''}. Whole beans in ${sizes}, cash on delivery in every governorate.`;
}

const absolute = (cfg: NicheConfig, src: string) => (src.startsWith('http') ? src : `${origin(cfg)}${src}`);
const stockOf = (ok: boolean) => (ok ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock');

/** Unopened full-price bags within 14 days, the customer pays the return delivery (opened bags never). */
const coffeeReturns = (cfg: NicheConfig, s: Speaker) => ({ '@type': 'MerchantReturnPolicy', applicableCountry: 'EG', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14, returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility', merchantReturnLink: siteUrl(cfg, '/returns', s.lang) });

const offer = (cfg: NicheConfig, s: Speaker, o: { path: string; price: number; inStock: boolean }) => ({
  '@type': 'Offer', url: siteUrl(cfg, o.path, s.lang), priceCurrency: 'EGP', price: o.price,
  availability: stockOf(o.inStock), itemCondition: 'https://schema.org/NewCondition',
  shippingDetails: {
    '@type': 'OfferShippingDetails',
    // Free when this item alone reaches the free-delivery amount.
    shippingRate: { '@type': 'MonetaryAmount', value: cfg.freeShippingOverEgp && o.price >= cfg.freeShippingOverEgp ? 0 : cfg.shippingEgp, currency: 'EGP' },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'EG' },
    ...(cfg.deliveryDays ? { deliveryTime: { '@type': 'ShippingDeliveryTime', transitTime: { '@type': 'QuantitativeValue', minValue: cfg.deliveryDays.min, maxValue: cfg.deliveryDays.max, unitCode: 'DAY' } } } : {}),
  },
  ...(cfg.returnsPolicy === 'coffee' ? { hasMerchantReturnPolicy: coffeeReturns(cfg, s) } : {}),
});

export function productJsonLd({ cfg, p, s, seller }: { cfg: NicheConfig; p: Product; s: Speaker; seller: Seller }) {
  const rating = ratingOf(p.reviews);
  const name = s.product(p), description = s.lead(p), url = siteUrl(cfg, `/p/${p.slug}`, s.lang);
  const brand = { '@type': 'Brand', name: s.seller(seller) };
  const image = p.images?.length ? { image: p.images.map((x) => absolute(cfg, x)) } : {};
  const additionalProperty = Object.entries(s.attrs(p)).map(([n, value]) => ({ '@type': 'PropertyValue', name: n, value }));
  // Only real reviews with stars count, and only when there are some.
  const reviews = rating ? {
    aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.value, reviewCount: rating.count, bestRating: 5, worstRating: 1 },
    review: p.reviews.filter((r) => r.stars).slice(-5).map((r) => ({ '@type': 'Review', author: { '@type': 'Person', name: r.name }, reviewRating: { '@type': 'Rating', ratingValue: r.stars, bestRating: 5 }, reviewBody: r.text, ...(r.at ? { datePublished: r.at.slice(0, 10) } : {}) })),
  } : {};

  // Each bag size is its own product with its own price and stock (Google's product variants).
  if (soldByWeight(p)) {
    return {
      '@context': 'https://schema.org', '@type': 'ProductGroup', name, description, url, ...image, brand, additionalProperty,
      productGroupID: p.slug, variesBy: ['https://schema.org/size'], ...reviews,
      hasVariant: p.variants.map((v) => {
        const grams = gramsOfVariant(v)!, size = s.variant(p, v.label);
        return { '@type': 'Product', name: `${name} ${size}`, description, ...image, brand, sku: `${p.slug}-${grams}g`, size, offers: offer(cfg, s, { path: `/p/${p.slug}?weight=${grams}`, price: v.price ?? p.price, inStock: v.stock > 0 }) };
      }),
    };
  }
  const range = priceRange(p);
  return {
    '@context': 'https://schema.org', '@type': 'Product', name, description, ...image, brand, additionalProperty, sku: p.id, url,
    offers: {
      '@type': 'AggregateOffer', priceCurrency: 'EGP', lowPrice: range.min, highPrice: range.max, offerCount: p.variants.length,
      availability: stockOf(p.variants.some((v) => v.stock > 0)),
      shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: cfg.shippingEgp, currency: 'EGP' } },
      hasMerchantReturnPolicy: cfg.returnsPolicy === 'coffee' ? coffeeReturns(cfg, s) : { '@type': 'MerchantReturnPolicy', merchantReturnDays: 14, returnFees: 'https://schema.org/FreeReturn' },
    },
    ...reviews,
  };
}

/** A box of coffees: one price, in stock while every coffee in it is. Null for bundles that need a size choice. */
export function bundleJsonLd({ cfg, bv, s }: { cfg: NicheConfig; bv: BundleView; s: Speaker }) {
  if (bv.pickVariantsFrom || !bv.parts.every((pt) => soldByWeight(pt.product))) return null;
  const path = `/b/${bv.bundle.id}`, name = s.bundle(bv.bundle);
  const inStock = bv.parts.every((pt) => (pt.product.variants.find((v) => v.label === pt.variant)?.stock ?? 0) >= pt.qty);
  return [
    {
      '@context': 'https://schema.org', '@type': 'Product', name, sku: bv.bundle.id, url: siteUrl(cfg, path, s.lang),
      description: bv.parts.map((pt) => `${s.product(pt.product)} ${s.variant(pt.product, pt.variant!)}`).join(' + '),
      ...(bv.bundle.image ? { image: [absolute(cfg, bv.bundle.image)] } : {}),
      brand: { '@type': 'Brand', name: s.brand(cfg) }, offers: offer(cfg, s, { path, price: bv.price, inStock }),
    },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: s.brand(cfg), item: siteUrl(cfg, '/', s.lang) },
      { '@type': 'ListItem', position: 2, name, item: siteUrl(cfg, path, s.lang) },
    ] },
  ];
}
