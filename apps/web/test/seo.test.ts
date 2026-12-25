// Search engine setup and answer pages: verification tags, IndexNow, and that every guide is complete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshStore } from './helpers.ts';
import { brewGuides, guidesAbout, guidesFor } from '../src/lib/guides.ts';
import { speak } from '../src/lib/i18n.ts';
import { seoEn } from '../src/lib/seo-en.ts';
import { pageMeta } from '../src/lib/site.ts';
import { getNiche } from '../src/lib/niches.ts';
import { indexNowKey, publicUrls, revision, submitAllOnNewRevision, submitIndexNow, verificationFor } from '../src/lib/seo.ts';

const coffee = getNiche('coffee')!;

test('verification tags: one token for all sites or per niche; none when unset', () => {
  assert.equal(verificationFor('coffee', {}), undefined);
  assert.deepEqual(verificationFor('coffee', { GOOGLE_SITE_VERIFICATION: 'g-token' }), { google: 'g-token' });
  assert.deepEqual(verificationFor('coffee', { GOOGLE_SITE_VERIFICATION: 'coffee=gc,umrah=gu', BING_SITE_VERIFICATION: 'B1' }), { google: 'gc', other: { 'msvalidate.01': 'B1' } });
  assert.equal(verificationFor('umrah', { BING_SITE_VERIFICATION: 'coffee=B1' }), undefined);
});

test('IndexNow: stable key from the secret, own key allowed, only this domain, production only', async () => {
  const k = indexNowKey({ SESSION_SECRET: 'x'.repeat(40) });
  assert.match(k, /^[0-9a-f]{32}$/);
  assert.equal(k, indexNowKey({ SESSION_SECRET: 'x'.repeat(40) }));
  assert.notEqual(k, indexNowKey({ SESSION_SECRET: 'y'.repeat(40) }));
  assert.equal(indexNowKey({ INDEXNOW_KEY: 'my-own-key-123' }), 'my-own-key-123');

  const sent: { url: string; body: { host: string; key: string; keyLocation: string; urlList: string[] } }[] = [];
  const f = (async (url: string, init: RequestInit) => { sent.push({ url, body: JSON.parse(String(init.body)) }); return new Response('', { status: 202 }); }) as unknown as typeof fetch;
  assert.equal(await submitIndexNow(coffee, ['https://cairoroast.com/p/x'], f, { NODE_ENV: 'development' }), false, 'not from a laptop');
  assert.equal(await submitIndexNow(coffee, ['https://cairoroast.com/p/x', 'https://other.com/y'], f, { NODE_ENV: 'production', SESSION_SECRET: 'x'.repeat(40) }), true);
  assert.equal(sent[0].url, 'https://api.indexnow.org/indexnow');
  assert.equal(sent[0].body.host, 'cairoroast.com');
  assert.equal(sent[0].body.key, k);
  assert.equal(sent[0].body.keyLocation, 'https://cairoroast.com/indexnow-key.txt');
  assert.deepEqual(sent[0].body.urlList, ['https://cairoroast.com/p/x'], 'other hosts are never sent');
  const orig = console.error; console.error = () => {};
  try { assert.equal(await submitIndexNow(coffee, ['https://cairoroast.com/'], (async () => { throw new Error('down'); }) as unknown as typeof fetch, { NODE_ENV: 'production' }), false); } finally { console.error = orig; }
});

