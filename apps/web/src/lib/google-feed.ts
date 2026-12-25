// Google Merchant Center product feed (free listings; Egypt and EGP are supported). One item per bag size, plus the boxes.
// Every value is read from the structured data of the page it links to, so the feed and the page cannot disagree.
import type { NicheConfig } from '@niche-engine/core';
import type { catalog } from './catalog.ts';
import type { Speaker } from './i18n.ts';
import { bundleJsonLd, productJsonLd, seoTitle } from './product-ld.ts';
import { siteUrl } from './site.ts';

type Catalog = Awaited<ReturnType<typeof catalog>>;
type LdProduct = {
  name: string; description: string; sku: string; image?: string[]; size?: string; brand: { name: string };
  offers: { url: string; price: number; availability: string; shippingDetails: { shippingRate: { value: number } } };
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tag = (name: string, value?: string) => (value ? `<g:${name}>${esc(value)}</g:${name}>` : '');
const money = (n: number) => `${n.toFixed(2)} EGP`;

function item(cfg: NicheConfig, x: LdProduct, more: { group?: string; title?: string; type?: string; description?: string }) {
  const [image, ...images] = x.image ?? [];
  if (!image) return ''; // Google refuses items without a photo
  return ['<item>',
    tag('id', x.sku), tag('item_group_id', more.group), tag('title', (more.title ?? x.name).slice(0, 150)), tag('description', (more.description ?? x.description).slice(0, 5000)),
    tag('link', x.offers.url), tag('image_link', image), ...images.slice(0, 10).map((i) => tag('additional_image_link', i)),
    tag('availability', x.offers.availability.endsWith('/InStock') ? 'in_stock' : 'out_of_stock'), tag('price', money(x.offers.price)), tag('condition', 'new'),
    tag('brand', x.brand.name), tag('identifier_exists', 'no'), // our own bags carry no barcode
    tag('size', x.size), tag('product_type', more.type), tag('google_product_category', cfg.feedCategory),
    `<g:shipping>${tag('country', 'EG')}${tag('price', money(x.offers.shippingDetails.shippingRate.value))}</g:shipping>`,
    '</item>'].join('');
}

/** The feed in one language, or null for a store whose products have no page per size. */
export function googleFeed(cfg: NicheConfig, cat: Catalog, s: Speaker): string | null {
  const products = cat.productsOf(cfg.id).filter((p) => (p.status ?? 'live') === 'live').flatMap((p) => {
    const ld = productJsonLd({ cfg, p, s, seller: cat.sellerOf(p) }) as { hasVariant?: LdProduct[] };
    const c = cfg.categories.find((y) => y.id === p.category);
    const description = [s.lead(p), ...Object.entries(s.attrs(p)).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join('\n');
    return (ld.hasVariant ?? []).map((v) => item(cfg, v, { group: p.slug, title: `${seoTitle(cfg, p, s).replace(/ in Egypt$/, '')} · ${v.size}`, type: c && ((s.en && c.labelEn) || c.labelAr), description }));
  }).filter(Boolean);
  if (!products.length) return null;
  const boxes = cfg.bundles.flatMap((b) => {
    const bv = cat.bundleView(cfg, b.id);
    const ld = bv && bundleJsonLd({ cfg, bv, s });
    return ld ? [item(cfg, ld[0] as unknown as LdProduct, {})] : [];
  }).filter(Boolean);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel><title>${esc(s.brand(cfg))}</title><link>${esc(siteUrl(cfg, '/', s.lang))}</link><description>${esc(s.brand(cfg))}</description>\n${[...products, ...boxes].join('\n')}\n</channel></rss>\n`;
}
