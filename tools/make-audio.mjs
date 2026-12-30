// Makes the voice clips in audio/ with Google Cloud Text-to-Speech.
//   node tools/make-audio.mjs --count                 what it would send, without calling Google
//   node tools/make-audio.mjs --samples <folder>      the same few lines in several voices, to choose one
//   node tools/make-audio.mjs --make                  every clip that doesn't exist yet
//   node tools/make-audio.mjs --redo 'かさ,zephyr|はい。'  make these again (each take comes out a little different)
// The key is added by the cloud environment. Elsewhere, set GOOGLE_TTS_KEY. Never put a key in this folder: it's public.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { lessons, extras, sceneVoice, chatLines } from '../js/lessons.js';
import { readingWords, readable } from '../js/reading.js';
import { beats, sets, toHiragana, toKatakana } from '../js/kana.js';
import { numbers, bigNumbers, prices } from '../js/numbers.js';

const STAND_IN = '箸';
const VOICES = { main: 'Puck', zephyr: 'Zephyr', charon: 'Charon' };
const LIMIT = 50_000; // characters in one run, far below the free monthly million
const arg = (name) => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1] ?? ''; };

// Google's notation: ^ starts the pitch phrase and ! marks the drop.
export const yomigana = (kana, accent) => '^' + beats(kana).map((b, i) => b + (i + 1 === accent ? '!' : '')).join('');

// Listening pairs that aren't lesson words. きて is the て form of くる, accent 1.
const earPitch = { きて: 1, きって: 0, ビル: 1, ビール: 1, おばさん: 0, おばあさん: 2, おじさん: 0, おじいさん: 2, とり: 0, とおり: 3, ここ: 0, こうこう: 0, おと: 2, おっと: 0, ゆき: 2, ゆうき: 1, さか: 2, さっか: 0, ちず: 1, チーズ: 1, いた: 0, した: 0, しった: 0, きた: 1, きった: 1, きいて: 0, いて: 0, いって: 0, まて: 1 };

// Words written with は but said “wa”. A reading is taken literally, so these need the sound spelled out.
export const spoken = { こんにちは: 'こんにちわ', こんばんは: 'こんばんわ', ヲ: 'オ' };
// Spelled-out readings say every vowel in full, but in ます, すき and ふくろ the u nearly disappears. These go as normal text.
export const natural = { かいます: '買います。', たべます: '食べます。', のみます: '飲みます。', いります: '要ります。', いきます: '行きます。', します: 'します。', よみます: '読みます。', います: 'います。', あります: 'あります。', みます: '見ます。', すき: '好き。', ふくろ: '袋。', ふく: '服。', くすり: '薬。', ちかい: '近い。', くつ: '靴。', ひと: 'ひと。', くさ: 'くさ。', ちから: 'ちから。', ン: 'んー。', ううん: 'ううん。' /* then tools/make-uun.py */, おなかすいた: 'お腹すいた。' };

// The same goes for any i or u squeezed between two quiet consonants, as in くさ or タクシー. The last list isn't in the
// pitch dictionary, so Google reads those by itself and check-audio.py compares the melody with ours.
const quiet = /[きくしちつひふぴぷ]ゅ?[かきくけこさしすせそたちつてとはひふへほぱぴぷぺぽっ]|す[かきくけこたてとぱぴぷぺぽ]/;
const unlisted = 'さる きつね いか くじら りんご みかん いちご ぶどう すいか そば うどん めがね おふろ おてら おこのみやき たこやき レモン ボタン ソファ アプリ スマホ ロシア カナダ ドイツ カラオケ ポップコーン ヨーロッパ アメリカ フランス イタリア スペイン ロンドン ニューヨーク'.split(' ');
for (const w of readingWords) if (quiet.test(toHiragana(w.kana)) || unlisted.includes(w.kana)) natural[w.kana] ??= (w.kanji || w.kana) + '。';

