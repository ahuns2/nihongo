// Saved progress and scheduling. No DOM in here, so it can be tested in Node.
import { fsrs, createEmptyCard, Rating } from '../vendor/ts-fsrs.mjs';
import { lessons, extras } from './lessons.js';

const KEY = 'nihongo';
export const REVIEW_CAP = 40;
const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true, enable_short_term: false });
export const blank = () => ({ v: 1, day: 0, lastDone: '', step: 0, stepDay: '', cards: {}, words: {}, known: {}, weak: {}, read: [], reading: { kind: 'both', long: false }, settings: { name: 'サム', perDay: 5, sound: true, relaxed: false }, results: {} });

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const startOfDay = (offset = 0, now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

export function valid(s) {
  return !!s && s.v === 1 && Number.isInteger(s.day) && s.day >= 0 && ['cards', 'words', 'known', 'settings'].every((k) => s[k] && typeof s[k] === 'object');
}
export function load(store = localStorage) {
  try { const s = JSON.parse(store.getItem(KEY)); if (valid(s)) return { ...blank(), ...s, settings: { ...blank().settings, ...s.settings } }; } catch { /* start fresh */ }
  return blank();
}
export const save = (state, store = localStorage) => store.setItem(KEY, JSON.stringify(state));

const builtIn = new Map([...lessons.flatMap((l) => l.words), ...extras].map((w) => [w.id, w]));
export const word = (state, id) => builtIn.get(id) ?? state.words[id];

const pack = (c) => ({ ...c, due: +c.due, last_review: c.last_review ? +c.last_review : undefined });
const unpack = (c) => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });

// A new word is first tested tomorrow. That first real test sets its schedule.
export function addWord(state, w, now = new Date()) {
  if (!builtIn.has(w.id)) state.words[w.id] = w;
  delete state.known[w.id];
  if (!state.cards['w:' + w.id]) state.cards['w:' + w.id] = pack(createEmptyCard(startOfDay(1, now)));
}
export function removeWord(state, id) { delete state.cards['w:' + id]; delete state.words[id]; }
export function markKnown(state, id) { state.known[id] = true; delete state.cards['w:' + id]; }

const grades = { forgot: Rating.Again, barely: Rating.Hard, knew: Rating.Good, easy: Rating.Easy };
export function grade(state, key, how, now = new Date()) {
  const before = state.cards[key] ? unpack(state.cards[key]) : createEmptyCard(now);
  state.cards[key] = pack(scheduler.next(before, now, grades[how]).card);
}
export function due(state, now = new Date(), offset = 0) {
  const end = +startOfDay(1 + offset, now);
  return Object.keys(state.cards).filter((k) => state.cards[k].due < end).sort((a, b) => state.cards[a].due - state.cards[b].due);
}
export const minutes = (keys) => Math.max(1, Math.round(keys.reduce((n, k) => n + (k[0] === 'k' ? 4 : 11), 0) / 60));

export function nextWords(state, n) {
  const upcoming = lessons.slice(state.day + (state.lastDone === dayKey() ? 0 : 1)).flatMap((l) => l.words);
  return [...upcoming, ...extras].filter((w) => !state.cards['w:' + w.id] && !state.known[w.id]).slice(0, n);
}
// Characters you've missed lately. A miss adds two, each right answer takes one away.
export function markKana(state, k, right) {
  const n = Math.min(4, Math.max(0, (state.weak[k] ?? 0) + (right ? -1 : 2)));
  if (n) state.weak[k] = n; else delete state.weak[k];
}
export function practiceKana(state, pool, n, random = Math.random) {
  const rank = (k) => (state.weak[k] ? -state.weak[k] : state.cards['k:' + k] ? 1 : 0);
  return pool.map((k) => [rank(k) + random() * 0.9, k]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
}
export function finishLesson(state, now = new Date()) {
  if (state.day < lessons.length) state.day += 1;
  Object.assign(state, { lastDone: dayKey(now), step: 0, stepDay: '' });
}
