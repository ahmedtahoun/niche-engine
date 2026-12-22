import Link from 'next/link';
import type { ReactNode } from 'react';
import type { NicheConfig } from '@niche-engine/core';
import { choicesFor, isSoldOut, priceRange } from '@/lib/catalog';
import type { Speaker } from '@/lib/i18n';
import { CARD_SIZES, PHOTO_VERSION, responsive } from '@/lib/img';
import type { Product } from '@/lib/types';
import { QuickAddButton } from './QuickAdd';

/** The logo's arch, filled with a colour; whatever it holds stands on its floor. */
export function Arch({ color, className = '', children }: { color: string; className?: string; children: ReactNode }) {
  return (
    <span className={`arch ${className}`.trim()}>
      <svg viewBox="24 8 152 224" aria-hidden="true"><path d="M24 232 V118 C24 70 58 38 100 8 C142 38 176 70 176 118 V232 Z" fill={color} /></svg>
      {children}
    </span>
  );
}

type Bag = { slug: string; image?: string };
const cutout = (cfg: NicheConfig, slug: string) => (cfg.bags?.colors[slug] ? `${cfg.bags.dir}/${slug}.webp?v=${PHOTO_VERSION}` : null);

/** One coffee in its arch: the cut-out bag on its label colour. A coffee without a cut-out yet shows its photo, cropped to the arch. */
export function BagArch({ cfg, bag, alt, eager }: { cfg: NicheConfig; bag: Bag; alt: string; eager?: boolean }) {
  const cut = cutout(cfg, bag.slug);
  const load = { loading: eager ? 'eager' : 'lazy', fetchPriority: eager ? 'high' : 'auto', decoding: 'async' } as const;
  return (
    <Arch color={cfg.bags?.colors[bag.slug] ?? 'var(--base)'} className={cut ? '' : 'plain'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cut ? <img src={cut} alt={alt} width={420} height={658} {...load} /> : bag.image ? <img {...responsive(bag.image, CARD_SIZES)} alt={alt} {...load} /> : null}
    </Arch>
  );
}

/** The three bags of the first screen, in one big arch. */
export function HeroBags({ cfg, alt }: { cfg: NicheConfig; alt: string }) {
  return (
    <Arch color="var(--base)" className="arch-hero">
      {(cfg.bags?.hero ?? []).slice(0, 3).map((slug, i) => {
        const src = cutout(cfg, slug);
        // eslint-disable-next-line @next/next/no-img-element
        return src ? <img key={slug} className={`b${i}`} src={src} alt={i === 0 ? alt : ''} width={420} height={658} fetchPriority="high" decoding="async" /> : null;
      })}
    </Arch>
  );
}

/** The smallest size on sale and its price: "250 g" + "EGP 410". */
export function fromSize(cfg: NicheConfig, p: Product, s: Speaker): { size: string; price: string } {
  const min = priceRange(p).min;
  const v = p.variants.find((x) => x.stock > 0 && (x.price ?? p.price) === min) ?? p.variants.find((x) => (x.price ?? p.price) === min);
  const axis = cfg.optionAxes?.[0];
  const size = axis && v?.opts?.[axis.id];
  return { size: size ? (s.en && axis!.valuesEn?.[size]) || size : '', price: s.egp(min) };
}

/** A coffee: arch, name, tasting notes, size and price. quick: with the "Add" button (needs QuickAddSheet on the page). */
export function ArchCard({ p, by = '', cfg, s, quick }: { p: Product; /** "by …" for a partner roaster's coffee. */ by?: string; cfg: NicheConfig; s: Speaker; quick?: boolean }) {
  const out = isSoldOut(p);
  const notes = (s.en && p.profile?.notesEn?.length ? p.profile.notesEn : p.profile?.notes) ?? [];
  const fam = cfg.tasteFamilies?.find((f) => f.id === p.profile?.family);
  const cat = cfg.categories.find((c) => c.id === p.category);
  const { size, price } = fromSize(cfg, p, s);
  return (
    <article className={`arch-card${out ? ' out' : ''}`}>
      <Link href={s.href(`/p/${p.slug}`)}>
        <BagArch cfg={cfg} bag={{ slug: p.slug, image: p.images?.[0] }} alt={s.product(p)} />
        <h3>{s.product(p)}</h3>
        {by && <span className="small muted">{by}</span>}
        {/* No stated notes yet: say what it is, never a guessed taste. */}
        {quick && <p>{notes.length ? notes.slice(0, 4).join(s.en ? ', ' : '، ') : cat ? s.category(cat) : ''}</p>}
      </Link>
      <div className="arch-buy">
        <span className="num">{size && <>{size}<br /></>}<b>{out ? s.t('soldOutNow') : price}</b></span>
        {quick && !out && <QuickAddButton item={{
          slug: p.slug, id: p.id, name: s.product(p), by, image: p.images?.[0], art: p.art, color: p.color, price: p.price, variants: p.variants, choices: choicesFor(cfg, p),
          notes: fam ? (s.en && fam.labelEn) || fam.labelAr : undefined,
        }} />}
      </div>
    </article>
  );
}
