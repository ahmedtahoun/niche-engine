// The arch design (niche settings "bags"): every colour has its cut-out bag, and text on it stays readable.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { getNiche } from '../src/lib/niches.ts';

const cfg = getNiche('coffee')!;
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('every arch colour has a cut-out bag, and the hero uses three of them', () => {
  const { dir, colors, hero } = cfg.bags!;
  for (const [slug, color] of Object.entries(colors)) {
    assert.match(color, /^#[0-9A-F]{6}$/i, slug);
    assert.ok(existsSync(new URL(`../public${dir}/${slug}.webp`, import.meta.url)), `${slug}: run node scripts/cut-bags.mjs`);
  }
  assert.equal(new Set(hero).size, 3);
  assert.ok(hero.every((slug) => colors[slug]));
});

test('hero text (white on the primary colour) is readable', () => {
  assert.ok(contrast(cfg.brand.palette.primary, '#FFFFFF') >= 4.5);
});

test('only the coffee store has the arch design', () => {
  assert.equal(getNiche('umrah')!.bags, undefined);
});
