import * as core from './core.js';
import { lessons, extras, gists, sceneVoice, weekOf } from './lessons.js';
import { sets, romaji, choices, hint, pitch, soundOut, toKatakana } from './kana.js';
import { numbers, bigNumbers, prices, show as figure, priceChoices } from './numbers.js';
import { pile, pool, learnNext } from './reading.js';
import { spaced } from './spaces.js';
import * as audio from './audio.js';
import { illustration, panel } from './art.js';
import { h, icon, ja, marked } from './ui.js';

const app = document.getElementById('app');
const state = core.load();
const save = () => core.save(state);
audio.setRelaxed(state.settings.relaxed);
const setRelaxed = (on) => { state.settings.relaxed = on; audio.setRelaxed(on); save(); };
const fill = (text) => text.replaceAll('{me}', state.settings.name);
const shown = (text) => fill(spaced(text)); // what you read has spaces, what you hear doesn’t
const say = (text, opts) => state.settings.sound || opts?.force ? audio.say(fill(text), opts) : Promise.resolve(false);
let dictionary = null;

function show(screen, motion = '') {
  audio.stop();
  if (motion) screen.classList.add(motion);
  undoAction = null;
  app.replaceChildren(screen);
  settle(screen);
}
// A new screen starts at its heading for anyone using VoiceOver.
function settle(screen) {
  const start = screen.querySelector('main h1, main');
  start?.setAttribute('tabindex', '-1'); start?.focus({ preventScroll: true });
}
const glide = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const noSound = 'The sound didn’t play. Close the app, open it again, and try once more.';
const sounded = async (played, message) => { if (!await played && message.isConnected) message.textContent = noSound; };
// Once a question is answered, Next is the loud button, and the explanation has to be in view.
function answered(message) { app.querySelector('.round.big')?.classList.add('calm'); message?.scrollIntoView({ block: 'nearest', behavior: glide }); }
let undoAction = null; // set just before drawing the next card, and shown in its header
const button = (label, onclick, kind = '') => h('button.btn' + (kind && '.' + kind), { onclick }, label);
const roundButton = (name, label, onclick, extra = '') => h('button.round' + extra, { 'aria-label': label, onclick }, icon(name, extra.startsWith('.big') ? 44 : 24));
const row = (left, side, onclick) => h(onclick ? 'button.row' : 'div.row', { onclick }, h('span', {}, left), h('span.side', {}, side ?? ''), onclick && icon('next', 16));
const toggle = (label, on, change) => { const b = h('button.row', { role: 'switch', 'aria-checked': String(on), onclick: () => { on = !on; b.setAttribute('aria-checked', String(on)); change(on); } }, h('span', {}, label), h('span.switch')); return b; };
// Japanese inside an English sentence stays on one line.
const prose = (text) => text.split(/([\u3040-\u30ff\u4e00-\u9fff]+)/).map((x, i) => (i % 2 ? ja('span' + (x.length < 10 ? '.whole' : ''), x) : x));
// How a screen works is worth saying the first few times.
function early(key, text) { state.tips ??= {}; const n = state.tips[key] ?? 0; if (n >= 3) return ''; state.tips[key] = n + 1; save(); return text; }
const fit = (text) => (text.length > 6 ? '.fit8' : text.length > 4 ? '.fit6' : '');

// ---- Tabs ----
let updated = false; // a new version arrived while a session was open
function tabs(current) {
  if (updated) location.reload();
  const items = [['today', 'Today', today], ['read', 'Read', read], ['words', 'Words', words]];
  return h('nav', { 'aria-label': 'Main' }, items.map(([id, label, go]) => h('button', { onclick: () => go(), 'aria-current': id === current && 'page' }, icon(id, 25), label)));
}
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

const stepsOf = (lesson) => ['review', lesson.kana && 'kana', 'words', lesson.numbers && 'numbers', lesson.ear && 'ear', 'note', lesson.build && 'build', 'recall', 'scene'].filter(Boolean);
const symbol = (lesson) => { const all = [...lesson.note.mark]; return ja('span', all.length === 3 && !lesson.words.length ? all.join(', ') : lesson.note.mark); };
function today() {
  const all = core.due(state), reviews = core.todaysReviews(state), pace = state.settings.pace;
  const doneToday = state.lastDone === core.dayKey(), begun = state.stepDay === core.dayKey();
  const lesson = doneToday ? null : lessons[state.day], learned = core.fresh(state).length;
  const rest = doneToday || !lesson && !reviews.length && learned >= Math.min(pace, learned + core.nextWords(state, 1).length); // nothing more is asked of you today
  const artDay = doneToday || !lesson ? Math.max(0, state.day - 1) : state.day;
  const top = h('div.arttop', {}, h('div', { html: illustration(artDay, lessons[artDay].title) }), roundButton('settings', 'Settings', () => settings(), '.r'));
  const main = h('main.withart', {}, top);
  if (lesson) {
    const steps = stepsOf(lesson), at = begun ? state.step : 0, left = (name) => steps.indexOf(name) >= at, fresh = left('words') ? core.todaysWords(state).length : 0;
    const parts = [
      left('review') && reviews.length && [plural(reviews.length, 'review'), core.minutes(reviews)],
      left('kana') && [lesson.kana.label, 3],
      left('note') && [[fresh ? plural(fresh, 'new word') + ', plus ' : 'How to use ', symbol(lesson)], 1 + Math.round(fresh * 0.4)],
      left('numbers') && ['Numbers and prices', 2],
      left('ear') && [Array.isArray(lesson.ear[0][0]) ? 'Hear the pitch' : 'Ear training', 1],
      left('build') && ['Build a few sentences', lesson.build.length > 3 ? 2 : 1],
      left('recall') && learned + fresh && ['Recall today’s words', 1],
      [lesson.comic ? 'Read a manga page' : lesson.chat ? 'Talk with Mika' : 'Hear and read the scene', lesson.comic || lesson.chat ? 2 : 3],
    ].filter(Boolean);
    main.append(h('h1', {}, lesson.title), h('p.sub', { style: 'margin:8px 0' }, `About ${plural(parts.reduce((n, x) => n + x[1], 0), 'minute')}${begun && at ? ' left' : ''}`),
      h('div.plan', {}, parts.map(([label, m]) => row(label, m + ' min'))),
      left('review') && all.length > reviews.length ? h('p.sub.small', { style: 'margin-top:12px' }, `${plural(all.length - reviews.length, 'more review')} will wait for another day. To catch up, lower your new words in Settings.`) : '',
      h('div.gap', {}, button(begun ? 'Continue session' : 'Start session', () => session())));
  } else {
    main.append(h('h1', {}, rest ? 'Done for today' : 'You finished all 30 days'),
      h('p.sub', { style: 'margin:8px 0 16px' }, rest ? tomorrowText() : reviews.length ? `About ${plural(core.minutes(reviews), 'minute')} of reviews` : 'Nothing to review today'),
      rest ? '' : reviews.length ? button(`Start ${plural(reviews.length, 'review')}`, () => reviewOnly(reviews)) : core.nextWords(state, 1).length ? button(`Learn ${pace} new words`, () => learnExtras(pace)) : '');
  }
  const last = state.checks.at(-1), lapsed = Date.now() - (state.backedUp ?? 0) > 30 * 864e5;
  const test = !last || Date.now() - last.at > 14 * 864e5, copy = lapsed && Object.keys(state.cards).length > 20;
  if (test || copy) main.append(h('div.rows.gap', {}, test ? row('Test your reading and listening', '3 min', check) : null,
    copy ? row(['Save a backup', h('span.sub.small', { style: 'display:block' }, 'Your progress is only on this phone')], '', () => backup()) : null));
  main.append(h('h2', {}, 'If you have longer'), h('div.rows', {},
    doneToday && lessons[state.day] ? row([begun && state.step ? 'Continue the next lesson' : 'Start the next lesson', h('span.sub.small', { style: 'display:block' }, lessons[state.day].title)], '', () => session()) : null,
    rest && all.length ? row(`Review ${Math.min(all.length, core.REVIEW_CAP)} more`, `${core.minutes(all.slice(0, core.REVIEW_CAP))} min`, () => reviewOnly(all.slice(0, core.REVIEW_CAP))) : null,
    ...lessons.map((l, i) => (l.chat && i < state.day ? row('Talk with Mika again', '2 min', () => scene(i, { exit: today })) : null)),
    row('Sound out words', '', () => soundOutWords(today)),
    row('Practice hiragana and katakana', '', () => kanaScreen(state.day >= 3 ? 'katakana' : 'hiragana', 'push')),
    (lesson || rest || reviews.length) && core.nextWords(state, 1).length ? row('Learn 5 more words', extraCost(5), () => learnExtras(5)) : null,
    lessons.findIndex((l) => l.numbers) < state.day ? row('Practice numbers and prices', '2 min', () => { const f = flow(1, today); numberChart((i, l, m, b) => f.draw(0, i, l, m, b), today); }) : null,
    row('Practice speaking', '', speaking)));
  show(h('div.screen.tabbed', {}, main, tabs('today')));
}
const tomorrowText = () => { const k = core.due(state, new Date(), 1); return k.length ? `Tomorrow is ${plural(k.length, 'review')}, about ${plural(core.minutes(k), 'minute')}.` : 'Nothing is due tomorrow.'; };
const extraCost = (n) => `${core.minutes([...core.due(state, new Date(), 1), ...Array(n + (state.lastDone === core.dayKey() ? 0 : core.todaysWords(state).length)).fill('w')])} min tomorrow`;

