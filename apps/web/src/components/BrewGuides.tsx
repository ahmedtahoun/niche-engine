import type { NicheConfig } from '@niche-engine/core';
import { brewGuides, guidesAbout } from '@/lib/guides';
import type { Speaker } from '@/lib/i18n';
import type { Product } from '@/lib/types';

/**
 * How to brew this coffee: the methods its taste family is best in, each with a one-line recipe and its guide.
 * A coffee without a stated family (no tasting notes yet) gets only the reading links, never a guess.
 */
export function BrewGuides({ p, cfg, s }: { p: Product; cfg: NicheConfig; s: Speaker }) {
  const about = guidesAbout(cfg.id, p.slug);
  if (!about.length) return null;
  const fam = cfg.tasteFamilies?.find((f) => f.id === p.profile?.family);
  const values = (cfg.choices ?? []).filter((c) => c.categories.includes(p.category)).flatMap((c) => c.values);
  const brews = brewGuides(cfg.id, fam?.bestIn).flatMap((g) => { const v = values.find((x) => x.id === g.brew!.method); return v ? [{ g, v }] : []; });
  return (
    <section id="sec-brew" className="brew" aria-labelledby="brew-h">
      <h2 className="h4" id="brew-h">{brews.length ? s.t('brewHow', { name: s.product(p) }) : s.t('readMore')}</h2>
      {brews.length > 0 && <>
        <span className="small muted">{s.t('brewSub')}</span>
        {brews.map(({ g, v }) => (
          <a key={g.slug} className="guide-link" href={s.href(`/guide/${g.slug}`)}>
            <b>{v.emoji && <span aria-hidden="true">{v.emoji} </span>}{s.choiceValue(v)}</b>
            <span className="small muted">{g.brew!.recipe[s.lang]}</span>
          </a>
        ))}
        <h3 className="small brew-more">{s.t('readMore')}</h3>
      </>}
      <ul className="small brew-read">{about.map((g) => <li key={g.slug}><a href={s.href(`/guide/${g.slug}`)}>{g.title[s.lang]}</a></li>)}</ul>
    </section>
  );
}
