import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { catalog } from '@/lib/catalog';
import { guidesFor } from '@/lib/guides';
import { allNiches } from '@/lib/niches';
import { hasPolicyPages } from '@/lib/policies';
import { nicheForHost, siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** Each domain lists its own niche: home, products, bundles, guides, sell page; Arabic with English alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const niches = allNiches();
  const cfg = niches[nicheForHost((await headers()).get('host'), Object.keys(niches))];
  if (!cfg) return [];
  const cat = await catalog();
  // One entry per language, each listing both (what Google asks for): the English pages are found on their own too.
  const entry = (path: string, priority: number, lastModified?: string) => (['ar', 'en'] as const).map((lang) => ({
    url: siteUrl(cfg, path, lang), priority, ...(lastModified ? { lastModified } : {}),
    alternates: { languages: { ar: siteUrl(cfg, path, 'ar'), en: siteUrl(cfg, path, 'en') } },
  }));
  return [
    entry('/', 1),
    ...cat.productsOf(cfg.id).map((p) => entry(`/p/${p.slug}`, 0.8, p.priceConfirmedAt)),
    ...cfg.bundles.filter((b) => cat.bundleView(cfg, b.id)).map((b) => entry(`/b/${b.id}`, 0.7)),
    ...(guidesFor(cfg.id).length ? [entry('/guide', 0.6)] : []),
    ...(cfg.story ? [entry('/about', 0.5)] : []),
    ...(cfg.tasteFamilies ? [entry('/notes', 0.6)] : []),
    ...guidesFor(cfg.id).map((g) => entry(`/guide/${g.slug}`, 0.6, g.updated)),
    ...(cfg.acceptsSellers !== false ? [entry('/sell', 0.4)] : []),
    ...(cfg.returnsPolicy === 'coffee' ? [entry('/returns', 0.3)] : []),
    ...(hasPolicyPages(cfg) ? ['/shipping', '/privacy', '/terms'].map((p) => entry(p, 0.3)) : []),
  ].flat();
}
