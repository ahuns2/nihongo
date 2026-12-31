// Saved progress and scheduling. No DOM in here, so it can be tested in Node.
import { fsrs, createEmptyCard, Rating } from '../vendor/ts-fsrs.mjs';
import { lessons, extras } from './lessons.js';
import { learnNext } from './reading.js';

const KEY = 'nihongo';
export const REVIEW_CAP = 40;
const scheduler = fsrs({ request_retention: 0.85, // a little lower than usual, for about a fifth fewer reviews
  enable_fuzz: true, enable_short_term: false });
export const blank = () => ({ v: 1, day: 0, lastDone: '', step: 0, stepDay: '', cards: {}, words: {}, known: {}, kana: {}, weak: {}, log: {}, checks: [], lighter: true, read: [], reading: { kind: 'both', long: false }, settings: { name: 'サム', pace: 8, sound: true, relaxed: false }, results: {} });

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const startOfDay = (offset = 0, now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

export function valid(s) {
  return !!s && s.v === 1 && Number.isInteger(s.day) && s.day >= 0 && ['cards', 'words', 'known', 'settings'].every((k) => s[k] && typeof s[k] === 'object');
}
export function load(store = localStorage) {
  try { const s = JSON.parse(store.getItem(KEY)); if (valid(s)) return lighten({ ...blank(), lighter: false, ...s, settings: { ...blank().settings, ...s.settings } }); } catch { /* start fresh */ }
  return blank();
}
export const save = (state, store = localStorage) => store.setItem(KEY, JSON.stringify(state));

const builtIn = new Map([...learnNext, ...lessons.flatMap((l) => l.words), ...extras].map((w) => [w.id, w]));
export const word = (state, id) => builtIn.get(id) ?? state.words[id];

const pack = (c) => ({ ...c, due: +c.due, last_review: c.last_review ? +c.last_review : undefined });
const unpack = (c) => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });

// Progress saved before reviews got lighter: let go of kana you already know, and space out the words the new way.
function lighten(state) {
  if (state.lighter) return state;
  for (const [key, c] of Object.entries(state.cards)) {
    if (key[0] === 'k') { if (!state.weak[key.slice(2)]) { delete state.cards[key]; state.kana[key.slice(2)] = true; } }
    else if (c.reps && c.stability && c.last_review) c.due = Math.max(c.due, +startOfDay(scheduler.next_interval(c.stability, 0), new Date(c.last_review)));
  }
  delete state.settings.perDay;
  return Object.assign(state, { lighter: true });
}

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
  if (key[0] === 'w') { const [n, right] = state.log[dayKey(now)] ?? [0, 0]; state.log[dayKey(now)] = [n + 1, right + (how !== 'forgot')]; }
}
// Kana you get right stop coming up. Only the ones you miss are scheduled, until you've cleared them.
export function gradeKana(state, k, right, now = new Date()) {
  markKana(state, k, right);
  if (right && !state.weak[k]) { delete state.cards['k:' + k]; state.kana[k] = true; }
  else { delete state.kana[k]; grade(state, 'k:' + k, right ? 'knew' : 'forgot', now); }
}
// By ear, then out loud, then from the page. Hearing comes first because every word has already been seen once.
export const promptFor = (card) => ['hear', 'say', 'read'][card.reps % 3];
// How much of your word reviews you've remembered lately.
export function remembered(state, days = 14, now = new Date()) {
  let n = 0, right = 0;
  for (let i = 0; i < days; i++) { const x = state.log[dayKey(startOfDay(-i, now))]; if (x) { n += x[0]; right += x[1]; } }
  return { n, rate: n ? right / n : 0 };
}
export function due(state, now = new Date(), offset = 0) {
  const end = +startOfDay(1 + offset, now);
  return Object.keys(state.cards).filter((k) => state.cards[k].due < end).sort((a, b) => (state.cards[a].reps > 0) - (state.cards[b].reps > 0) || state.cards[a].due - state.cards[b].due); // new words never wait behind a pile
}
// What's left of today's reviews. Leaving partway doesn't start the limit over.
export const todaysReviews = (state, now = new Date()) => due(state, now).slice(0, Math.max(0, REVIEW_CAP - (state.log[dayKey(now)]?.[0] ?? 0)));
export const minutes = (keys) => Math.max(1, Math.round(keys.reduce((n, k) => n + (k[0] === 'k' ? 4 : 9), 0) / 60));

// Words to learn on top of the lessons: anything skipped in a past lesson, then the extra lists. Coming lessons keep their own words.
export function nextWords(state, n) {
  const have = new Set(Object.keys(state.cards).filter((k) => k[0] === 'w').map((k) => k.slice(2).split('|')[0]));
  const open = (w) => !state.cards['w:' + w.id] && !state.known[w.id];
  return [...[...lessons.slice(0, state.day).flatMap((l) => l.words), ...extras].filter(open), ...learnNext.filter((w) => open(w) && !have.has(w.kana))].slice(0, n);
}
// Words learned today, which are first tested tomorrow.
export const fresh = (state, now = new Date()) => Object.keys(state.cards).filter((k) => k[0] === 'w' && !state.cards[k].reps && state.cards[k].due === +startOfDay(1, now)).map((k) => k.slice(2));
// Today's lesson words, topped up to the number you chose.
export function todaysWords(state, now = new Date()) {
  const own = (lessons[state.day]?.words ?? []).filter((w) => !state.cards['w:' + w.id] && !state.known[w.id]);
  const room = state.settings.pace - fresh(state, now).length - own.length;
  return room > 0 ? [...own, ...nextWords(state, 999).filter((w) => !own.includes(w)).slice(0, room)] : own;
}
// Characters you've missed lately. A miss adds two, each right answer takes one away.
export function markKana(state, k, right) {
  const n = Math.min(4, Math.max(0, (state.weak[k] ?? 0) + (right ? -1 : 2)));
  if (n) state.weak[k] = n; else delete state.weak[k];
}
export function practiceKana(state, pool, n, random = Math.random) {
  const rank = (k) => (state.weak[k] ? -state.weak[k] : state.cards['k:' + k] || state.kana[k] ? 1 : 0);
  return pool.map((k) => [rank(k) + random() * 0.9, k]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
}
// A session belongs to the day it was started, even if it ends after midnight.
export function finishLesson(state, now = new Date()) {
  if (state.day < lessons.length) state.day += 1;
  Object.assign(state, { lastDone: state.stepDay || dayKey(now), step: 0, stepDay: '' });
}