const place = (top) => { if (typeof top === 'number') app.querySelector('main').scrollTop = top; };
const spot = () => app.querySelector('main').scrollTop;
function read(top) {
  const open = Math.min(state.day + 1, lessons.length);
  show(h('div.screen.tabbed', {}, h('main', {}, h('h1', {}, 'Read'), h('div.gap', {}, button('Sound out words', () => soundOutWords(() => read()))),
    // The week you're in comes first.
    [...Array(weekOf(open - 1) + 1).keys()].reverse().map((week) => [h('h2', {}, `Week ${week + 1}`), h('div.rows', {}, lessons.slice(0, open).filter((_, i) => weekOf(i) === week).map((l, i) => row([ja('span.jp', l.jpTitle), h('span.sub.small', { style: 'display:block' }, l.title)], '', () => { const at = spot(); scene(week * 7 + i, { exit: () => read(at) }); })))])), tabs('read')));
  place(top);
}

function words(before) {
  const list = h('div'), head = h('p.sub', { role: 'status', style: 'margin-top:16px' });
  const input = h('input', { id: 'q', type: 'search', placeholder: 'English or Japanese', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search', value: before?.query, oninput: () => draw(), onkeydown: (e) => { if (e.key === 'Enter') input.blur(); } });
  let turn = 0;
  const has = (id) => !!state.cards['w:' + id];
  const item = (w) => {
    const b = h('button.minor', { onclick: () => { if (has(w.id)) remove(w); else if (!undo(w)) core.addWord(state, w); save(); label(); } });
    const label = () => { const text = has(w.id) ? 'Remove' : removed.has(w.id) ? 'Undo' : 'Add'; b.textContent = text; b.classList.toggle('on', has(w.id)); b.setAttribute('aria-label', text === 'Undo' ? `Undo removing ${w.en}` : `${text} ${w.en}`); };
    label();
    return h('div.row.word', {}, h('button', { style: 'flex:1;min-width:0;text-align:left', onclick: () => { const back = { query: input.value, top: spot() }; details(w, () => words(back)); } }, ja('span.jp', w.kanji || w.kana), w.kanji ? ja('span.k', w.kana) : null, h('span.sub.small.en', {}, w.en)), b);
  };
  const draw = async () => {
    const q = input.value.trim(), mine = ++turn;
    if (!q) {
      const learning = Object.keys(state.cards).filter((k) => k[0] === 'w').map((k) => core.word(state, k.slice(2))).filter(Boolean);
      const next = core.nextWords(state, 5); head.textContent = '';
      list.replaceChildren(next.length ? h('h2', { style: 'margin-top:0' }, 'Next up') : '', ...next.map(item), learning.length ? h('h2', {}, `Learning ${plural(learning.length, 'word')}`) : '', ...learning.reverse().map(item));
      return;
    }
    if (!dictionary) head.textContent = 'Opening the dictionary…';
    const found = await search(q);
    if (mine !== turn) return;
    head.textContent = found === null ? 'The dictionary didn’t load. Check your connection and try again.' : found.length ? '' : 'No matches. Try a shorter word, or type it in kana.';
    list.replaceChildren(...(found ?? []).map(item));
  };
  show(h('div.screen.tabbed', {}, h('main', {}, h('h1', { style: 'margin-bottom:16px' }, 'Words'), h('label.hidden', { for: 'q' }, 'Search'), input, head, list), tabs('words')));
  draw().then(() => place(before?.top));
}

async function search(q) {
  try { dictionary ??= (await (await fetch('data/dictionary.json')).json()).map(([kanji, kana, accent, en]) => ({ id: kana + '|' + kanji, kanji, kana, accent, en: whole(en), low: en.toLowerCase() })); } catch { return null; }
  const low = q.toLowerCase(), kata = toKatakana(q), jp = /[^\x00-\x7f]/.test(q), scored = [];
  const word = new RegExp(`(^|[^a-z])${low.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`);
  const known = new Map([...learnNext, ...lessons.flatMap((l) => l.words), ...extras].map((w) => [w.kana + '|' + w.kanji, w]));
  dictionary.forEach((d, i) => {
    let s = -1;
    if (jp) { const k = toKatakana(d.kana); s = d.kanji === q || k === kata ? 0 : d.kanji.startsWith(q) || k.startsWith(kata) ? 2 : d.kanji.includes(q) ? 4 : -1; }
    else if (word.test(d.low)) { const first = d.low.split(/[,;(]/)[0].trim(); s = first === low || first === 'to ' + low ? 0 : d.low.split(/[,;]/).some((x) => x.trim() === low) ? 1 : 3; }
    if (!jp && known.get(d.id)?.en.toLowerCase().split(/[,;(]/).some((x) => x.trim() === low)) s = 0; // the app’s own wording is often plainer
    if (s >= 0) scored.push([s * 100000 + i, d]);
  });
  // Words the app teaches are the everyday ones, so they lead among equal matches.
  for (const x of scored) if (known.has(x[1].id)) x[0] -= 50000;
  return scored.sort((a, b) => a[0] - b[0]).slice(0, 40).map(([, { low: _, ...d }]) => known.get(d.id) ?? d);
}

// The dictionary file cuts long entries at 90 letters. End on the last complete meaning.
function whole(en) {
  if (en.length < 90) return en;
  let depth = 0, end = 0;
  [...en].forEach((c, i) => { if (c === '(') depth += 1; else if (c === ')') depth -= 1; else if (!depth && /[,;/]/.test(c)) end = i; });
  return end ? en.slice(0, end) : en;
}
// Removing a word also drops its review history, so keep that until the app closes in case it was a mistake.
const removed = new Map();
function remove(w) { removed.set(w.id, [state.cards['w:' + w.id], state.words[w.id]]); core.removeWord(state, w.id); }
function undo(w) {
  const kept = removed.get(w.id);
  if (!kept) return false;
  removed.delete(w.id); state.cards['w:' + w.id] = kept[0];
  if (kept[1]) state.words[w.id] = kept[1];
  return true;
}
function details(w, back) {
  const added = () => !!state.cards['w:' + w.id];
  const body = h('main', { style: 'text-align:center;padding-top:24px' }, wordFace(w), speakControls(w.kana), example(w));
  const foot = h('footer');
  const draw = () => foot.replaceChildren(added() ? button('Remove from my words', () => { remove(w); save(); draw(); }, 'grey') : removed.has(w.id) ? button('Undo remove', () => { undo(w); save(); draw(); }, 'grey') : button('Add to tomorrow’s session', () => { core.addWord(state, w); save(); draw(); }),
    state.known[w.id] ? h('p.sub.small', { style: 'text-align:center;min-height:44px' }, 'Marked as known') : button('I already know it', () => { core.markKnown(state, w.id); save(); draw(); }, 'plain'));
  draw();
  show(h('div.screen', {}, backBar('Words', back), body, foot), 'push');
}
const backBar = (label, go) => h('header.bar', {}, h('button', { onclick: go, style: 'gap:4px;padding:0 8px' }, icon('back', 22), label));

// ---- Shared pieces ----
function pitchLine(kana, accent) {
  if (accent == null) return ja('p.pitch', kana);
  const parts = pitch(kana, accent);
  const drop = parts.findIndex(([, hi], i) => hi && parts[i + 1]?.[1] === false);
  const text = accent === 0 ? 'Pitch rises and stays up' : drop >= 0 ? `Pitch drops after ${parts[drop][0]}` : 'Pitch drops after the word';
  return h('p.pitch', { lang: 'ja', role: 'img', 'aria-label': `${kana}. ${text}` }, pitchMarks(kana, accent).map((mark, i) => h('span.' + mark, {}, parts[i][0])));
}
function pitchMarks(kana, accent) {
  const parts = pitch(kana, accent);
  return parts.map(([, hi], i) => (hi ? 'hi' : 'lo') + (parts[i + 1] && parts[i + 1][1] !== hi || (!parts[i + 1] && accent === parts.length && accent > 0) ? '.turn' : ''));
}
// Dictionary entries list several senses. Lead with the first.
const meaning = (en) => { const i = en.indexOf(';'); return i < 0 ? [en, ''] : [en.slice(0, i), en.slice(i + 1).trim()]; };
const wordFace = (w) => [pitchLine(w.kana, w.accent), w.kanji ? ja('p.huge' + fit(w.kanji), w.kanji) : null, h('h1.question', { style: 'margin-top:12px' }, meaning(w.en)[0]), meaning(w.en)[1] ? h('p.sub.small', { style: 'margin-top:8px' }, 'Also: ' + meaning(w.en)[1]) : null, w.note ? h('p.sub.small', { style: 'margin-top:8px' }, prose(w.note)) : null];
const example = (w) => w.ex ? h('div.rule', {}, h('button', { style: 'width:100%', onclick: () => say(w.ex, { force: true }) }, ja('span.jp', shown(w.ex)), h('span.sub', { style: 'display:block' }, fill(w.exEn)))) : null;

// Listen, slow it down, record yourself, then hear both back to back.
function speakControls(text, voice = null) {
  let take = null, live = null, busy = false;
  const message = h('p.sub.small', { role: 'status', style: 'min-height:24px;margin-top:8px;text-align:center' });
  const control = (name, label, onclick) => h('button', { onclick }, h('span.round', {}, icon(name)), h('span', {}, label));
  const listen = async (opts) => { message.textContent = await audio.say(fill(text), { ...opts, voice }) || opts.quiet ? '' : noSound; };
  const compare = control('compare', 'Compare', async () => { if (!take) return; await audio.say(fill(text), { voice }); await audio.playBack(take); });
  compare.setAttribute('disabled', '');
  const rec = control('mic', 'Record', async () => {
    if (live) return live.stop();
    if (busy) return;
    busy = true;
    try {
      live = await audio.record();
      rec.classList.add('live'); rec.lastChild.textContent = 'Stop'; rec.firstChild.replaceChildren(icon('stop')); message.textContent = 'Say it now';
      const next = await live.result;
      if (take) URL.revokeObjectURL(take.url);
      take = next; message.textContent = '';
      compare.removeAttribute('disabled');
    } catch (e) {
      message.textContent = e.name === 'NotAllowedError' ? 'The microphone is off for this app. Turn it on in the iPhone’s Settings app.' : 'Recording didn’t start. Try again.';
    }
    live = null; busy = false;
    rec.classList.remove('live'); rec.lastChild.textContent = 'Record'; rec.firstChild.replaceChildren(icon('mic'));
    if (take && rec.isConnected) compare.click();
  });
  return h('div', {}, h('div.speak', {}, control('sound', 'Listen', () => listen({})), control('slow', 'Slow', () => listen({ slow: true })), audio.canRecord() ? [rec, compare] : null), message);
}

// Switches between normal and slower speech everywhere in the app.
function speedToggle() {
  const b = h('button.minor', { onclick: () => { setRelaxed(!state.settings.relaxed); draw(); } });
  const draw = () => { b.textContent = 'Slower speech'; b.classList.toggle('sel', state.settings.relaxed); b.setAttribute('aria-pressed', String(state.settings.relaxed)); };
  draw();
  return b;
}

function flow(total, exit) {
  const bar = h('i', { style: 'width:0' }), count = h('span.count'), extra = h('span.undo');
  const root = h('div.screen', {}, h('header.bar', {}, h('button', { 'aria-label': 'Close', onclick: exit }, icon('close', 22)), h('div.track', {}, bar), extra, count));
  let first = true;
  return {
    draw(step, inside, label, main, footer) {
      audio.stop();
      bar.style.width = `${Math.round(((step + inside) / total) * 100)}%`; count.textContent = label;
      root.querySelectorAll('main,footer').forEach((n) => n.remove());
      root.append(main, footer ?? '');
      const undoing = undoAction; undoAction = null;
      extra.replaceChildren(undoing ? h('button', { onclick: undoing }, 'Undo') : '');
      if (first) { show(root, 'up'); first = false; } else { root.classList.remove('up'); settle(root); }
    },
  };
}

// ---- Daily session ----
function session() {
  const day = state.day, lesson = lessons[day];
  if (state.stepDay !== core.dayKey()) { Object.assign(state, { step: 0, stepDay: core.dayKey() }); save(); }
  const steps = stepsOf(lesson);
  const f = flow(steps.length, today);
  const next = () => { state.step += 1; save(); run(); };
  const run = () => {
    const i = state.step;
    if (i >= steps.length) return done(day);
    const at = (inside, label, main, footer) => f.draw(i, inside, label, main, footer);
    ({
      review: () => reviews(core.todaysReviews(state), at, next),
      kana: () => kanaCheck(lesson.kana, at, next),
      words: () => learn(core.todaysWords(state), at, next),
      numbers: () => numberChart(at, next),
      ear: () => ear(lesson.ear, at, next),
      note: () => note(lesson.note, at, next, lesson.build ? 'Build a sentence' : 'Start the scene'),
      build: () => build(lesson.build, at, next),
      recall: () => recall(at, next),
      scene: () => scene(day, { exit: today, finish: next }),
    })[steps[i]]();
  };
  run();
}
function reviewOnly(keys) { const f = flow(1, today); reviews(keys, (i, l, m, b) => f.draw(0, i, l, m, b), today); }
function learnExtras(n) { const f = flow(1, today); const before = new Set(core.fresh(state)), at = (i, l, m, b) => f.draw(0, i, l, m, b); learn(core.nextWords(state, n), at, () => recall(at, today, before)); }
// One go at today’s new words before you leave them. Tomorrow’s review is still the first that counts.
function recall(at, finish, skip = new Set()) { reviews(core.fresh(state).filter((id) => !skip.has(id)).map((id) => 'w:' + id), at, finish, true); }

const ways = { hear: 'What does it mean?', say: 'Say it in Japanese', read: 'What does it mean?' };
function reviews(keys, at, finish, practice = false) {
  // A missed card comes back asking the same thing.
  const queue = keys.map((key) => ({ key, way: practice || !state.settings.sound && core.promptFor(state.cards[key]) === 'hear' ? 'read' : core.promptFor(state.cards[key]) })), total = keys.length, seen = new Set();
  const stored = (key) => structuredClone({ card: state.cards[key], log: state.log, kana: state.kana, weak: state.weak });
  const step = () => {
    const card = queue[0];
    if (!card) return finish();
    const { key } = card, kana = key[0] === 'k', id = key.slice(2), w = kana ? null : core.word(state, id);
    if (!kana && !w) { delete state.cards[key]; queue.shift(); return step(); }
    const spoken = kana ? toKatakana(id) : w.kana;
    const label = `${Math.min(seen.size + 1, total)} of ${total}`, inside = seen.size / total;
    const answer = (right) => {
      const before = !practice && !seen.has(key) ? stored(key) : null;
      // Only the first try of the day counts. After that it repeats until you get it.
      if (!practice && !seen.has(key)) { if (kana) core.gradeKana(state, id, right); else core.grade(state, key, right ? 'knew' : 'forgot'); save(); }
      seen.add(key); queue.shift();
      if (!right) queue.splice(Math.min(3, queue.length), 0, card);
      if (before && queue.length) undoAction = () => {
        const { card: was, ...others } = before;
        Object.assign(state, others); state.cards[key] = was; save();
        const again = queue.indexOf(card); if (again >= 0) queue.splice(again, 1);
        queue.unshift(card); seen.delete(key); step();
      };
      step();
    };
    const reveal = () => {
      const shownAt = performance.now(), grade = (right) => { if (performance.now() - shownAt > 300) answer(right); }; // a double tap on “Show answer” must not grade the card
      at(inside, label, h('main.center', {}, kana ? [ja('p.glyph', id), h('h1', {}, romaji(id))] : wordFace(w), speakControls(spoken), w && example(w)),
        h('footer', {}, h('div.pair', {}, button('Missed it', () => grade(false), 'grey'), button('Got it', () => grade(true)))));
      say(spoken);
    };
    const ask = (way) => {
      const face = kana ? ja('p.glyph', id) : way === 'hear' ? roundButton('sound', 'Play it again', () => audio.say(spoken), '.big.calm') : way === 'say' ? [h('p.lead', {}, meaning(w.en)[0]), rival(w)] : ja('p.huge' + fit(w.kana), w.kana);
      at(inside, label, h('main.center', {}, h('p.sub', { style: 'margin-bottom:16px' }, (seen.has(key) ? 'Once more. ' : '') + (kana ? 'Say this sound' : practice && !seen.size ? 'New today. What does it mean?' : ways[way])), face),
        h('footer', {}, button('Show answer', reveal), way === 'hear' && !kana ? button('Show the word', () => ask('read'), 'plain') : null));
      if (way === 'hear' && !kana) { const here = app.querySelector('main'); audio.say(spoken).then((ok) => { if (!ok && here.isConnected) ask('read'); }); }
    };
    ask(card.way);
  };
  step();
}
// Two words you’re learning can share a meaning. Say which one this isn’t.
const senses = (w) => meaning(w.en)[0].toLowerCase().split(',').map((x) => x.trim());
function rival(w) {
  const mine = senses(w), other = Object.keys(state.cards).filter((k) => k[0] === 'w' && k !== 'w:' + w.id).map((k) => core.word(state, k.slice(2))).find((x) => x && x.kana !== w.kana && senses(x).some((s) => mine.includes(s)));
  return other ? h('p.sub', { style: 'margin-top:12px' }, 'Not ', ja('span', other.kana)) : null;
}

// Characters you miss come back in reviews. The ones you know are left alone.
let quietKana = false; // “Show the sound instead” only changes this check, never the sound elsewhere
function kanaCheck({ set, label, practice }, at, finish) {
  const pool = sets[set], list = practice ?? pool, queue = practice ? practice.slice() : pool.filter((k) => !state.cards['k:' + k] && !state.kana[k]).sort(() => Math.random() - 0.5), again = new Set(), total = list.length;
  let turn = 0;
  if (!queue.length) return finish();
  const step = () => {
    const k = queue[0], doneCount = total - new Set(queue).size;
    if (!k) return summary();
    const spoken = toKatakana(k); // so は is read “ha”, not “wa”
    let picked = false;
    const sound = !quietKana, reading = !!practice && turn++ % 2 === 1; // practice alternates hearing and reading
    const face = (c) => (reading ? romaji(c) : c);
    const text = h('p.status', { role: 'status' });
    const nextButton = button('Next', () => step()); nextButton.style.visibility = 'hidden';
    const hear = async () => { if (!await audio.say(spoken)) text.textContent = 'No sound? Tap “Show the sound instead” below.'; };
    const options = choices(k, pool);
    const tiles = options.map((c) => h('button.tile', { lang: reading ? 'en' : 'ja', onclick: (e) => {
      if (picked) return audio.say(toKatakana(c));
      picked = true;
      const right = c === k;
      if (!again.has(k) && (right ? !practice : !practice || state.cards['k:' + k] || state.kana[k])) core.gradeKana(state, k, right);
      else core.markKana(state, k, right);
      save();
      if (reading || !right) audio.say(spoken);
      tiles[options.indexOf(k)].classList.add('right');
      queue.shift();
      if (right) { text.textContent = 'Right.'; return setTimeout(() => e.target.isConnected && step(), reading ? 750 : 420); }
      e.target.classList.add('wrong'); again.add(k);
      queue.splice(Math.min(4, queue.length), 0, k);
      text.textContent = `It was ${k}, ${romaji(k)}. ${hint(k, c)}`.trim() + ' Tap each one to hear it.';
      nextButton.style.visibility = ''; answered(text);
    } }, face(c)));
    at(doneCount / total, `${Math.min(doneCount + 1, total)} of ${total}`, h('main.center', {},
      h('h1.question', { style: 'margin-bottom:20px' }, reading ? 'What sound is this?' : sound ? 'Which one do you hear?' : 'Which one is this?'),
      reading ? ja('p.glyph', k) : sound ? roundButton('sound', 'Play the sound again', hear, '.big') : h('p', { style: 'font-size:56px;font-weight:700;line-height:1.2' }, romaji(k)), h('div.grid2', {}, tiles), text),
    h('footer', {}, nextButton, reading ? null : button(sound ? 'Show the sound instead' : 'Use audio', () => { quietKana = sound; step(); }, 'plain')));
    if (sound && !reading) audio.say(spoken).then((ok) => { if (!ok && !picked && text.isConnected && !audio.japaneseVoice()) text.textContent = 'No Japanese voice here. Tap “Show the sound instead.”'; });
  };
  const summary = () => {
    const missed = [...again];
    at(1, label, h('main.center', {}, h('h1', {}, missed.length ? `${plural(missed.length, 'character')} to bring back` : 'You remembered all of them'),
      missed.length ? ja('p.jp.big.gap', missed.join('　')) : null,
      h('p.sub.gap', {}, practice ? (missed.length ? 'They’ll come first next time you practice.' : '') : missed.length ? 'They’ll come up again tomorrow. The rest are done.' : 'They won’t take up your review time.')), h('footer', {}, button('Continue', finish)));
  };
  // Say what this is before the first sound plays.
  if (!practice && queue.length === total) at(0, label, h('main.center', {}, h('h1', {}, label), h('p.sub.gap', {}, set === 'combos' ? 'A small ゃ, ゅ or ょ joins the sound before it: き and ゃ make きゃ, said in one beat.' : set.endsWith('Voiced') ? 'Two small marks change a sound: か becomes が. A small circle turns は into ぱ.' : 'You’ll hear a sound and pick its character. Only the ones you miss come back.')), h('footer', {}, button('Start listening', step)));
  else step();
}

// Hiragana and katakana any time, in any order.
function kanaScreen(kind = 'hiragana', motion = '') {
  const pool = [...sets[kind], ...sets[kind + 'Voiced']], weak = pool.filter((k) => state.weak[k]);
  const start = (practice, set = kind) => { const f = flow(1, () => kanaScreen(kind)); kanaCheck({ set, label: 'Practice', practice }, (i, l, m, b) => f.draw(0, i, l, m, b), () => kanaScreen(kind)); };
  const tab = (id, label) => h('button', { 'aria-pressed': String(id === kind), onclick: () => kanaScreen(id) }, label);
  const chart = (list) => h('div.chart', { lang: 'ja' }, list.map((k) => {
    // Leave the gaps where the usual chart has them.
    const column = ['わワらラんンだダ'.includes(k) && 1, 'ゆユ'.includes(k) && 3, 'でデ'.includes(k) && 4, 'よヨをヲどド'.includes(k) && 5].find(Boolean);
    return h('button' + (state.weak[k] ? '.weak' : ''), { style: column ? `grid-column:${column}` : null, onclick: () => audio.say(toKatakana(k)), 'aria-label': romaji(k) + (state.weak[k] ? ', one you miss' : '') }, k, h('small', { lang: 'en' }, romaji(k)));
  }));
  show(h('div.screen', {}, backBar('Today', today), h('main', {}, h('h1', {}, 'Kana'), h('div.segments', {}, tab('hiragana', 'Hiragana'), tab('katakana', 'Katakana')),
    h('div.gap', {}, button('Practice 10', () => start(core.practiceKana(state, sets[kind], 10)))),
    h('div.pair', { style: 'margin-top:8px' }, button(`Practice all ${sets[kind].length}`, () => start(core.practiceKana(state, sets[kind], 99)), 'grey'), button('Practice marks', () => start(core.practiceKana(state, sets[kind + 'Voiced'], 99), kind + 'Voiced'), 'grey')),
    weak.length ? h('p.sub.small.gap', {}, `The ${weak.length === 1 ? 'shaded one is' : `${weak.length} shaded ones are`} next to practice.`) : null,
    h('h2', {}, 'Tap to hear'), chart(sets[kind]), h('h2', {}, 'With marks'), chart(sets[kind + 'Voiced']))), motion);
}

function learn(list, at, finish) {
  const total = list.length;
  let n = 0;
  const step = () => {
    while (list[n] && (state.cards['w:' + list[n].id] || state.known[list[n].id])) n += 1;
    const w = list[n];
    if (!w) return finish();
    const spare = core.nextWords(state, 99).find((x) => !list.includes(x));
    const firstEver = !Object.keys(state.cards).some((k) => k[0] === 'w');
    at(n / total, `${n + 1} of ${total}`, h('main.center', {}, wordFace(w), firstEver ? h('p.sub.small.balance', { style: 'margin-top:8px' }, 'The line shows your pitch: high on top, low underneath.') : null, speakControls(w.kana), example(w)),
      h('footer', {}, button(n + 1 < total ? 'Next word' : 'Continue', () => { core.addWord(state, w); save(); n += 1; step(); }),
        h('div.pair', {}, button('I know this', () => { const here = n; core.markKnown(state, w.id); save(); n += 1; if (list[n]) undoAction = () => { delete state.known[w.id]; save(); n = here; step(); }; step(); }, 'plain'), spare ? button('Swap it', () => { list[n] = spare; step(); }, 'plain') : null)));
    say(w.kana);
  };
  step();
}

// One random word after another, to read aloud. Tapping a character gives you its sound and remembers that you needed it.
function soundOutWords(exit) {
  let words = [];
  const options = state.reading, main = h('main.sounding'), foot = h('footer');
  const next = () => {
    words = words.length ? words : pile(state, options);
    const w = words.shift(), missed = new Set(), beats = soundOut(w.kana);
    state.read = [w.id, ...state.read.filter((id) => id !== w.id)].slice(0, 60); save();
    const tip = h('p.sub.tip', { role: 'status' }, early('sound', 'Read it out loud. Stuck? Tap a character.'));
    const marks = pitchMarks(w.kana, w.accent ?? 0);
    const keys = beats.map(({ beat, sound, tip: why, silent }) => h('button', { 'aria-label': beat, onclick: (e) => {
      e.currentTarget.classList.add('help', 'open');
      if (!missed.has(beat) && !silent) { missed.add(beat); if (state.weak[beat] === undefined || state.weak[beat] < 4) core.markKana(state, beat, false); save(); }
      tip.textContent = why || `${beat} is “${sound}.”`;
      if (!silent) audio.say(toKatakana(beat));
    } }, h('span', {}, beat), h('small', { lang: 'en' }, sound)));
    const word = h('div.sounds', { lang: 'ja', style: `--n:${w.kana.length}` }, keys);
    const answer = h('div.meaning');
    const check = () => {
      // The characters you read without help count toward clearing the ones you miss.
      new Set(beats.map((b) => b.beat)).forEach((b) => { if (state.weak[b] && !missed.has(b)) core.markKana(state, b, true); }); save();
      keys.forEach((k, i) => { k.classList.add('open'); if (w.accent != null) k.firstChild.className = marks[i].replace('.', ' '); });
      tip.textContent = early('missed', 'Tap any character you missed.');
      const mine = state.cards['w:' + w.id] || state.known[w.id];
      const add = h('button.minor', { onclick: () => { core.addWord(state, w); save(); add.textContent = 'Added'; add.classList.add('on'); add.disabled = true; } }, 'Add to my words');
      answer.replaceChildren(h('h1.question', {}, meaning(w.en)[0]), w.note ? h('p.sub.small', { style: 'margin-top:8px' }, prose(w.note)) : '', speakControls(w.kana), mine ? '' : add);
      foot.replaceChildren(button('Next word', next));
      say(w.kana);
    };
    audio.stop();
    main.replaceChildren(word, tip, answer); main.scrollTop = 0;
    foot.replaceChildren(button('Show answer', check));
  };
  const change = (o) => { Object.assign(options, o); save(); words = []; draw(); next(); };
  const bar = h('div');
  const draw = () => bar.replaceChildren(h('header.bar', {}, h('button', { 'aria-label': 'Close', onclick: exit }, icon('close', 22)), h('span', { style: 'flex:1' }), h('button.minor' + (options.long ? '.sel' : ''), { 'aria-pressed': String(options.long), onclick: () => change({ long: !options.long }) }, 'Longer words')),
    h('div.segments.three', {}, [['both', 'Both'], ['hiragana', 'Hiragana'], ['katakana', 'Katakana']].map(([id, label]) => h('button', { 'aria-pressed': String(options.kind === id), onclick: () => change({ kind: id }) }, label))));
  draw(); next();
  show(h('div.screen', {}, bar, main, foot), 'up');
}

// Hear the numbers first, then catch prices by ear.
function numberChart(at, finish) {
  const message = h('p.status', { role: 'status' });
  const chart = (list, wide) => h('div.chart' + (wide ? '.wide' : ''), {}, list.map(([n, kana]) => h('button', { onclick: () => sounded(audio.say(kana), message) }, figure(n), ja('small', kana))));
  at(0, '', h('main', { style: 'padding-top:20px' }, h('h1.question', {}, 'Tap to hear each number'), chart(numbers), chart(bigNumbers, true),
    h('div.rule', {}, h('p', {}, 'Stack them from the biggest down. 1,500 is ', ja('span', 'せん'), ' and ', ja('span', 'ごひゃく'), '.')), message), h('footer', {}, button('Listen for prices', () => priceRounds(at, finish))));
}
function priceRounds(at, finish) {
  const queue = prices.map(([n]) => [Math.random(), n]).sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]), total = queue.length, again = new Set();
  const step = () => {
    const n = queue[0];
    if (!n) return finish();
    let picked = false;
    const left = new Set(queue).size, text = h('p.status', { role: 'status' }), go = button('Next', () => step());
    go.style.visibility = 'hidden';
    const tiles = priceChoices(n).map((x) => h('button.tile.price', { onclick: (e) => {
      if (picked) return sounded(audio.say(x + '円'), text);
      picked = true; queue.shift();
      tiles.find((y) => y.dataset.n === String(n)).classList.add('right');
      if (x !== n) { e.currentTarget.classList.add('wrong'); if (!again.has(n)) queue.splice(Math.min(2, queue.length), 0, n); again.add(n); }
      text.replaceChildren(x === n ? 'Right. ' : `It was ¥${figure(n)}. `, ja('span', prices.find(([y]) => y === n)[1] + 'えん'));
      go.style.visibility = ''; answered(text);
    }, 'data-n': x }, '¥' + figure(x)));
    at(1 - left / (total + 1), `${Math.min(total - left + 1, total)} of ${total}`, h('main.center', {}, h('h1.question', { style: 'margin-bottom:20px' }, 'What’s the price?'), roundButton('sound', 'Play again', () => sounded(audio.say(n + '円'), text), '.big'), h('div.grid2', {}, tiles), text), h('footer', {}, go, button('Skip prices', finish, 'plain')));
    sounded(audio.say(n + '円'), text);
  };
  step();
}

function ear(pairs, at, finish) {
  // Pitch pairs are two [clip, kana, accent, meaning] entries. Length pairs are four strings.
  const sides = (p) => (Array.isArray(p[0]) ? p.map(([clip, kana, accent, en]) => ({ clip, en, face: () => pitchLine(kana, accent), said: `“${en}”` })) : [0, 2].map((i) => ({ clip: p[i], en: p[i + 1], face: () => ja('span', p[i]), said: p[i] })));
  const byPitch = Array.isArray(pairs[0][0]);
  const rounds = pairs.flatMap((p) => [p, p]).sort(() => Math.random() - 0.5).slice(0, 5);
  let n = 0;
  const step = () => {
    if (n >= rounds.length) return finish();
    const [a, b] = sides(rounds[n]), target = Math.random() < 0.5 ? a : b;
    let picked = false;
    const text = h('p.status', { role: 'status' });
    const go = button('Next', () => { n += 1; step(); }); go.style.visibility = 'hidden';
    const tile = (x) => h('button.tile.word', { onclick: (e) => {
      if (picked) return sounded(audio.say(x.clip), text);
      picked = true;
      e.currentTarget.classList.add(x === target ? 'right' : 'wrong');
      if (x !== target) (x === a ? right : left).classList.add('right');
      text.textContent = `${x === target ? 'Right. ' : `It was ${target.said}. `}Tap each one to hear it again.`;
      go.style.visibility = ''; answered(text);
    } }, x.face(), h('small', {}, x.en));
    const left = tile(a), right = tile(b);
    at(n / rounds.length, `${n + 1} of ${rounds.length}`, h('main.center', {}, h('h1.question', { style: 'margin-bottom:20px' }, 'Which one do you hear?'), byPitch && n === 0 ? h('p.sub.small.balance', { style: 'margin:-12px 0 20px' }, 'Same sounds, different pitch. Listen for whether it starts high or low.') : null, roundButton('sound', 'Play again', () => sounded(audio.say(target.clip), text), '.big'), h('div.grid2', {}, left, right), text),
      h('footer', {}, go, button('Skip ear training', finish, 'plain')));
    sounded(audio.say(target.clip), text);
  };
  step();
}

// Tap the pieces into order. A wrong try plays the sentence, so the second try is a listening exercise.
function build(list, at, finish) {
  let n = 0;
  const step = () => {
    const item = list[n];
    if (!item) return finish();
    const answers = [item.parts.join(' '), ...item.also], bank = [...item.parts, ...item.extra].map((text, id) => ({ text, id })).sort(() => Math.random() - 0.5);
    if (answers.includes(bank.slice(0, item.parts.length).map((x) => x.text).join(' '))) bank.reverse();
    let chosen = [], tries = 0, solved = false;
    const line = h('div.answer', { 'aria-label': 'Your sentence' }), pool = h('div.pieces'), text = h('p.status', { role: 'status' });
    const main = button('Check answer', () => {
      if (solved) { n += 1; return step(); }
      solved = answers.includes(chosen.map((x) => x.text).join(' '));
      tries += 1;
      if (!solved && tries > 1) { chosen = item.parts.map((x) => bank.find((y) => y.text === x)); solved = true; text.textContent = 'It goes like this.'; }
      else text.textContent = solved ? 'Right.' : 'Not quite. Listen, then move the pieces.';
      line.classList.toggle('right', solved);
      if (solved) main.textContent = n + 1 < list.length ? 'Next sentence' : 'Continue';
      draw(); audio.say(item.jp);
    });
    const piece = (x, used) => ja('button.piece', x.text, { onclick: () => { if (solved) return audio.say(item.jp); chosen = used ? chosen.filter((y) => y !== x) : [...chosen, x]; text.textContent = ''; draw(); } });
    const draw = () => {
      line.replaceChildren(...chosen.map((x) => piece(x, true)));
      pool.replaceChildren(...bank.map((x) => { const p = piece(x, false); if (chosen.includes(x) || solved) { p.disabled = true; p.classList.toggle('gone', chosen.includes(x)); } return p; }));
      main.disabled = !chosen.length;
    };
    draw();
    at(n / list.length, `${n + 1} of ${list.length}`, h('main', { style: 'padding-top:20px' }, h('h1.question', {}, item.en), line, pool, text), h('footer', {}, main));
  };
  step();
}

function note(n, at, finish, nextLabel) {
  at(0, '', h('main', { style: 'padding-top:20px' }, ja('p.' + (n.mark.length > 2 ? 'fit8' : 'glyph'), n.mark, { style: 'font-weight:700;line-height:1.1;margin-bottom:12px' }), h('h1.question', {}, prose(n.title)),
    h('div.rule', {}, h('button', { style: 'text-align:left', onclick: () => /[／]/.test(n.jp) || say(n.jp, { force: true }) }, marked(shown(n.jp), n.hit), h('span.sub', {}, fill(n.en)))),
    h('div.rule', {}, n.ru ? h('p', { lang: 'ru', style: 'font-size:20px;font-weight:600;margin-bottom:12px' }, fill(n.ru)) : null, n.text.map((x, i) => h('p', { style: i ? 'margin-top:12px' : '' }, prose(fill(x)))))),
  h('footer', {}, button(nextLabel, finish)));
}

// A past lesson's note, opened from its scene.
const noteRow = (day, exit) => { const n = lessons[day].note; return h('div.rows', { style: 'margin-top:20px' }, row([ja('b', [...n.mark].length > 3 || lessons[day].words.length ? n.mark : [...n.mark].join(', ')), '  ', prose(n.title)], '', () => note(n, (_, label, main) => show(h('div.screen', {}, backBar('Scene', () => scene(day, { exit })), main), 'push')))); };

// A manga page: panels run right to left, and the text in the bubbles runs top to bottom.
function comic(day, { exit, finish }) {
  const lesson = lessons[day], help = h('p.sub', { role: 'status' }, 'Tap a bubble to hear it. Start at the top right.');
  const page = h('div.comic', { lang: 'ja' }, lesson.comic.map((c, n) => h('div.panel' + (c.wide ? '.wide' : ''), {}, h('div', { html: panel(n), 'aria-hidden': 'true' }), c.bubbles.map(([i, text, at]) => {
    const l = lesson.scene[i];
    return h('button.balloon', { style: at, 'aria-label': l.jp, onclick: (e) => {
      page.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on');
      help.replaceChildren(h('b', {}, l.who === 'You' ? 'You: ' : l.who + ': '), l.en); audio.say(l.jp, { voice: sceneVoice(lesson, l.who) });
    } }, text);
  }))));
  show(h('div.screen', {}, h('header.bar', {}, h('button', { 'aria-label': 'Close', onclick: exit }, icon('close', 22)), h('span', { style: 'flex:1' }), speedToggle()),
    h('main', {}, h('h1.question', { style: 'margin-bottom:12px' }, lesson.title), page, finish ? null : noteRow(day, exit)), h('footer', {}, h('div.caption', {}, help), finish && button('Finish', finish))), finish ? '' : 'up');
}

// Mika speaks and you choose what to say. An answer that doesn't fit gets a puzzled reply and another try.
function chat(day, { exit, finish }) {
  const lesson = lessons[day], { turns, end } = lesson.chat, list = h('div.lines'), foot = h('footer');
  const tip = early('chat', 'Tap a bubble to hear it again and see what it means.');
  let meanings = false;
  // Keep the newest bubble just above the answers.
  const follow = () => requestAnimationFrame(() => list.lastChild?.scrollIntoView({ block: 'end', behavior: glide }));
  const speak = (l) => audio.say(l.jp, { voice: sceneVoice(lesson, l.who) });
  const add = (l) => {
    const small = h('small', { hidden: true }, l.en);
    const b = h('button.bubble' + (l.who === 'You' ? '.you' : ''), { 'aria-expanded': 'false', onclick: () => { small.hidden = !small.hidden; b.setAttribute('aria-expanded', String(!small.hidden)); if (!small.hidden) speak(l); } }, h('span.who', {}, l.who), ja('span.jp', spaced(l.jp)), small);
    list.append(b);
    follow();
    return speak(l);
  };
  const close = () => foot.replaceChildren(h('div.pair', {}, button('Talk again', () => { list.replaceChildren(); turn(0); }, 'grey'), finish ? button('Finish', finish) : button('Close', exit, 'grey')));
  const turn = (i) => {
    const q = turns[i], wrong = new Set();
    if (!q) { close(); return add(end); }
    const options = q.replies.map((r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const draw = () => { foot.replaceChildren(h('div.hint', {}, h('p.sub.small', {}, wrong.size ? 'That didn’t fit. Try another.' : 'Say your answer out loud, then tap it.'), h('button.minor' + (meanings ? '.sel' : ''), { 'aria-pressed': String(meanings), onclick: () => { meanings = !meanings; draw(); } }, 'Meanings')),
      h('div.replies', {}, options.map((r) => { const b = h('button.reply', { onclick: () => pick(r) }, ja('span.jp', spaced(r.jp)), meanings ? h('small', {}, r.en) : null); b.disabled = wrong.has(r); return b; }))); follow(); };
    const pick = async (r) => {
      foot.replaceChildren(h('div.waiting', { 'aria-hidden': 'true' }));
      await add({ who: 'You', jp: r.jp, en: r.en });
      if (!list.isConnected) return;
      await add(r.back);
      if (!list.isConnected) return;
      if (r.off) { wrong.add(r); draw(); } else turn(i + 1);
    };
    draw(); add(q);
  };
  show(h('div.screen', {}, h('header.bar', {}, h('button', { 'aria-label': 'Close', onclick: exit }, icon('close', 22)), h('span', { style: 'flex:1' }), speedToggle()),
    h('main', {}, h('h1.question', {}, lesson.title), tip && h('p.sub.under-title', {}, tip), finish ? null : noteRow(day, exit), list), foot), finish ? '' : 'up');
  turn(0);
}

function scene(day, { exit, finish }) {
  const lesson = lessons[day];
  if (lesson.comic) return comic(day, { exit, finish });
  if (lesson.chat) return chat(day, { exit, finish });
  let open = -1;
  const list = h('div.lines'), foot = h('footer'), tip = h('p.sub.under-title'), tips = { read: early('read', 'Tap a line to hear it and see what it means.'), listen: finish ? early('listen', 'You don’t need to catch every word.') : '', say: '' };
  const advise = (key) => { tip.textContent = tips[key]; tip.hidden = !tips[key]; };
  const play = async (l) => { const ok = await audio.say(fill(l.jp), { voice: sceneVoice(lesson, l.who) }); if (!ok && tip.isConnected) { tip.hidden = false; tip.textContent = noSound; } return ok; };
  const bubble = (l, i, extra = '') => h('button.bubble' + (l.who === 'You' ? '.you' : '') + extra, { onclick: () => { open = open === i ? -1 : i; draw(); if (open === i) play(l); }, 'aria-expanded': String(open === i) }, h('span.who', {}, l.who), ja('span.jp', shown(l.jp)), open === i ? h('small', {}, fill(l.en)) : null);
  const draw = () => {
    advise('read');
    list.replaceChildren(...lesson.scene.map((l, i) => bubble(l, i)), finish ? '' : noteRow(day, exit));
    foot.replaceChildren(h('div.pair', {}, button('Listen only', () => { listen(); }, 'grey'), button('Say your lines', () => roleplay(0), 'grey')), finish ? button('Finish', finish) : '');
  };
  // The whole scene by ear, with one question to answer. The words stay hidden until you’ve tried.
  let run = 0;
  const listen = async (first = false) => {
    const mine = ++run, [question, right, ...wrong] = gists[day];
    advise('listen');
    const lines = lesson.scene.map((l) => h('button.bubble.quiet' + (l.who === 'You' ? '.you' : ''), { 'aria-label': `${l.who}, play this line`, onclick: () => { run += 1; ready(); play(l); } }, h('span.who', {}, l.who), h('span.jp', { 'aria-hidden': 'true' }, '･･･')));
    const read = () => { run += 1; audio.stop(); draw(); };
    const ready = () => foot.replaceChildren(h('p', { style: 'font-weight:600;text-align:center;margin-bottom:4px' }, question),
      h('div.replies', {}, [right, ...wrong].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => h('button.reply.short', { onclick: () => {
        foot.replaceChildren(h('p.caption', { role: 'status' }, x === right ? 'Right.' : `It was “${right}.”`), button('Read it', read));
      } }, x))), h('div.pair', {}, button('Hear it again', () => listen(), 'plain'), button('Read it', read, 'plain')));
    list.replaceChildren(...lines);
    foot.replaceChildren(button('Skip to the question', () => { run += 1; audio.stop(); ready(); }, 'grey'), button('Read it', read, 'plain'));
    if (first) await new Promise((r) => setTimeout(r, 400));
    for (const [i, l] of lesson.scene.entries()) {
      if (mine !== run || !list.isConnected) return;
      lines.forEach((b, k) => b.classList.toggle('now', k === i));
      lines[i].scrollIntoView({ block: 'nearest', behavior: glide });
      if (!await play(l) && mine === run) { read(); tip.hidden = false; tip.textContent = noSound; return; }
    }
    if (mine !== run || !list.isConnected) return;
    lines.forEach((b) => b.classList.remove('now'));
    ready();
  };
  // The other person's lines play. For yours you get the English, and the Japanese once you've tried.
  const roleplay = async (i, revealed = false) => {
    const l = lesson.scene[i], you = l?.who === 'You';
    if (!l) { open = -1; return draw(); }
    advise('say');
    list.replaceChildren(...lesson.scene.map((x, j) => h('div.bubble' + (x.who === 'You' ? '.you' : '') + (j === i ? '.now' : ''), {}, h('span.who', {}, x.who), x.who !== 'You' || j < i || (j === i && revealed) ? ja('span.jp', shown(x.jp)) : null, x.who === 'You' && j >= i ? h('small', {}, fill(x.en)) : null)));
    list.children[i].scrollIntoView({ block: 'center', behavior: glide });
    const next = button(i + 1 < lesson.scene.length ? 'Next line' : 'Back to the scene', () => roleplay(i + 1));
    if (you && !revealed) return foot.replaceChildren(button('Show my line', () => roleplay(i, true)));
    foot.replaceChildren(...(you ? [speakControls(l.jp, sceneVoice(lesson, l.who))] : []), next);
    if (await play(l) && !you && next.isConnected) roleplay(i + 1);
  };
  draw();
  show(h('div.screen.scene', {}, h('header.bar', {}, h('button', { 'aria-label': 'Close', onclick: exit }, icon('close', 22)), h('span', { style: 'flex:1' }), speedToggle()),
    h('main', {}, h('div', { html: illustration(day, lesson.title) }), h('h1.question', {}, lesson.title), tip, list), foot), finish ? '' : 'up');
  if (finish && state.settings.sound) listen(true);
}

function done(day) {
  const lesson = lessons[day];
  core.finishLesson(state); save();
  show(h('div.screen', {}, h('main', { style: 'padding-top:calc(var(--top) + 64px)' }, h('h1', {}, lesson.can), h('p.gap', {}, ja('span.jp.under', shown(lesson.key))), h('p.sub', { style: 'margin-top:28px' }, tomorrowText())),
  h('footer', {}, button('Done', today), core.nextWords(state, 1).length ? button('Learn 5 more words', () => learnExtras(5), 'grey') : null)));
}

function speaking() {
  const learned = Object.keys(state.cards).filter((k) => k[0] === 'w').map((k) => core.word(state, k.slice(2))).filter((w) => w?.ex);
  const list = (learned.length ? learned : lessons[0].words).sort(() => Math.random() - 0.5).slice(0, 8);
  const f = flow(1, today);
  const step = (n) => {
    const w = list[n];
    if (!w) return today();
    f.draw(0, n / list.length, `${n + 1} of ${list.length}`, h('main.center', {}, pitchLine(w.kana, w.accent), ja('p.jp.big', shown(w.ex), { style: 'margin-top:16px' }), h('p.sub', { style: 'margin-top:8px' }, fill(w.exEn)), speakControls(w.ex)), h('footer', {}, button(n + 1 < list.length ? 'Next' : 'Done', () => step(n + 1))));
    audio.say(fill(w.ex));
  };
  step(0);
}

// ---- Progress check ----
// Read ten words against the clock, then ten words by ear and ten out loud. You only compare with your own last time.
function check() {
  const shuffle = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const f = flow(3, today), last = state.checks.at(-1), result = { at: Date.now() };
  const learned = shuffle(Object.keys(state.cards).filter((k) => k[0] === 'w').map((k) => core.word(state, k.slice(2))).filter(Boolean));
  const middle = (...x) => h('main.center', {}, ...x), text = (x) => h('p.sub.gap.balance', {}, x);
  const start = () => f.draw(0, 0, '', middle(h('h1', {}, 'Test your reading and listening'), text(learned.length < 8 ? 'Ten words to read out loud.' : 'Ten words to read, ten to hear and ten to say.')), h('footer', {}, button('Start test', reading)));
  const reading = () => {
    const words = shuffle(pool({ kind: 'both', long: false })).slice(0, 10), missed = new Set();
    f.draw(0, 0, '', middle(h('h1', {}, 'Read ten words out loud'), text('You’re timed, so stop the clock as soon as you finish.')), h('footer', {}, button('Start the clock', () => {
      const from = performance.now(), grid = (tap) => h('div.grid2', { style: 'margin-top:16px' }, words.map((w) => { const b = h('button.tile.word.short', { onclick: () => tap?.(w, b) }, ja('span', w.kana), tap ? h('small', {}, soundOut(w.kana).map((x) => (x.sound === 'pause' ? '·' : x.sound)).join('')) : null); return b; }));
      f.draw(0, 0.3, '', h('main', {}, grid()), h('footer', {}, button('Stop the clock', () => {
        const seconds = (performance.now() - from) / 1000;
        result.speed = Math.round(words.reduce((n, w) => n + soundOut(w.kana).length, 0) / seconds * 60);
        f.draw(0, 0.7, '', h('main', {}, h('p', { style: 'margin-top:12px' }, 'Tap any you misread.'), grid((w, b) => { if (missed.delete(w)) return b.classList.remove('wrong'); missed.add(w); b.classList.add('wrong'); audio.say(w.kana); })), h('footer', {}, button('Continue', () => { result.slips = missed.size; hearing(); })));
      })));
    })));
  };
  const hearing = () => {
    if (learned.length < 8) return finish();
    const words = learned.slice(0, 10); let n = 0, right = 0;
    const step = () => {
      const w = words[n]; let picked = false;
      if (!w) { result.hear = [right, words.length]; return speakingPart(); }
      const lead = (x) => meaning(x.en)[0], wrong = shuffle(learned.filter((x) => x !== w && !senses(x).some((s) => senses(w).includes(s)))).slice(0, 3);
      const go = button('Next', () => { n += 1; step(); }); go.style.visibility = 'hidden';
      const options = shuffle([w, ...wrong]).map((x) => { const b = h('button.reply.short', { onclick: () => { if (picked) return; picked = true; right += x === w; b.classList.add(x === w ? 'right' : 'wrong'); options[options.findIndex((o) => o.dataset.id === w.id)].classList.add('right'); go.style.visibility = ''; answered(); }, 'data-id': x.id }, lead(x)); return b; });
      f.draw(1, n / words.length, `${n + 1} of ${words.length}`, middle(h('h1.question', { style: 'margin-bottom:20px' }, 'What does it mean?'), roundButton('sound', 'Play it again', () => audio.say(w.kana), '.big'), h('div.replies.gap', { style: 'width:100%' }, options)), h('footer', {}, go));
      audio.say(w.kana);
    };
    step();
  };
  const speakingPart = () => {
    const words = learned.length >= 16 ? learned.slice(10, 20) : shuffle(learned).slice(0, 10); let n = 0, right = 0;
    const step = () => {
      const w = words[n];
      if (!w) { result.say = [right, words.length]; return finish(); }
      let shownAt = 0; const at = (main, foot) => f.draw(2, n / words.length, `${n + 1} of ${words.length}`, main, h('footer', {}, foot)), mark = (ok) => { if (performance.now() - shownAt < 300) return; right += ok; n += 1; step(); };
      at(middle(h('p.sub', { style: 'margin-bottom:16px' }, ways.say), h('p.lead', {}, meaning(w.en)[0]), rival(w)), button('Show answer', () => {
        at(middle(wordFace(w), speakControls(w.kana)), h('div.pair', {}, button('Missed it', () => mark(false), 'grey'), button('Got it', () => mark(true)))); shownAt = performance.now(); audio.say(w.kana);
      }));
    };
    step();
  };
  const finish = () => {
    state.checks = [...state.checks, result].slice(-30); save();
    const now = core.remembered(state), was = (x) => (x == null ? '' : `Last time ${x}`), of = (x) => (x ? `${x[0]} of ${x[1]}` : null);
    const line = (label, value, before) => row([label, before ? h('span.sub.small', { style: 'display:block' }, before) : null], h('b', {}, value));
    const pace = state.settings.pace, advice = now.n < 40 ? null : now.rate >= 0.9 && pace < 10 ? `You remember ${Math.round(now.rate * 100)}% of your reviews. You can handle 10 new words a day. Change it in Settings.` : now.rate < 0.75 && pace > 5 ? `You remember ${Math.round(now.rate * 100)}% of your reviews. Try 5 new words a day for a week.` : `Your pace of ${pace} new words a day suits you.`;
    f.draw(3, 0, '', h('main', { style: 'padding-top:20px' }, h('h1', {}, last ? 'Your results' : 'Your first results'), h('div.rows.gap', {},
      line('Reading speed', `${result.speed} beats a minute`, was(last?.speed)), line('Words misread', `${result.slips} of 10`, was(last?.slips)),
      result.hear ? line('Words by ear', of(result.hear), was(of(last?.hear))) : null, result.say ? line('Words out loud', of(result.say), was(of(last?.say))) : null,
      now.n >= 40 ? line('Reviews remembered', `${Math.round(now.rate * 100)}%`, 'Over the last two weeks') : null),
      text(advice ?? (result.hear ? 'You’ll be asked again in two weeks. A difference of one or two words is just luck.' : 'You’ll be asked again in two weeks. By then it can test your listening and speaking too.'))), h('footer', {}, button('Done', today)));
  };
  start();
}

// ---- Settings ----
async function backup() {
  const f = new File([JSON.stringify(state)], `nihongo-backup-${core.dayKey()}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { return; /* closed the share sheet */ } }
  else h('a', { href: URL.createObjectURL(f), download: f.name }).click();
  state.backedUp = Date.now(); save();
}
function settings(motion = true) {
  const message = h('p.sub.small', { role: 'status', style: 'margin-top:12px' });
  const file = h('input.hidden', { type: 'file', accept: 'application/json,.json', id: 'restore', tabindex: '-1', onchange: async () => {
    try {
      const s = JSON.parse(await file.files[0].text());
      if (!core.valid(s)) throw new Error();
      if (!confirm('Replace the progress on this phone with this backup?')) return;
      core.save(s); location.reload();
    } catch { message.textContent = 'That file isn’t a Nihongo backup. Nothing was changed.'; }
  } });
  const name = h('input', { id: 'name', value: state.settings.name, maxlength: '12', lang: 'ja', oninput: () => { state.settings.name = name.value.trim() || 'サム'; save(); } });
  show(h('div.screen', {}, backBar('Today', today), h('main', {}, h('h1', {}, 'Settings'),
    h('h2', {}, 'Your name in the scenes'), h('label.sub.small', { for: 'name', style: 'display:block;margin:4px 0 12px' }, 'In katakana. Lines with any name but サム use the phone’s own voice.'), name,
    h('h2', {}, 'New words a day'), h('div.segments.four', {}, [3, 5, 8, 10].map((n) => h('button', { 'aria-pressed': String(state.settings.pace === n), onclick: () => { state.settings.pace = n; save(); settings(false); } }, String(n)))),
    h('p.sub.small', { style: 'margin-top:8px' }, 'Each new word adds a few reviews over the next weeks.'),
    h('h2', {}, 'Sound and speaking'), h('div.rows', {}, row('Test recording on this phone', '', () => recordingTest()), toggle('Slower speech', state.settings.relaxed, setRelaxed), toggle('Play audio automatically', state.settings.sound, (on) => { state.settings.sound = on; save(); })),
    h('h2', {}, 'Your progress'), h('p.sub.small', { style: 'margin-top:4px' }, 'Deleting the app from your Home Screen deletes this too.'), h('div.rows', {}, row('Test your reading and listening', '3 min', () => check()), row('Save a backup', '', backup), row('Restore a backup', '', () => file.click())), file, message,
    h('h2', {}, 'Credits'), h('p.sub.small', { style: 'margin-top:4px' }, 'Dictionary: JMdict, property of the Electronic Dictionary Research and Development Group, used under its licence (edrdg.org). Pitch accents: Kanjium by Uros O., CC BY-SA 4.0. The dictionary file here is a shortened mix of the two, shared under CC BY-SA 4.0. Scheduling: ts-fsrs, MIT.'))), motion === false ? '' : 'push');
}

async function recordingTest() {
  const line = 'すみません、えきはどこですか。', result = { ...state.results };
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  let stored = false;
  try { stored = await navigator.storage?.persisted?.() || await navigator.storage?.persist?.() || false; } catch { /* not supported */ }
  const offline = !!navigator.serviceWorker?.controller;
  Object.assign(result, { homeScreen: standalone, canRecord: audio.canRecord(), voice: audio.japaneseVoice()?.name ?? 'none', stored, offline, system: navigator.userAgent.match(/OS [\d_]+|Version\/[\d.]+/g)?.join(' ') ?? 'unknown' });
  let take = null, live = null;
  const status = h('p', { role: 'status', style: 'min-height:48px;margin:12px 0;text-align:center' }, 'Tap record, read the line aloud, then tap stop.');
  const rec = h('button.btn', { onclick: async () => {
    if (live) return live.stop();
    try {
      live = await audio.record();
      rec.replaceChildren(icon('stop'), 'Stop'); status.textContent = 'Recording…';
      take = await live.result;
      Object.assign(result, { recordedBytes: take.size, format: take.type });
      status.textContent = take.size > 1000 ? 'Recorded. Now play it back.' : 'The recording came out empty.';
      if (take.size > 1000) [mine, both].forEach((b) => b.removeAttribute('disabled'));
    } catch (e) { result.error = e.name; status.textContent = e.name === 'NotAllowedError' ? 'The microphone is off for this app. Turn it on in the iPhone’s Settings app.' : `Recording failed (${e.name}).`; }
    live = null; rec.replaceChildren(icon('mic'), 'Record'); draw();
  } }, icon('mic'), 'Record');
  const mine = button('Play yours', async () => { result.playedBack = await audio.playBack(take); draw(); }, 'grey');
  const both = button('Play both', async () => { await audio.say(line); result.playedBoth = await audio.playBack(take); draw(); }, 'grey');
  [mine, both].forEach((b) => b.setAttribute('disabled', ''));
  const checks = h('div.rows');
  const draw = () => {
    state.results = result; save();
    checks.replaceChildren(row('Opened from the Home Screen', standalone ? 'Yes' : 'No'), row('Recording available', result.canRecord ? 'Yes' : 'No'), row('Japanese voice', result.voice === 'none' ? 'Not found' : result.voice), row('Works offline', offline ? 'Yes' : 'Not yet'), row('Protected storage', stored ? 'Yes' : 'Not granted'));
  };
  draw();
  show(h('div.screen', {}, backBar('Settings', () => settings()), h('main', {}, h('h1', {}, 'Recording test'), standalone ? null : h('p.sub.gap', {}, 'For a real test, tap Share, then Add to Home Screen, and open it from there.'),
    h('button.rule', { style: 'text-align:center', onclick: () => audio.say(line) }, ja('span.jp', line), h('span.sub', { style: 'display:block' }, 'Excuse me, where is the station?')), status, rec, h('div.pair', { style: 'margin-top:8px' }, mine, both),
    h('h2', {}, 'What the phone reports'), checks)), 'push');
}

navigator.storage?.persist?.().catch(() => {}); // ask the phone not to clear your progress
audio.hasClips(); // load the clip list now, so the first tap plays right away
today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && app.querySelector('.withart') && app.querySelector('nav')) today(); });
// Pick up a new version as soon as it's ready, but never in the middle of a session.
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (app.querySelector('nav')) location.reload(); else updated = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
