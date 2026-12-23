// /about: the store's story ("story" in the niche settings). Only checked facts, with the sources at the end.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HeroBags } from '@/components/Arch';
import { Footer } from '@/components/Footer';
import { speaker } from '@/lib/lang';
import { getNiche } from '@/lib/niches';
import { jsonLd, pageMeta, siteUrl } from '@/lib/site';

type P = { params: Promise<{ niche: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const cfg = getNiche((await params).niche);
  if (!cfg?.story) return {};
  const s = await speaker(cfg);
  const text = (b: { ar: string; en?: string }) => (s.en && b.en) || b.ar;
  return pageMeta(cfg, s.lang, '/about', { title: text(cfg.story.title), description: text(cfg.story.description), type: 'article' });
}

export default async function AboutPage({ params }: P) {
  const cfg = getNiche((await params).niche);
  if (!cfg?.story) notFound();
  const s = await speaker(cfg);
  const { story } = cfg;
  const text = (b: { ar: string; en?: string }) => (s.en && b.en) || b.ar;
  const ld = {
    '@context': 'https://schema.org', '@type': 'AboutPage', name: text(story.title), description: text(story.description), url: siteUrl(cfg, '/about', s.lang), inLanguage: s.lang,
    about: { '@type': 'Organization', name: s.brand(cfg), url: siteUrl(cfg) }, ...(story.sources ? { citation: story.sources.map((x) => x.url) } : {}),
  };
  return (
    <main className="arch-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="band hero-arch">
        <div className="ha-text">
          <h1>{text(story.title)}</h1>
          <p>{text(story.lead)}</p>
        </div>
        <HeroBags cfg={cfg} alt={s.t('alt.hero', { brand: s.brand(cfg) })} />
      </section>
      <div className="band story">
        {story.parts.map((x) => (
          <section key={x.title.ar}>
            <h2>{text(x.title)}</h2>
            <div>{x.text.map((p) => <p key={p.ar}>{text(p)}</p>)}</div>
          </section>
        ))}
      </div>
      <section className="band story-end">
        <Link className="btn" href={`${s.href()}#coffees`}>{text(cfg.hero?.cta ?? { ar: s.t('startShopping') })}</Link>
        {story.note && <p>{text(story.note)}</p>}
        {story.sources && <ul><li className="lbl">{s.t('story.sources')}:</li>{story.sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener" dir="ltr">{x.name}</a></li>)}</ul>}
      </section>
      <div className="band foot-band"><Footer cfg={cfg} s={s} /></div>
    </main>
  );
}
