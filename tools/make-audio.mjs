// Makes the voice clips in audio/ with Google Cloud Text-to-Speech.
//   node tools/make-audio.mjs --count                 what it would send, without calling Google
//   node tools/make-audio.mjs --samples <folder>      the same few lines in several voices, to choose one
//   node tools/make-audio.mjs --voice Kore            every clip that doesn't exist yet
// The key is added by the cloud environment. Elsewhere, set GOOGLE_TTS_KEY. Never put a key in this folder: it's public.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lessons, extras } from '../js/lessons.js';
import { beats, sets, toKatakana } from '../js/kana.js';

const STAND_IN = '箸';
const LIMIT = 50_000; // characters in one run, far below the free monthly million
const arg = (name) => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1] ?? ''; };

// Google's notation: ^ starts the pitch phrase and ! marks the drop.
export const yomigana = (kana, accent) => '^' + beats(kana).map((b, i) => b + (i + 1 === accent ? '!' : '')).join('');

export function script(name = 'サム') {
  const lines = new Map();
  const add = (text, accent) => {
    if (!text || /[／]/.test(text)) return;
    const t = text.replaceAll('{me}', name);
    if (!lines.has(t) || lines.get(t) === undefined) lines.set(t, accent);
    else if (accent !== undefined && lines.get(t) !== accent) throw new Error(`${t} is needed with two different pitches`);
  };
  for (const w of [...lessons.flatMap((l) => l.words), ...extras]) { add(w.kana, w.accent); add(w.ex); }
  for (const l of lessons) {
    add(l.note?.jp); l.scene.forEach((x) => add(x.jp));
    for (const [a, , b] of l.ear ?? []) { add(a); add(b); }
  }
  Object.values(sets).flat().forEach((k) => add(toKatakana(k)));
  add('すみません、えきはどこですか。');
  return [...lines].map(([text, accent]) => ({ text, accent }));
}

async function synthesize({ text, accent }, voice) {
  // Google only takes a pitch for words written in kanji, so a word is sent as a stand-in kanji with our reading attached.
  const input = { text: accent === undefined ? text : STAND_IN };
  if (accent !== undefined) input.customPronunciations = { pronunciations: [{ phrase: STAND_IN, phoneticEncoding: 'PHONETIC_ENCODING_JAPANESE_YOMIGANA', pronunciation: yomigana(text, accent) }] };
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': process.env.GOOGLE_TTS_KEY ?? 'added-by-the-environment' },
    body: JSON.stringify({ input, voice: { languageCode: 'ja-JP', name: `ja-JP-Chirp3-HD-${voice}` }, audioConfig: { audioEncoding: 'LINEAR16' } }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Google said ${res.status} for “${text}”: ${body.error?.message}`);
  return Buffer.from(body.audioContent, 'base64');
}
// Even loudness, small files, and a format every iPhone plays.
const encode = (wav, file) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', 'pipe:0', '-af', 'loudnorm=I=-16:TP=-1.5', '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', file], { input: wav });

async function main() {
  const all = script(), size = (list) => list.reduce((n, x) => n + x.text.length, 0);
  if (process.argv.includes('--count')) return console.log(`${all.length} clips, ${size(all)} characters`);
  if (arg('samples')) {
    const dir = arg('samples'), lines = ['ありがとう', 'コーヒー', 'すみません、えきはどこですか。'].map((t) => all.find((x) => x.text === t));
    mkdirSync(dir, { recursive: true });
    for (const voice of ['Kore', 'Zephyr', 'Charon', 'Puck']) for (const [i, l] of lines.entries()) encode(await synthesize(l, voice), `${dir}/${voice}-${i + 1}.m4a`);
    return console.log('Samples are in', dir);
  }
  const voice = arg('voice');
  if (!voice) throw new Error('Choose --count, --samples <folder> or --voice <name>');
  const path = new URL('../audio/', import.meta.url).pathname, manifest = JSON.parse(readFileSync(path + 'manifest.json'));
  const todo = all.filter((x) => !manifest[x.text] || !existsSync(path + manifest[x.text]));
  if (size(todo) > LIMIT) throw new Error(`${size(todo)} characters is over the ${LIMIT} limit`);
  try {
    for (const line of todo) {
      const file = createHash('sha256').update(`${voice} ${line.accent ?? ''} ${line.text}`).digest('hex').slice(0, 12) + '.m4a';
      encode(await synthesize(line, voice), path + file); manifest[line.text] = file;
    }
  } finally { writeFileSync(path + 'manifest.json', JSON.stringify(manifest, null, 1) + '\n'); }
  console.log(`${todo.length} new clips, ${size(todo)} characters. Now bump VERSION in sw.js.`);
}
if (process.argv[1] === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
