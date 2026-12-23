import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { NicheConfig } from '@niche-engine/core';
import type { BundleView } from '@/lib/catalog';
import type { Guide } from '@/lib/guides';
import type { Speaker } from '@/lib/i18n';
import type { Product, Review } from '@/lib/types';
import { ArchCard, BagArch, HeroBags } from './Arch';
import { Footer } from './Footer';

/** Coffee home page: the logo's arch holds the bags; coffees are grouped by taste. */
export function ArchHome({ cfg, s, products, byOf, box, reviews, faq, guides }: {
  cfg: NicheConfig; s: Speaker; products: Product[]; byOf: (p: Product) => string; box: BundleView | null;
  /** Reviews from delivered orders only. */ reviews: { r: Review; p: Product }[];
  faq: { q: string; a: string }[]; guides: Guide[];
}) {
  const text = (b?: { ar: string; en?: string }) => (b ? (s.en && b.en) || b.ar : '');
  const families = (cfg.tasteFamilies ?? []).map((f) => ({ id: f.id, title: (s.en && f.labelEn) || f.labelAr, hint: (s.en && f.hintEn) || f.hintAr, items: products.filter((p) => p.profile?.family === f.id) })).filter((g) => g.items.length);
  const others = products.filter((p) => !families.some((g) => g.items.includes(p)));
  const groups = [...families, ...(others.length ? [{ id: 'more', title: families.length ? s.t('home.more') : text(cfg.homeSection), hint: undefined, items: others }] : [])];
  return (
    <>
      <section className="band hero-arch">
        <div className="ha-text">
          <h1>{text(cfg.hero!.title)}</h1>
          <p>{text(cfg.hero!.subtitle)}</p>
          <a className="btn" href="#coffees">{text(cfg.hero!.cta)}</a>
          {cfg.hero!.badges?.length ? <ul>{cfg.hero!.badges.map((b) => <li key={b.ar}>{text(b)}</li>)}</ul> : null}
        </div>
        <HeroBags cfg={cfg} alt={s.t('alt.hero', { brand: s.brand(cfg) })} />
      </section>
      <section className="band tastes" id="coffees" aria-label={text(cfg.homeSection)}>
        {groups.map((g) => (
          <section key={g.id} className="taste-group" style={{ '--n': g.items.length } as CSSProperties} aria-labelledby={`taste-${g.id}`}>
            <h2 id={`taste-${g.id}`}>{g.title}</h2>
            {g.hint && <p className="hint">{g.hint}</p>}
            <div className="arch-row">{g.items.map((p) => <ArchCard key={p.id} p={p} by={byOf(p)} cfg={cfg} s={s} quick />)}</div>
          </section>
        ))}
      </section>
      {box && (
        <section className="band box-band" aria-labelledby="box-h">
          <div>
            <h2 id="box-h">{s.t('box.try')}</h2>
            <p>{s.bundle(box.bundle)}. {box.parts.map((x) => s.product(x.product)).join(s.en ? ', ' : '، ')}.</p>
            <div className="num"><b>{s.egp(box.price)}</b> <s>{s.egp(box.fullPrice)}</s></div>
            <Link className="btn" href={s.href(`/b/${box.bundle.id}`)}>{s.t('box.see')}</Link>
          </div>
          <div className="box-bags" aria-hidden="true">{box.parts.slice(0, 3).map((x) => <BagArch key={x.product.id} cfg={cfg} bag={{ slug: x.product.slug, image: x.product.images?.[0] }} alt="" />)}</div>
        </section>
      )}
      {cfg.why && (
        <section className="band why" aria-labelledby="why-h">
          <h2 id="why-h">{text(cfg.why.title)}</h2>
          <div>{cfg.why.points.map((x) => <div key={x.ar}><h3>{text(x)}</h3><p>{text(x.text)}</p></div>)}</div>
          {cfg.story && <Link className="more" href={s.href('/about')}>{s.t('story.read')}</Link>}
        </section>
      )}
      {reviews.length > 0 && (
        <section className="band home-revs" aria-labelledby="revs-h">
          <h2 id="revs-h">{s.t('revs.title')}</h2>
          <div className="rev-strip">{reviews.map(({ r, p }, i) => (
            <Link key={i} href={s.href(`/p/${p.slug}`)} className="rev-card">
              <span className="stars" aria-label={s.t('starsOf', { n: r.stars! })}>{'★'.repeat(r.stars!)}{'☆'.repeat(5 - r.stars!)}</span>
              <p>“{r.text}”</p>
              <span className="small"><b>{r.name}</b> · <span className="muted">{s.product(p)}</span></span>
            </Link>
          ))}</div>
        </section>
      )}
      {faq.length > 0 && (
        <section className="band side" aria-labelledby="faq-h">
          <h2 id="faq-h">{s.t('faq')}</h2>
          <div>{faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </section>
      )}
      {guides.length > 0 && (
        <section className="band side" aria-labelledby="guides-h">
          <h2 id="guides-h">{s.t('guides')}</h2>
          <ul className="reads">
            {guides.slice(0, 4).map((g) => <li key={g.slug}><Link href={s.href(`/guide/${g.slug}`)}>{g.title[s.lang]}</Link></li>)}
            {cfg.tasteFamilies && <li><Link href={s.href('/notes')}>{s.t('notesGuide')}</Link></li>}
            {guides.length > 4 && <li><Link href={s.href('/guide')}>{s.t('allGuides')} ({guides.length})</Link></li>}
          </ul>
        </section>
      )}
      <div className="band foot-band"><Footer cfg={cfg} s={s} /></div>
    </>
  );
}
