import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../js/core.js';
import { lessons, extras, chatLines, weekOf, weekCount } from '../js/lessons.js';
import { prices, priceChoices } from '../js/numbers.js';
import { sets, choices, romaji, pitch, beats, hint } from '../js/kana.js';

test('kana sets are complete and named', () => {
  assert.deepEqual([sets.hiragana.length, sets.katakana.length, sets.hiraganaVoiced.length], [46, 46, 23]);
  for (const k of Object.values(sets).flat()) assert.ok(romaji(k), k);
});
test('choices never include two right answers', () => {
  for (const set of Object.values(sets)) for (const k of set) for (let i = 0; i < 20; i++) {
    const c = choices(k, set);
    assert.equal(new Set(c).size, 4); assert.ok(c.includes(k));
    assert.equal(c.filter((x) => romaji(x) === romaji(k)).length, 1);
  }
  assert.ok(hint('め', 'ぬ'));
});
test('pitch follows Tokyo rules', () => {
  const p = (k, a) => pitch(k, a).map(([, x]) => (x ? 'H' : 'L')).join('');
  assert.deepEqual([p('みず', 0), p('ねこ', 1), p('コーヒー', 3), p('すみません', 4), p('ジュース', 1)], ['LH', 'HL', 'LHHL', 'LHHHL', 'HLL']);
  assert.equal(beats('チョコレート').length, 5);
});
test('lesson content is well formed', () => {
  const all = [...lessons.flatMap((l) => l.words), ...extras];
  assert.equal(new Set(all.map((w) => w.id)).size, all.length);
  for (const w of all) { assert.ok(w.ex && w.exEn && w.accent <= beats(w.kana).length, w.kana); }
  for (const l of lessons) if (l.note.hit) assert.ok(l.note.jp.includes(l.note.hit));
});
test('a new word comes back tomorrow, then spreads out', () => {
  const s = core.blank(), now = new Date(2026, 0, 5, 21), w = lessons[0].words[0], key = 'w:' + w.id;
  core.addWord(s, w, now);
  assert.equal(core.due(s, now).length, 0); assert.equal(core.due(s, now, 1).length, 1);
  let t = core.startOfDay(1, now), last = 0;
  for (let i = 0; i < 5; i++) { core.grade(s, key, 'knew', t); const gap = (s.cards[key].due - t) / 864e5; assert.ok(gap > last, `${gap} > ${last}`); last = gap; t = new Date(s.cards[key].due); }
  core.grade(s, key, 'forgot', t); assert.ok((s.cards[key].due - t) / 864e5 < last);
});
test('missed kana return tomorrow, known kana wait', () => {
  const s = core.blank(), now = new Date(2026, 0, 5, 9);
  core.grade(s, 'k:ぬ', 'forgot', now); core.grade(s, 'k:あ', 'easy', now);
  assert.deepEqual(core.due(s, now, 1), ['k:ぬ']); assert.equal(core.due(s, now).length, 0);
});
test('saving round-trips and bad data starts fresh', () => {
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const s = core.blank(); core.addWord(s, extras[0]); core.finishLesson(s); core.save(s, store);
  assert.deepEqual(core.load(store), JSON.parse(JSON.stringify(s)));
  m.set('nihongo', '{broken'); assert.equal(core.load(store).day, 0); assert.equal(core.valid({ v: 1 }), false);
});
test('extra words skip what you have', () => {
  const s = core.blank(), first = core.nextWords(s, 5);
  assert.equal(first[0].kana, 'すみません'); core.markKnown(s, first[0].id);
  assert.notEqual(core.nextWords(s, 5)[0].id, first[0].id);
});
test('kana practice puts the ones you miss first', () => {
  const s = core.blank(); core.markKana(s, 'ぬ', false); core.markKana(s, 'め', false);
  assert.deepEqual(new Set(core.practiceKana(s, sets.hiragana, 10).slice(0, 2)), new Set(['ぬ', 'め']));
  core.markKana(s, 'ぬ', true); core.markKana(s, 'ぬ', true); assert.equal(s.weak['ぬ'], undefined);
  assert.equal(new Set(core.practiceKana(s, sets.hiragana, 99)).size, 46);
});
test('every sentence can be built from its pieces', () => {
  for (const l of lessons) for (const x of l.build ?? []) {
    assert.match(x.jp.slice(-1), /[。？]/); assert.equal(x.jp.slice(0, -1), x.parts.join(''));
    for (const other of x.also) assert.deepEqual(other.split(' ').sort(), [...x.parts].sort());
    assert.ok(x.extra.every((e) => !x.parts.includes(e)), x.jp); assert.equal(new Set(x.parts).size, x.parts.length, x.jp);
  }
});
test('from week 2, scenes and sentences only use words you have met', () => {
  // Set phrases, names and small words that a scene translates or a note explains.
  const free = 'いらっしゃいませ よろしくおねがいします おねがいします おねがい はじめまして ございます じょうず いいです いきましょう メロンパン じゃあ なん よ えっ クロ せんえん さんびゃくえん ろっぴゃくえん よんひゃくえん なんで？ たべない きた だ だった ある する がすきだからね ちょっとだけ えーっ うーん あー でしょ よかった もういちど じゃない いいなあ なあ やった まだまだ なにした もういった あった みたい はなそう した のまない いる ミカ さん サム うん あっ です ます ません ね は が を に で も の か 、 。 ！ ？ …'.split(' ');
  const met = [...extras.filter((w) => w.kana === 'パン').map((w) => w.kana)];
  for (const [i, l] of lessons.entries()) {
    met.push(...l.words.map((w) => w.kana));
    if (i < 7) continue;
    const stems = met.flatMap((x) => (x.endsWith('ます') ? ['ません', 'ました', 'ませんでした'].map((e) => x.slice(0, -2) + e) : x.endsWith('い') ? [x.slice(0, -1) + 'くない', x.slice(0, -1) + 'かった'] : []));
    const known = [...met, ...stems, ...free].sort((a, b) => b.length - a.length);
    for (const x of [...l.scene, ...chatLines(l), ...(l.build ?? [])]) { let rest = x.jp.replaceAll('{me}', 'サム'); for (const k of known) rest = rest.replaceAll(k, ' '); assert.equal(rest.trim(), '', `${l.title}: ${x.jp}`); }
  }
});
test('price questions have four different answers', () => {
  for (const [n] of prices) for (let i = 0; i < 20; i++) { const c = priceChoices(n); assert.equal(new Set(c).size, 4); assert.ok(c.includes(n)); }
});
test('the last week runs to day 30', () => {
  assert.equal(lessons.length, 30); assert.equal(weekCount, 4);
  assert.deepEqual([0, 6, 7, 20, 21, 29].map(weekOf), [0, 0, 1, 2, 3, 3]);
});
test('the manga page shows every line once, and the conversation always has a way on', () => {
  for (const l of lessons.filter((x) => x.comic)) {
    const all = l.comic.flatMap((c) => c.bubbles);
    assert.deepEqual(all.map(([i]) => i), l.scene.map((_, i) => i));
    for (const [i, text] of all) assert.equal(text.replaceAll('\n', ''), l.scene[i].jp);
  }
  for (const l of lessons.filter((x) => x.chat)) for (const q of l.chat.turns) assert.deepEqual(q.replies.map((r) => r.off), [false, false, true]);
});