// Sentences where plain kana can be misread, like ふくろはいりますか as “hairimasu”. Google gets the kanji instead.
export const sent = {
  'おはしはいりますか。': 'お箸は要りますか。', 'ふくろはいりますか。': '袋は要りますか。', 'ふくろはいりません。': '袋は要りません。', 'レシートはいりますか。': 'レシートは要りますか。', 'レシートはいりません。': 'レシートは要りません。',
  'アニメはおもしろいです。': 'アニメは面白いです。', 'ねこのなまえはクロです。': '猫の名前はクロです。', 'ケーキはおいしいです。': 'ケーキは美味しいです。', 'きっぷはどこでかいますか。': '切符はどこで買いますか。', 'きょうはあめです。': '今日は雨です。', 'にくはたべません。': '肉は食べません。',
  'あしたはちょっと…': 'あしたは、ちょっと…', 'わたしはいかない。': '私は行かない。', 'にほんごはたのしい。': '日本語は楽しい。', 'せんせいはどこですか。': '先生はどこですか。',
  'ふゆはさむいです。': '冬は寒いです。', 'びょういんはどこですか。': '病院はどこですか。', 'えきはちかいです。': '駅は近いです。', 'きょうはいそがしい。': '今日は忙しい。',
  'にほんごはむずかしい。': '日本語は難しい。', 'きょうはいかない。': '今日は行かない。', 'ジュースはのまない。': 'ジュースは飲まない。', 'えいがはたのしかった。': '映画は楽しかった。',
  'クロはねこだよ。': 'クロは猫だよ。', 'えっ、とうきょう？きょうとは？': 'えっ、東京？京都は？', 'きのう、きょうといった？': '昨日、京都行った？', 'うん、いった！たのしかった！': 'うん、行った！楽しかった！',
  'ううん、いった。': 'ううん、行った。', 'えっ、もういった？': 'えっ、もう行った？', 'うみにいった。': '海に行った。', 'きのうとうきょうにいった。': '昨日東京に行った。',
  'あしたきょうといく？': 'あした京都行く？', 'あした、きょうとにいく！': 'あした、京都に行く！', 'あしたきょうとにいく。': 'あした京都に行く。', 'きのうねこのえいがをみた。': '昨日猫の映画を見た。',
  'きのう、えいがみた！': '昨日、映画見た！', 'えいがみた。': '映画見た。', 'みた。でも、またねこだった…': '見た。でも、また猫だった…', 'みて、みて！クロのしゃしん！': '見て、見て！クロの写真！',
  'きのうなにたべた？': '昨日、何食べた？', 'おかねがない…': 'お金がない…', 'クロもすきだよ、おにぎり。': 'クロも好きだよ、おにぎり。', 'かばんのなかにおかねがない。': 'かばんの中にお金がない。',
  'こんどいっしょにきょうとにいきたい。': '今度一緒に京都に行きたい。', 'すぐえきにきて。': 'すぐ駅に来て。', 'きょうさむいね。': '今日寒いね。', 'なんのえいが？': 'なんの映画？', 'ちょっときて。': 'ちょっと来て。',
  'いえでえいがをみる。': 'いえで映画を見る。', 'えいがもみた？': '映画も見た？', 'クロにあいたい。': 'クロに会いたい。', 'ともだちにあいたい。': '友達に会いたい。',
  'いいね！わたしもみたい！': 'いいね！私も見たい！', 'みちがわからない。': '道がわからない。',
  '600円': 'ろっぴゃくえん', '3000円': 'さんぜんえん',
};

// Every clip the app can ask for. The key is the text, or "zephyr|text" and "charon|text" for the other voices in scenes.
export function script(name = 'サム') {
  const lines = new Map();
  const add = (text, accent, voice = null, reading) => {
    if (!text || /[／]/.test(text)) return;
    const t = text.replaceAll('{me}', name), key = voice ? `${voice}|${t}` : t, old = lines.get(key);
    if (old && accent !== undefined && old.accent !== undefined && old.accent !== accent) throw new Error(`${t} is needed with two different pitches`);
    lines.set(key, { key, text: t, reading: reading ?? spoken[t] ?? t, accent: accent ?? old?.accent, voice });
  };
  for (const w of [...lessons.flatMap((l) => l.words), ...extras]) { add(w.kana, w.accent ?? undefined); add(w.ex); }
  for (const l of lessons) {
    add(l.note?.jp); l.scene.forEach((x) => add(x.jp, undefined, sceneVoice(l, x.who)));
    chatLines(l).forEach((x) => add(x.jp, undefined, sceneVoice(l, x.who)));
    l.build?.forEach((x) => add(x.jp));
    for (const p of l.ear ?? []) {
      if (Array.isArray(p[0])) p.forEach(([clip, kana, accent]) => add(clip, accent, null, kana));
      else [p[0], p[2]].forEach((x) => add(x, earPitch[x]));
    }
  }
  Object.values(sets).flat().forEach((k) => add(toKatakana(k), 1)); // sent with a reading, so ハ can't come out as “wa”
  for (const w of readingWords) add(w.kana, w.accent);
  for (const w of readable) for (const b of beats(w.kana)) if (!/^[っッー]$/.test(b)) add(toKatakana(b), 1); // for tapping one character
  for (const [, kana, accent] of [...numbers, ...bigNumbers]) add(kana, accent);
  for (const [n] of prices) add(n + '円');
  add('すみません、えきはどこですか。');
  return [...lines.values()];
}

