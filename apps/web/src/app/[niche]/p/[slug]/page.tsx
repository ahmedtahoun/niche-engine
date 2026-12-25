import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { AddToCart } from '@/components/AddToCart';
import { EtaPicker } from '@/components/Eta';
import { Art } from '@/components/Art';
import { BrewGuides } from '@/components/BrewGuides';
import { TasteProfile } from '@/components/Taste';
import { TrackOnView } from '@/components/Pixel';
import { ArchCard, BagArch } from '@/components/Arch';
import { ProductCard } from '@/components/ProductCard';
import { catalog, isHouseSeller, choicesFor, similarTo, freshnessOf, isSoldOut, priceRange, saleOf } from '@/lib/catalog';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { jsonLd, pageMeta, siteUrl, waLink } from '@/lib/site';
import { PAGE_SIZES, responsive } from '@/lib/img';
import { productJsonLd, seoDescription, seoTitle, variantByGrams } from '@/lib/product-ld';
import { ratingOf } from '@/lib/types';

type P = { params: Promise<{ niche: string; slug: string }>; searchParams: Promise<{ weight?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { niche, slug } = await params;
  const p = (await catalog()).productBySlug(niche, slug);
  const cfg = getNiche(niche);
  if (!p || !cfg) return {};
  const s = await speaker(cfg);
  return pageMeta(cfg, s.lang, `/p/${p.slug}`, { title: seoTitle(cfg, p, s), description: seoDescription(cfg, p, s), image: p.images?.[0] });
}

const SIZE_CHART = [['1', '135', '56'], ['2', '140', '58'], ['3', '145', '61'], ['4', '150', '64']];

export default async function ProductPage({ params, searchParams }: P) {
  const { niche, slug } = await params;
  const cfg = getNiche(niche);
  const cat = await catalog();
  const p = cfg && cat.productBySlug(niche, slug);
  if (!cfg || !p) notFound();
  const s = await speaker(cfg);
  if (p.slug !== slug) permanentRedirect(s.href(`/p/${p.slug}`)); // an old address
  const seller = cat.sellerOf(p);
  const house = isHouseSeller(seller, cfg); // the store's own brand: no "by …" chip or roaster card
  const finder = p.category === 'abaya' ? 'size' : null;
  const choices = choicesFor(cfg, p);
  const range = priceRange(p);
  // ?weight=1000 opens the page on that bag size (the address search engines get for each size).
  const asked = variantByGrams(p, (await searchParams).weight);
  const rating = ratingOf(p.reviews);
  const sale = saleOf(p);
  const fresh = freshnessOf(cfg, p);
  const name = s.product(p);
  const lead = s.lead(p);
  const attrs = s.attrs(p);
  const faq = s.faqOf(p);
  const productLd = productJsonLd({ cfg, p, s, seller });
  const catLabel = cfg.categories.find((c) => c.id === p.category);
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: s.brand(cfg), item: siteUrl(cfg, '/', s.lang) },
    ...(catLabel ? [{ '@type': 'ListItem', position: 2, name: s.category(catLabel), item: siteUrl(cfg, `/search?cat=${catLabel.id}`, s.lang) }] : []),
    { '@type': 'ListItem', position: catLabel ? 3 : 2, name, item: siteUrl(cfg, `/p/${p.slug}`, s.lang) },
  ] };
  const similar = similarTo(p, cat.search(cfg, { sort: 'best' }));
  // The starter box, while every coffee in it is in stock.
  const bv = cfg.bundles[0] ? cat.bundleView(cfg, cfg.bundles[0].id) : null;
  const box = bv && !bv.parts.some((pt) => isSoldOut(pt.product)) ? bv : null;
  const freshText = !fresh ? null
    : fresh.kind === 'to_order' ? (s.en && cfg.freshness?.madeToOrderEn) || fresh.text
    : fresh.days === 0 ? s.t('roastedToday') : s.t('roastedDays', { n: fresh.days, unit: fresh.days <= 10 ? 'أيام' : 'يوم' });

  // Parts both layouts share.
  const structured = <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd([productLd, breadcrumb, ...(faq.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])])} />;
  const soldOut = isSoldOut(p) && (
        <div className="out-box" role="status">
          <b>{s.t('out.title')}</b>
          <span className="small muted">{s.t('out.text')}</span>
          {cfg.brand.whatsapp && <a className="btn primary" href={waLink(cfg.brand.whatsapp, s.t('out.waText', { name: s.product(p) }))} target="_blank" rel="noopener">💬 {s.t('out.wa')}</a>}
          <a className="small" href={s.href('/')} style={{ fontWeight: 700 }}>{s.t('startShopping')}</a>
        </div>
      );
  const viewed = <TrackOnView event="ViewContent" data={{ content_ids: [p.id], content_type: 'product_group', content_name: p.en?.name ?? p.nameAr, value: Math.min(...p.variants.filter((v) => v.stock > 0).map((v) => v.price ?? p.price), range.max) }} />;
  const eta = (
      <div className="eta">
        <EtaPicker />
        <span>{cfg.freeShippingOverEgp ? s.t('eta.feesFree', { fee: s.egp(cfg.shippingEgp), x: s.egp(cfg.freeShippingOverEgp) }) : s.t('eta.fees', { fee: s.egp(cfg.shippingEgp) })}</span>
      </div>
  );
  const reviews = p.reviews.length > 0 && (
        <section id="sec-revs" style={{ display: 'grid', gap: 8 }}>
          <h2 className="h4">{s.t('reviewsN', { n: p.reviews.length })}{rating && <span className="stars-sum"> · <span aria-hidden="true">★</span> {rating.value}</span>}</h2>
          {[...p.reviews].reverse().map((r, i) => (
            <div className="rev" key={i}>
              <div className="tags"><b>{r.name}</b>{r.stars ? <span className="stars" aria-label={s.t('starsOf', { n: r.stars })}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</span> : null}{r.orderId ? <span className="tag ok">{s.t('verifiedBuyer')}</span> : null}{r.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
              {r.text}
            </div>
          ))}
        </section>
      );
  const specs = (
        <table className="spec"><tbody>
          {Object.entries(attrs).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
          {cfg.returnsPolicy === 'coffee'
            ? <tr><td>{s.t('ret.label')}</td><td>{s.t('ret.short')} · <a href={s.href(`/returns`)} style={{ textDecoration: 'underline' }}>{s.t('ret.read')}</a></td></tr>
            : <tr><td>{s.t('exchange')}</td><td>{s.t('exchangeText')}</td></tr>}
        </tbody></table>
  );

  const topPrice = <>{asked ? s.egp(asked.price ?? p.price) : range.min !== range.max ? s.t('from', { price: s.egp(range.min) }) : s.egp(range.min)}{!asked && sale.compareMin && <s className="was">{s.egp(sale.compareMin)}</s>}{sale.off > 0 && <span className="off">{s.t('off', { n: sale.off })}</span>}</>;
  const freshLine = freshText && <div className="small" style={{ color: 'var(--ok)', fontWeight: 700 }}>{freshText}</div>;

  // Coffee: the bag in its arch, then taste, price, size and the order buttons; everything else is short and below.
  if (cfg.bags) return (
    <main className="page product arch-product">
      {structured}
      <div className="pmedia">
        <div className="arch-stage"><BagArch cfg={cfg} bag={{ slug: p.slug, image: p.images?.[0] }} alt={name} eager /></div>
        {(p.images?.length ?? 0) > 1 && (
          <div className="gallery" aria-label={s.t('photos')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.images!.slice(1).map((src, i) => <img key={src} {...responsive(src, PAGE_SIZES)} alt={s.t('photoN', { name, n: i + 2 })} loading="lazy" decoding="async" />)}
          </div>
        )}
      </div>
      <div className="ap-head">
        {p.ribbon && <span className={`ribbon inline r-${p.ribbon}`}>{s.t(`ribbon.${p.ribbon}` as 'ribbon.new')}</span>}
        <h1>{name}</h1>
        <div className="pprice num">{topPrice}</div>
        {!house && <span className="muted">{s.t('by', { name: s.seller(seller) })}</span>}
        {lead && <p>{lead}</p>}
        {freshLine}
      </div>
      {soldOut}
      {viewed}
      {!isSoldOut(p) && <AddToCart brief niche={niche} slug={p.slug} productId={p.id} notify={cfg.brand.whatsapp ? { whatsapp: cfg.brand.whatsapp, name } : undefined} price={p.price} variants={p.variants} initial={asked?.opts} finder={finder} axes={cfg.optionAxes} choices={choices} freeOver={cfg.freeShippingOverEgp} coffeeReturns={cfg.returnsPolicy === 'coffee'} />}
      {eta}
      <TasteProfile p={p} cfg={cfg} s={s} />
      <BrewGuides p={p} cfg={cfg} s={s} />
      {(similar.length > 0 || box) && (
        <section id="sec-similar" aria-labelledby="similar-h">
          <h2 id="similar-h">{s.t('sec.similar')}</h2>
          <div className="arch-row">{similar.map((x) => <ArchCard key={x.id} p={x} cfg={cfg} s={s} />)}</div>
          {box && <a className="box-line" href={s.href(`/b/${box.bundle.id}`)}><span><b>{s.t('box.try')}</b><br />{s.bundle(box.bundle)}</span><b className="num">{s.egp(box.price)}</b></a>}
        </section>
      )}
      {reviews}
      <section id="sec-faq">
        <h2>{s.t('sec.details')}</h2>
        <details><summary>{s.t('sec.specs')}</summary>{specs}</details>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </main>
  );

  return (
    <main className="page product">
      {structured}
      <div className="pmedia">
        {p.images?.length ? (
          <div className="gallery" aria-label={s.t('photos')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.images.map((src, i) => <img key={src} {...responsive(src, PAGE_SIZES)} alt={s.t('photoN', { name, n: i + 1 })} loading={i ? 'lazy' : 'eager'} fetchPriority={i ? 'auto' : 'high'} decoding="async" />)}
          </div>
        ) : <div className="big"><Art kind={p.art} color={p.color} label={cfg.brand.pickSeal ? { brand: cfg.brand.nameEn.toUpperCase(), name: (p.en?.name ?? p.nameAr).replace(/ Blend$/, '') } : undefined} /></div>}
      </div>
      {(p.images?.length ?? 0) > 1 && <span className="small muted gallery-hint" style={{ textAlign: 'center' }}>{s.t('swipe', { n: p.images!.length })}</span>}
      <div style={{ display: 'grid', gap: 8 }}>
        {p.ribbon && <span className={`ribbon inline r-${p.ribbon}`}>{s.t(`ribbon.${p.ribbon}` as 'ribbon.new')}</span>}
        <h1 className="title">{name}</h1>
        {!house && <a className="roaster-chip" href="#sec-roaster">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="av" aria-hidden="true">{seller.logo ? <img src={seller.logo} alt="" /> : s.seller(seller).slice(0, 1)}</span>
          <span>{s.t('by', { name: '' })}<b>{s.seller(seller)}</b></span>
          <span className="muted small">· {seller.rating ? `⭐ ${seller.rating}` : s.t('partnerOf', { brand: s.brand(cfg) })}</span>
        </a>}
        <div className="pprice num" style={{ fontSize: 21 }}>{topPrice}</div>
        {freshLine}
      </div>
      {soldOut}
      {viewed}
      {!isSoldOut(p) && <AddToCart niche={niche} slug={p.slug} productId={p.id} notify={cfg.brand.whatsapp ? { whatsapp: cfg.brand.whatsapp, name } : undefined} price={p.price} variants={p.variants} initial={asked?.opts} finder={finder} axes={cfg.optionAxes} choices={choices} freeOver={cfg.freeShippingOverEgp} coffeeReturns={cfg.returnsPolicy === 'coffee'} />}
      {eta}
      {lead && <p className="lead" style={{ margin: 0 }}>{lead}</p>}
      <section id="sec-specs">
        <h2 className="h4">{s.t('sec.specs')}</h2>
        {specs}
      </section>
      {similar.length > 0 && (
        <section id="sec-similar" style={{ display: 'grid', gap: 10 }} aria-labelledby="similar-h">
          <div><h2 className="h4" id="similar-h" style={{ margin: 0 }}>{s.t('sec.similar')}</h2><span className="muted small">{s.t('sec.similarSub')}</span></div>
          <div className="grid">{similar.map((x) => <ProductCard key={x.id} p={x} seller={cat.sellerOf(x)} s={s} />)}</div>
        </section>
      )}
      {p.category === 'abaya' && (
        <section>
          <h2 className="h4">{s.t('sizeChart')}</h2>
          <table className="spec"><tbody>
            <tr><td>{s.t('size')}</td><td>{s.t('sizeChartHead')}</td></tr>
            {SIZE_CHART.map((r) => <tr key={r[0]}><td>{r[0]}</td><td className="num">{r[1]} · {r[2]}</td></tr>)}
          </tbody></table>
        </section>
      )}
      {reviews}
      {faq.length > 0 && (
        <section id="sec-faq">
          <h2 className="h4">{s.t('faq')}</h2>
          {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      )}
      {!house && <section id="sec-roaster" className="roaster" aria-label={s.t('meetRoaster')}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="av">{seller.logo ? <img src={seller.logo} alt={s.t('alt.logo', { name: s.seller(seller) })} /> : s.seller(seller).slice(0, 1)}</div>
        <div>
          <span className="small muted">{s.t('meetRoaster')}</span>
          <b style={{ display: 'block' }}>{s.seller(seller)}</b>
          {seller.about && <p>{(s.en && seller.about.en) || seller.about.ar}</p>}
        </div>
      </section>}
    </main>
  );
}
