import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, markKana } from '../js/core.js';
import { beats, romaji, soundOut } from '../js/kana.js';
import { pile, pool, readable, readingWords } from '../js/reading.js';
test('every word to sound out is complete and appears once', () => {
  assert.equal(new Set(readable.map((w) => w.kana)).size, readable.length);
  for (const w of readingWords) {
    assert.ok(/^([ぁ-ん]+|[ァ-ヶー]+)$/.test(w.kana) && w.en, w.kana);
    assert.ok(w.accent <= beats(w.kana).length, w.kana);
  }
});
test('every character in every word has a sound to show', () => {
  for (const w of readable) for (const s of soundOut(w.kana)) assert.ok(s.sound, `${w.kana}: ${s.beat}`);
});
test('long sounds and pauses are read the way they’re said', () => {
  const say = (k) => soundOut(k).map((x) => x.sound).join(' ');
  assert.equal(say('こうえん'), 'ko o e n'); assert.equal(say('とけい'), 'to ke e'); assert.equal(say('コーヒー'), 'ko o hi i');
  assert.equal(say('きっぷ'), 'ki pause pu'); assert.equal(say('くうこう'), 'ku u ko o'); assert.equal(say('ソファ'), 'so fa'); assert.equal(romaji('ティ'), 'ti');
});
test('each choice has plenty of words, short or long', () => {
  for (const kind of ['both', 'hiragana', 'katakana']) for (const long of [false, true]) {
    const p = pool({ kind, long });
    assert.ok(p.length >= 50, `${kind} ${long}: ${p.length}`);
    assert.ok(p.every((w) => beats(w.kana).length > 3 === long));
  }
});
test('the pile favors characters you miss and leaves recent words for last', () => {
  const s = blank(), options = { kind: 'hiragana', long: false }; markKana(s, 'ね', false);
  const top = pile(s, options, () => 0.5)[0]; assert.ok(top.kana.includes('ね'));
  s.read = [top.id]; assert.equal(pile(s, options).at(-1).id, top.id);
});
