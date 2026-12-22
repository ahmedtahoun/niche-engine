// Tasting-notes dictionary and the "what do you taste?" game.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BONDS_PRODUCTS } from '../src/lib/seeds/bonds.ts';
import { NOTES, noteInfo } from '../src/lib/notes.ts';

test('every note on our coffees (Arabic and English) is in the dictionary', () => {
  for (const p of BONDS_PRODUCTS) {
    for (const n of [...(p.profile?.notes ?? []), ...(p.profile?.notesEn ?? [])]) assert.ok(noteInfo(n), `${p.slug}: "${n}" has no dictionary entry`);
  }
  // Live data spells some notes a little differently: they still match.
  for (const n of ['شوكولاتة داكنة', 'مكسرات محمصة', 'سكر بني', 'خشب البلوط', 'Dark chocolate']) assert.ok(noteInfo(n), n);
});

test('the most specific note wins', () => {
  assert.equal(noteInfo('كراميل باللبن')?.id, 'milk-caramel');
  assert.equal(noteInfo('كراميل')?.id, 'caramel');
  assert.equal(noteInfo('زهر البرتقال')?.id, 'orange-blossom');
  assert.equal(noteInfo('برتقال')?.id, 'orange');
  assert.equal(noteInfo('زهور')?.id, 'floral');
  assert.equal(noteInfo('Orange blossom')?.id, 'orange-blossom');
  assert.equal(noteInfo('something new'), null);
});

test('dictionary entries are complete in both languages, ids unique', () => {
  assert.equal(new Set(NOTES.map((n) => n.id)).size, NOTES.length);
  for (const n of NOTES) for (const t of [n.name, n.what, n.when, n.like]) assert.ok(t.ar.trim() && t.en.trim() && /[؀-ۿ]/.test(t.ar), n.id);
});