async function synthesize({ text, reading, accent }, voice, tries = 5) {
  // Google only takes a pitch for words written in kanji, so a word is sent as a stand-in kanji with our reading attached.
  if (natural[text]) accent = undefined;
  const input = { text: accent === undefined ? natural[text] ?? sent[text] ?? text : STAND_IN };
  if (accent !== undefined) input.customPronunciations = { pronunciations: [{ phrase: STAND_IN, phoneticEncoding: 'PHONETIC_ENCODING_JAPANESE_YOMIGANA', pronunciation: yomigana(reading, accent) }] };
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': process.env.GOOGLE_TTS_KEY ?? 'added-by-the-environment' },
    body: JSON.stringify({ input, voice: { languageCode: 'ja-JP', name: `ja-JP-Chirp3-HD-${voice}` }, audioConfig: { audioEncoding: 'LINEAR16' } }),
  });
  const body = await res.json();
  if (res.status === 429 && tries) { await new Promise((r) => setTimeout(r, 15_000)); return synthesize({ text, reading, accent }, voice, tries - 1); } // too many this minute
  if (!res.ok) throw new Error(`Google said ${res.status} for “${text}”: ${body.error?.message}`);
  return Buffer.from(body.audioContent, 'base64');
}
// Cuts the silence at both ends, evens out the volume, and saves small files that every iPhone plays.
const ffmpeg = (input, ...args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', 'pipe:0', ...args], { input, maxBuffer: 1e8 });
const TRIM = 'silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse';
export function encode(sound, file) {
  const wav = ffmpeg(sound, '-af', `${TRIM},${TRIM},apad=pad_dur=0.12`, '-ac', '1', '-ar', '44100', '-f', 'wav', 'pipe:1').stdout;
  const mean = Number(ffmpeg(wav, '-af', 'volumedetect', '-f', 'null', '-').stderr.toString().match(/mean_volume: (-?[\d.]+)/)?.[1]);
  if (!(mean > -60)) throw new Error('That clip came back silent');
  const done = ffmpeg(wav, '-af', `volume=${-17 - mean}dB,alimiter=limit=0.8:level=0`, '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', '-y', file);
  if (done.status) throw new Error(done.stderr.toString().slice(-300));
}

async function main() {
  const all = script(), size = (list) => list.reduce((n, x) => n + x.text.length, 0);
  if (process.argv.includes('--count')) return console.log(`${all.length} clips, ${size(all)} characters`);
  if (arg('samples')) {
    const dir = arg('samples'), lines = ['ありがとう', 'コーヒー', 'すみません、えきはどこですか。'].map((t) => all.find((x) => x.text === t));
    mkdirSync(dir, { recursive: true });
    for (const voice of ['Kore', 'Zephyr', 'Charon', 'Puck']) for (const [i, l] of lines.entries()) encode(await synthesize(l, voice), `${dir}/${voice}-${i + 1}.m4a`);
    return console.log('Samples are in', dir);
  }
  const redo = arg('redo')?.split(',') ?? [];
  if (!redo.length && !process.argv.includes('--make')) throw new Error('Choose --count, --samples <folder>, --make or --redo <keys>');
  const path = new URL('../audio/', import.meta.url).pathname, manifest = JSON.parse(readFileSync(path + 'manifest.json'));
  const todo = all.filter((x) => (redo.length ? redo.includes(x.key) : !manifest[x.key] || !existsSync(path + manifest[x.key])));
  if (size(todo) > LIMIT) throw new Error(`${size(todo)} characters is over the ${LIMIT} limit`);
  const queue = todo.slice(), failed = [];
  try {
    await Promise.all(Array.from({ length: 5 }, async () => {
      for (let line; (line = queue.shift());) {
        let file; const old = manifest[line.key];
        for (let tries = 1; !file; tries++) { // very short sounds sometimes come back silent
          const wav = await synthesize(line, VOICES[line.voice ?? 'main']), name = createHash('sha256').update(wav).digest('hex').slice(0, 12) + '.m4a';
          try { encode(wav, path + name); file = name; } catch (e) { if (tries === 6) { failed.push(line.key); break; } }
        }
        if (!file) continue;
        manifest[line.key] = file;
        if (old && old !== file && !Object.values(manifest).includes(old)) rmSync(path + old, { force: true });
      }
    }));
  } finally {
    writeFileSync(path + 'manifest.json', JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + '\n');
  }
  if (failed.length) console.log('No sound for:', failed.join(' '));
  console.log(`${todo.length - failed.length} clips, ${size(todo)} characters. Now bump VERSION in sw.js.`);
}
if (process.argv[1] === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
