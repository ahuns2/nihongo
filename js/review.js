// A page for a Japanese-speaking friend to check the lessons. Notes stay on their device until they send them.
import { lessons, sceneVoice, weekOf, weekCount, chatLines } from './lessons.js';
import { illustration } from './art.js';
import { h, ja } from './ui.js';

const KEY = 'nihongo-review', page = document.getElementById('page'), status = document.getElementById('status');
const fill = (text) => text.replaceAll('{me}', 'サム');
const clips = fetch('audio/manifest.json').then((r) => r.json()).catch(() => ({}));
const kept = {}; // what was typed on a line that got unmarked, in case that was a slip
let notes = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* start empty */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch { /* private browsing */ } count(); };
const count = () => { const n = Object.keys(notes).length; status.textContent = n ? `${n} ${n === 1 ? 'line' : 'lines'} marked` : 'Nothing marked yet'; };

const player = new Audio();
let playing = null;
async function play(row, key, text) {
  playing?.classList.remove('playing');
  const all = await clips, file = all[key] ?? all[text];
  if (!file) return;
  playing = row; row.classList.add('playing');
  player.src = 'audio/' + file; player.onended = () => row.classList.remove('playing');
  player.play().catch(() => row.classList.remove('playing'));
}
function line(day, text, en, who, voice) {
  const jp = fill(text), id = `Day ${day}${who ? `, ${who}` : ''}: ${jp}`, box = h('div');
  const flag = h('button.flag', { onclick: () => { if (id in notes) { kept[id] = notes[id]; delete notes[id]; } else notes[id] = kept[id] ?? ''; save(); draw(); box.querySelector('textarea')?.focus(); } }, 'Sounds off');
  const row = h('div.line', {}, h('button', { 'aria-label': `Play: ${jp}`, onclick: () => play(row, voice ? `${voice}|${jp}` : jp, jp) }, who ? h('span.who', {}, who) : null, ja('span.jp', jp), h('span.en', {}, fill(en))), flag);
  const draw = () => {
    const on = id in notes;
    flag.setAttribute('aria-pressed', String(on));
    const area = on ? h('textarea', { 'aria-label': `What would you say instead of ${jp}`, placeholder: 'What would you say instead?', oninput: (e) => { notes[id] = e.target.value; save(); } }) : null;
    if (area) area.value = notes[id];
    box.replaceChildren(...(area ? [area] : []));
  };
  draw();
  return [row, box];
}
function show(week) {
  page.replaceChildren(
    h('h1', {}, 'Does this sound natural?'),
    h('div.intro', {}, ja('p', '不自然なところがあれば「Sounds off」を押して、教えてください。日本語で書いても大丈夫です。'), h('p', {}, 'These are short scenes from an app that teaches beginner Japanese. Tap a line to hear it. If something sounds off, mark it and write what you’d say.'),
      h('p', {}, 'The sentences are short and all in hiragana on purpose. Mark anything wrong or strange in the words or the voice.')),
    h('div.weeks', {}, Array.from({ length: weekCount }, (_, i) => h('button', { 'aria-pressed': String(i === week), onclick: () => { show(i); } }, `Week ${i + 1}`))),
    ...lessons.map((l, i) => {
      if (weekOf(i) !== week) return null;
      const day = i + 1, seen = new Set(l.scene.map((x) => x.jp));
      const replies = chatLines(l).filter((x) => !seen.has(x.jp) && seen.add(x.jp));
      const more = [...l.words.map((w) => [w.ex, w.exEn]), ...(l.build ?? []).map((x) => [x.jp, x.en])].filter(([jp]) => !seen.has(jp) && seen.add(jp));
      return h('section', {}, h('div', { html: illustration(day - 1, l.title) }), h('h2', {}, `Day ${day}. ${l.title}`),
        l.scene.map((x) => line(day, x.jp, x.en, x.who === 'You' ? 'Learner' : x.who, sceneVoice(l, x.who))),
        replies.length ? [h('p.en', { style: 'margin-top:18px' }, 'Other answers the learner can choose. Some are wrong on purpose, and Mika says so.'), replies.map((x) => line(day, x.jp, x.en, x.who === 'You' ? 'Learner' : x.who, sceneVoice(l, x.who)))] : null,
        more.length ? h('details', {}, h('summary', {}, `${more.length} more sentences, if you have time`), more.map(([jp, en]) => line(day, jp, en))) : null);
    }).filter(Boolean));
}
document.getElementById('send').onclick = async () => {
  const list = Object.entries(notes).map(([id, note]) => `${id}\n→ ${note.trim() || '(sounds off)'}`);
  const text = list.length ? `Notes on the Japanese scenes\n\n${list.join('\n\n')}` : 'I read the Japanese scenes and nothing sounded off.';
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); status.textContent = 'Copied. Paste it into a message.'; }
  } catch (e) {
    if (e.name === 'AbortError') return;
    try { await navigator.clipboard.writeText(text); status.textContent = 'Copied. Paste it into a message.'; } catch { status.textContent = 'Your notes couldn’t be shared or copied. Send a screenshot instead.'; }
  }
};
// Opens on the week in the link (?week=2), then on the week they've already marked, then on the newest.
const asked = Number(new URLSearchParams(location.search).get('week')), marked = Math.max(0, ...Object.keys(notes).map((id) => weekOf((parseInt(id.slice(4), 10) || 1) - 1) + 1));
show(Math.min(weekCount, Math.max(1, asked || marked || weekCount)) - 1);
count();
