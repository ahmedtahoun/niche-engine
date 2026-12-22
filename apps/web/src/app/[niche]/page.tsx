import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BundleArt, TrustIcon } from '@/components/Art';
import { ArchHome } from '@/components/ArchHome';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { MiniCart, QuickAddSheet } from '@/components/QuickAdd';
import { catalog, isHouseSeller, isSoldOut } from '@/lib/catalog';
import { guidesFor, readMinutes } from '@/lib/guides';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { CARD_SIZES, responsive } from '@/lib/img';
import { intlPhone, jsonLd, origin, pageMeta, siteUrl } from '@/lib/site';

type P = { params: Promise<{ niche: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const cfg = getNiche((await params).niche);
  if (!cfg) return {};
  const s = await speaker(cfg);
  const d = cfg.brand.description;
  return pageMeta(cfg, s.lang, '/', { title: (cfg.brand.homeTitle && ((s.en && cfg.brand.homeTitle.en) || cfg.brand.homeTitle.ar)) || s.brand(cfg), description: d ? (s.en && d.en) || d.ar : undefined });
}

export default async function Home({ params }: P) {
  const cfg = getNiche((await params).niche);
  if (!cfg) notFound();
  const s = await speaker(cfg);
  const cat = await catalog();
  const hero = cfg.bundles[0] ? cat.bundleView(cfg, cfg.bundles[0].id) : null;
  const products = cat.search(cfg, { sort: 'best' });
  const text = (b?: { ar: string; en?: string }) => (b ? (s.en && b.en) || b.ar : '');
  const sellers = [...new Map(products.map((p) => [p.sellerId, cat.sellerOf(p)])).values()].filter((x) => x.about && !isHouseSeller(x, cfg));
  const guides = [...guidesFor(cfg.id)].sort((a, b) => (b.published ?? b.updated).localeCompare(a.published ?? a.updated)); // newest first
  const fill = (x: string) => x.replace('{shipping}', String(cfg.shippingEgp)).replace('{freeOver}', (cfg.freeShippingOverEgp ?? 0).toLocaleString('en-US')).replace('{depositAbove}', String(cfg.risk.depositAboveEgp)).replace('{deposit}', String(cfg.risk.depositEgp));
  const faq = (cfg.homeFaq ?? []).map((f) => ({ q: text(f.q), a: fill(text(f.a)) }));
  const structured = [
    { '@context': 'https://schema.org', '@type': 'OnlineStore', name: cfg.brand.nameEn, alternateName: cfg.brand.nameAr, url: siteUrl(cfg), description: cfg.brand.description?.en, ...(cfg.brand.logo ? { logo: `${origin(cfg)}${cfg.brand.icon ?? cfg.brand.logo}` } : {}), areaServed: 'EG', currenciesAccepted: 'EGP', paymentAccepted: 'Cash on delivery, InstaPay', ...(cfg.brand.crNumber ? { identifier: { '@type': 'PropertyValue', propertyID: 'Commercial Register (Egypt)', value: cfg.brand.crNumber } } : {}), ...(cfg.brand.whatsapp ? { telephone: intlPhone(cfg.brand.whatsapp), contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: intlPhone(cfg.brand.whatsapp), availableLanguage: ['ar', 'en'] } } : {}) },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.brand.nameEn, url: siteUrl(cfg), inLanguage: ['ar', 'en'], potentialAction: { '@type': 'SearchAction', target: `${siteUrl(cfg, '/search')}?q={q}`, 'query-input': 'required name=q' } },
    ...(faq.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: s.lang, mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []),
  ];
  // Real reviews only (from delivered orders, typed in the admin); the section stays hidden until there are some.
  const revs = products.flatMap((p) => p.reviews.filter((r) => r.stars && r.orderId).map((r) => ({ r, p }))).sort((a, b) => (b.r.at ?? '').localeCompare(a.r.at ?? '')).slice(0, 6);
  const quickAdd = products.length > 0 && <>
    <MiniCart niche={cfg.id} freeOver={cfg.freeShippingOverEgp} freeHint={cfg.freeShippingHint} />
    <QuickAddSheet niche={cfg.id} axes={cfg.optionAxes ?? []} freeOver={cfg.freeShippingOverEgp} />
  </>;
  if (cfg.bags && cfg.hero && products.length) return (
    <main className="arch-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      <ArchHome cfg={cfg} s={s} products={products} byOf={(p) => { const x = cat.sellerOf(p); return isHouseSeller(x, cfg) ? '' : s.t('by', { name: s.seller(x) }); }} box={hero && !hero.parts.some((x) => isSoldOut(x.product)) ? hero : null} reviews={revs} faq={faq} guides={guides} />
      {quickAdd}
    </main>
  );
  return (
    <main className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      {hero && (
        <section className="hero">
          <div className={`art${hero.bundle.image ? ' has-photo' : ''}`}>{hero.bundle.image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img className="photo" {...responsive(hero.bundle.image, CARD_SIZES)} alt={s.bundle(hero.bundle)} loading="lazy" decoding="async" />
            : <BundleArt parts={hero.parts.map((p) => p.product)} />}</div>
          <div>
            <span className="small" style={{ opacity: 0.85 }}>{text(cfg.homeEyebrow)}</span>
            <h2>{s.bundle(hero.bundle)}</h2>
            <p>{hero.parts.map((p) => s.product(p.product).split(' — ')[0]).join(' + ')}</p>
            <div className="price num"><b>{s.egp(hero.price)}</b><s>{s.egp(hero.fullPrice)}</s></div>
            <Link className="btn" href={s.href(`/b/${hero.bundle.id}`)} style={{ marginTop: 8 }}>{s.t('home.details')}</Link>
          </div>
        </section>
      )}
      {cfg.trust?.length ? (
        <ul className="trustbar">{cfg.trust.map((x) => <li key={x.ar}><span className="ti" aria-hidden="true">{TrustIcon[x.icon ?? 'seal']}</span>{text(x)}</li>)}</ul>
      ) : (
        <div className="how">
          <div><b>{s.t('how.1')}</b>{s.t('how.1s')}</div>
          <div><b>{s.t('how.2')}</b>{s.t('how.2s')}</div>
          <div><b>{s.t('how.3')}</b>{s.t('how.3s')}</div>
        </div>
      )}
      {products.length ? (
        <>
          <nav className="chips" aria-label={s.t('categories')}>
            {cfg.categories.map((c) => <Link key={c.id} className="chip" href={s.href(`/search?cat=${c.id}`)}>{s.category(c)}</Link>)}
          </nav>
          <h2 className="sec" id="coffees">{text(cfg.homeSection)}</h2>
          <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} seller={cat.sellerOf(p)} s={s} quick />)}</div>
        </>
      ) : (
        <section className="box soon">
          <b>{s.t('soon.title', { brand: s.brand(cfg) })}</b>
          <span className="muted">{s.t('soon.text')}</span>
          <div className="chips" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {cfg.categories.map((c) => <span key={c.id} className="chip">{s.category(c)}</span>)}
          </div>
        </section>
      )}
      {sellers.map((x) => (
        <section key={x.id} className="roaster" aria-label={s.t('meetRoaster')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="av">{x.logo ? <img src={x.logo} alt={s.t('alt.logo', { name: s.seller(x) })} /> : s.seller(x).slice(0, 1)}</div>
          <div>
            <span className="small muted">{s.t('meetRoaster')}</span>
            <b style={{ display: 'block' }}>{s.seller(x)}</b>
            <p>{(s.en && x.about?.en) || x.about?.ar}</p>
          </div>
        </section>
      ))}
      {revs.length > 0 && (
        <section className="home-revs" aria-labelledby="revs-h">
          <div><h2 className="sec" id="revs-h">{s.t('revs.title')}</h2><span className="muted small">{s.t('revs.sub')}</span></div>
          <div className="rev-strip">{revs.map(({ r, p }, i) => (
            <Link key={i} href={s.href(`/p/${p.slug}`)} className="rev-card">
              <span className="stars" aria-label={s.t('starsOf', { n: r.stars! })}>{'★'.repeat(r.stars!)}{'☆'.repeat(5 - r.stars!)}</span>
              <p>“{r.text}”</p>
              <span className="small"><b>{r.name}</b> · <span className="muted">{s.product(p)}</span></span>
            </Link>
          ))}</div>
        </section>
      )}
      {faq.length > 0 && (
        <section className="home-faq" aria-labelledby="faq-h">
          <h2 className="sec" id="faq-h">{s.t('faq')}</h2>
          {faq.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>
      )}
      {guides.length > 0 && (
        <section style={{ display: 'grid', gap: 10 }} aria-labelledby="guides-h">
          <div>
            <h2 className="sec" id="guides-h">{s.t('guides')}</h2>
            <span className="muted small">{s.t('guidesSub')}</span>
          </div>
          <div className="guide-cards">
            {guides.slice(0, 4).map((g) => {
              const n = readMinutes(g, s.lang);
              return (
                <Link key={g.slug} className="guide-card" href={s.href(`/guide/${g.slug}`)}>
                  <span className="ge" aria-hidden="true">{g.emoji ?? '📖'}</span>
                  <b>{s.en ? g.title.en : g.title.ar}</b>
                  <span className="muted small">{s.en ? g.description.en : g.description.ar}</span>
                  <span className="small rt">{n === 1 ? s.t('readMin1') : s.t('readMin', { n })}</span>
                </Link>
              );
            })}
          </div>
          {guides.length > 4 && <Link className="small" style={{ color: 'var(--primary)', fontWeight: 700 }} href={s.href('/guide')}>{s.t('allGuides')} ({guides.length}) {s.en ? '→' : '←'}</Link>}
        </section>
      )}
      {cfg.acceptsSellers !== false && cfg.tasteFamilies && (
        <Link className="cta-band" href={s.href(`/sell`)}>
          <b>{s.t('sellWithUs')}</b>
          <span className="small">{s.t('sellWithUsSub')}</span>
          <span className="small" style={{ fontWeight: 700 }}>{s.t('learnMore')} {s.en ? '→' : '←'}</span>
        </Link>
      )}
      <Footer cfg={cfg} s={s} />
      {quickAdd}
    </main>
  );
}
