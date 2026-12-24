// Speed and accessibility rules that are easy to break without noticing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { speak } from '../src/lib/i18n.ts';
import { getNiche } from '../src/lib/niches.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('fonts: every file the styles and the preload name exists', () => {
  const urls = [...new Set([...`${read('src/app/globals.css')}${read('src/app/layout.tsx')}`.matchAll(/\/fonts\/[\w-]+\.woff2/g)].map((m) => m[0]))];
  assert.equal(urls.length, 6);
  for (const u of urls) assert.ok(existsSync(new URL(`../public${u}`, import.meta.url)), u);
});

test('Cloudflare serves hashed files and fonts with a one-year cache, photos with 30 days', () => {
  const h = read('public/_headers');
  for (const d of ['/_next/static', '/fonts']) assert.match(h, new RegExp(`${d}/\\*\\n  Cache-Control: public, max-age=31536000, immutable`));
  for (const d of ['products', 'brands', 'sellers']) assert.match(h, new RegExp(`/${d}/\\*\\n  Cache-Control: public, max-age=2592000`));
});

test('every bot gets the title and description inside <head>', () => {
  assert.match(read('next.config.ts'), /htmlLimitedBots: \/\.\*\//);
});

test('small coloured text on its tint reaches 4.5:1 for stores with bags', () => {
  const rgb = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v * k + b[i] * (1 - k));
  const lum = (c: number[]) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const primary = rgb(getNiche('coffee')!.brand.palette.primary);
  const text = mix(primary, [0, 0, 0], 0.82);
  for (const bg of [mix(primary, [255, 255, 255], 0.12), rgb('#F6F5F1')]) assert.ok((lum(bg) + 0.05) / (lum(text) + 0.05) >= 4.5);
});

test('the language button says what it shows', () => {
  assert.ok(speak('ar', 'm', '').t('lang.switchLabel').startsWith('EN'));
  assert.ok(speak('en', 'm', '').t('lang.switchLabel').startsWith('ع'));
});

test('sold-out sizes and small text on a tint keep a readable colour', () => {
  const css = read('src/app/globals.css');
  assert.doesNotMatch(css, /\.pmeta s \{[^}]*opacity/);
  for (const sel of ['.article .short b', '.steps .n', '.notes span']) {
    const rule = css.split('\n').find((l) => l.startsWith(`${sel} {`));
    assert.ok(rule?.includes('color: var(--primary-text)'), sel);
  }
});

test('the free delivery badge on the home page names the same amount the cart uses', () => {
  const c = getNiche('coffee')!;
  const x = c.freeShippingOverEgp!.toLocaleString('en-US');
  const badge = JSON.stringify((c as unknown as { hero?: unknown }).hero ?? c);
  assert.ok(badge.includes(`شحن مجاني من ${x} ج`) && badge.includes(`Free delivery from EGP ${x}`));
});