test('IndexNow after a deploy on Cloudflare: every page once per version, again for the next one, and again if it failed', async () => {
  freshStore();
  assert.equal(revision({}), null, 'development');
  assert.equal(revision({ SENTRY_RELEASE: '264d1ed4af0db11a2fb893da8bb37f8fa44b97f4' }), '264d1ed4af0d');
  const old = { fetch: globalThis.fetch, rel: process.env.SENTRY_RELEASE, node: process.env.NODE_ENV, err: console.error };
  const sent: string[][] = [];
  let status = 500;
  globalThis.fetch = (async (_url: string, init: RequestInit) => { sent.push(JSON.parse(String(init.body)).urlList); return new Response('', { status }); }) as unknown as typeof fetch;
  console.error = () => {};
  Object.assign(process.env, { NODE_ENV: 'production', SENTRY_RELEASE: 'a'.repeat(40) });
  try {
    await submitAllOnNewRevision([coffee]);
    status = 202;
    await submitAllOnNewRevision([coffee]);
    assert.equal(sent.length, 2, 'a failed notice is sent again');
    assert.deepEqual(sent[1], await publicUrls(coffee));
    await submitAllOnNewRevision([coffee]);
    assert.equal(sent.length, 2, 'once per version');
    process.env.SENTRY_RELEASE = 'b'.repeat(40);
    await submitAllOnNewRevision([coffee]);
    assert.equal(sent.length, 3, 'a new version tells them again');
  } finally {
    globalThis.fetch = old.fetch; console.error = old.err;
    for (const [k, v] of [['SENTRY_RELEASE', old.rel], ['NODE_ENV', old.node]] as const) { if (v === undefined) delete process.env[k]; else Object.assign(process.env, { [k]: v }); }
  }
});

test('public URLs for IndexNow: home, products, box, guides, in Arabic and English', async () => {
  freshStore();
  const urls = await publicUrls(coffee);
  for (const u of ['https://cairoroast.com/', 'https://cairoroast.com/?lang=en', 'https://cairoroast.com/p/chrome', 'https://cairoroast.com/guide/ethiopian-coffee?lang=en', 'https://cairoroast.com/guide/specialty-coffee-prices-egypt']) assert.ok(urls.includes(u), u);
  assert.ok(urls.some((u) => u.includes('/b/')));
  assert.ok(!urls.some((u) => /\/(cart|checkout|admin|order)/.test(u)));
});

test('guides: 21 complete answer pages, both languages, unique slugs, FAQ on each', () => {
  const g = guidesFor('coffee');
  assert.equal(g.length, 21);
  assert.equal(new Set(g.map((x) => x.slug)).size, g.length);
  for (const x of g) {
    for (const t of [x.title, x.description, x.short, ...x.sections.flatMap((s) => [s.h, s.p]), ...x.faq.flatMap((f) => [f.q, f.a])]) {
      assert.ok(t.ar.trim() && t.en.trim(), `${x.slug}: missing text`);
      assert.ok(/[؀-ۿ]/.test(t.ar), `${x.slug}: Arabic text expected`);
    }
    assert.ok(x.faq.length >= 1, `${x.slug}: at least one FAQ`);
    assert.match(x.slug, /^[a-z0-9-]+$/);
    assert.ok(!/best (coffee )?in egypt|أحسن (بن|قهوة)[^.،"]{0,25} في مصر/i.test(JSON.stringify(x)), `${x.slug}: no "best in Egypt" claims`);
  }
  assert.ok(g.find((x) => x.slug === 'specialty-coffee-prices-egypt')?.priceTable);
});

test('coffee pages: every method a taste is best in has a brewing guide; other stores get none', () => {
  const methods = coffee.choices!.flatMap((c) => c.values.map((v) => v.id));
  for (const f of coffee.tasteFamilies!) {
    assert.deepEqual(brewGuides('coffee', f.bestIn).map((g) => g.brew!.method), f.bestIn, f.id);
    for (const m of f.bestIn ?? []) assert.ok(methods.includes(m), m);
  }
  assert.deepEqual(brewGuides('coffee', undefined), [], 'no stated taste, no brewing advice');
  assert.equal(guidesAbout('coffee', 'amber')[0].slug, 'low-acidity-chocolate-coffee');
  assert.equal(guidesAbout('coffee', 'neutron').length, 3);
  assert.deepEqual(guidesAbout('umrah', 'x'), []);
});

test('guides: whole beans only, never told to order ground coffee; every coffee a page is about exists', async () => {
  freshStore();
  const { catalog } = await import('../src/lib/catalog.ts');
  const cat = await catalog();
  for (const x of guidesFor('coffee')) {
    assert.ok(!/order (it|specialty coffee) ground|اطلبه? ?مطحون|اطلبها مطحونة/i.test(JSON.stringify(x)), `${x.slug}: we sell whole beans only`);
    for (const slug of x.products ?? []) assert.ok(cat.productBySlug('coffee', slug), `${x.slug}: ${slug}`);
  }
});

test('no supplier name on the store: product addresses, seller name and texts; old addresses still find the coffee', async () => {
  freshStore();
  const { catalog, isHouseSeller } = await import('../src/lib/catalog.ts');
  const cat = await catalog();
  const urls = await publicUrls(coffee);
  assert.ok(!urls.some((u) => /bonds/i.test(u)), 'a public URL names the supplier');
  const chrome = cat.productBySlug('coffee', 'chrome')!;
  assert.equal(chrome.id, 'bonds-chrome'); // ids stay: past orders, stock, Meta catalog
  assert.equal(cat.productBySlug('coffee', 'bonds-chrome')?.slug, 'chrome'); // old link or saved cart → redirect target
  const seller = cat.sellerOf(chrome);
  assert.ok(isHouseSeller(seller, coffee));
  const text = JSON.stringify([coffee, seller, cat.productsOf('coffee').map((p) => [p.slug, p.nameAr, p.leadAr, p.en, p.faq, p.images])]);
  assert.ok(!/bonds|بوندز/i.test(text.replace(/"bonds-[a-z-]+"/g, '').replace(/"id":"bonds"/g, '').replace(/"sellerId":"bonds"/g, '')), 'a store text names the supplier');
});

test('English search text: every guide and info page has its own title and description, at a length Google shows', () => {
  const paths = ['/guide', '/about', '/notes', '/shipping', '/returns', '/privacy', '/terms', '/sell', ...guidesFor('coffee').map((g) => `/guide/${g.slug}`)];
  const texts = paths.map((p) => { const x = seoEn('coffee', p); assert.ok(x, `${p} has no English search text`); return { p, ...x }; });
  for (const x of texts) {
    assert.ok(x.title.length <= 52, `${x.p}: title ${x.title.length}`);
    assert.ok(x.description.length >= 90 && x.description.length <= 160, `${x.p}: description ${x.description.length}`);
  }
  assert.equal(new Set(texts.map((x) => x.title)).size, texts.length, 'no two titles are the same');
  const o = { title: 'عنوان', description: 'وصف' };
  assert.equal(pageMeta(coffee, 'en', '/guide/cold-brew', o).title, seoEn('coffee', '/guide/cold-brew')!.title);
  assert.equal(pageMeta(coffee, 'ar', '/guide/cold-brew', o).title, 'عنوان', 'Arabic pages keep their own title');
});

test('links: English pages link to English pages; Arabic and private pages stay as they are', () => {
  const en = speak('en'), ar = speak('ar');
  assert.equal(en.href(), '/?lang=en');
  assert.equal(en.href('/p/chrome'), '/p/chrome?lang=en');
  assert.equal(en.href('/search?cat=blends'), '/search?cat=blends&lang=en');
  assert.equal(en.href('/shipping#fees'), '/shipping?lang=en#fees');
  assert.equal(en.href('/p/chrome?lang=en'), '/p/chrome?lang=en');
  assert.equal(speak('en', 'm', '/coffee').href(), '/coffee?lang=en');
  for (const p of ['/cart', '/checkout?promo=X', '/account', '/order/1025?pay=retry', '/passport/abc']) assert.equal(en.href(p), p);
  assert.equal(ar.href('/p/chrome'), '/p/chrome');
  assert.equal(ar.href(), '/');
});
