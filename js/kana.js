// Kana tables, sounds, lookalikes and beat (mora) helpers.
const rows = [
  ['', 'あいうえお'], ['k', 'かきくけこ'], ['s', 'さしすせそ'], ['t', 'たちつてと'], ['n', 'なにぬねの'],
  ['h', 'はひふへほ'], ['m', 'まみむめも'], ['y', 'や ゆ よ'], ['r', 'らりるれろ'], ['w', 'わ   を'],
  ['g', 'がぎぐげご'], ['z', 'ざじずぜぞ'], ['d', 'だぢづでど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ'],
];
const irregular = { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', じ: 'ji', ぢ: 'ji', づ: 'zu', を: 'o', ん: 'n' };
export const toKatakana = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
export const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));

const sounds = { ん: 'n' };
for (const [c, row] of rows) [...row].forEach((k, i) => { if (k !== ' ') sounds[k] = irregular[k] ?? c + 'aiueo'[i]; });
const small = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
const glides = { き: 'ky', し: 'sh', ち: 'ch', に: 'ny', ひ: 'hy', み: 'my', り: 'ry', ぎ: 'gy', じ: 'j', び: 'by', ぴ: 'py' };
for (const [k, r] of Object.entries(glides)) for (const [s, v] of Object.entries(small)) sounds[k + s] = r + v;
const borrowed = { ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', てぃ: 'ti', でぃ: 'di', ちぇ: 'che', じぇ: 'je', しぇ: 'she', うぃ: 'wi' };
Object.assign(sounds, borrowed);
export const romaji = (k) => sounds[toHiragana(k)] ?? '';

const flat = (list) => list.flatMap(([, r]) => [...r.replaceAll(' ', '')]);
const basic = [...flat(rows.slice(0, 10)), 'ん'];
// ぢ and づ sound the same as じ and ず, so a listening check can't tell them apart.
const voiced = flat(rows.slice(10)).filter((k) => !'ぢづ'.includes(k));
const combos = ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ', 'じゃ', 'じゅ', 'じょ', 'にゃ', 'ひゃ', 'みゃ', 'りゃ', 'りゅ', 'りょ', 'ぎゃ', 'びゃ'];
export const sets = {
  hiragana: basic, katakana: basic.map(toKatakana),
  hiraganaVoiced: voiced, katakanaVoiced: voiced.map(toKatakana), combos,
};

const lookalikes = ['ぬめねれわ', 'さきちら', 'はほまけ', 'るろそ', 'いりこ', 'おあむ', 'たなに', 'くへし', 'つうら', 'ゆやか', 'てとそ', 'シツソンノ', 'クタケワ', 'ウワフラヲ', 'コユヨロ', 'マアムヌ', 'チテナ', 'スヌフ', 'ルレハ', 'セヤサ', 'ホオネ', 'ミニシ', 'キサモ', 'メナノ', 'リソイ', 'ヒセト', 'エコニ', 'カヤガ'];
const hints = {
  ぬめ: 'ぬ ends in a small loop. め doesn’t.',
  ねれ: 'ね ends in a loop. れ flicks outward.',
  れわ: 'れ flicks outward. わ curves back in.',
  ねわ: 'ね ends in a loop. わ just curves back in.',
  さき: 'き has two crossbars. さ has one.',
  さち: 'ち curves like a 5. さ curves the other way.',
  るろ: 'る ends in a small loop. ろ doesn’t.',
  はほ: 'ほ has a second bar on top. は doesn’t.',
  シツ: 'シ’s short strokes are stacked. ツ’s sit side by side.',
  ソン: 'ソ’s long stroke comes down. ン’s sweeps up.',
  シン: 'シ has two short strokes. ン has one.',
  ツソ: 'ツ has two short strokes. ソ has one.',
  クタ: 'タ has an extra stroke inside. ク doesn’t.',
  ウワ: 'ウ has a tick on top. ワ doesn’t.',
  コユ: 'ユ’s bottom line sticks out. コ’s stops at the corner.',
};
export const hint = (a, b) => hints[a + b] ?? hints[b + a] ?? '';

export function choices(target, pool, random = Math.random) {
  const same = (k) => romaji(k) === romaji(target);
  const shuffle = (a) => a.map((v) => [random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const near = lookalikes.filter((g) => g.includes(target)).flatMap((g) => [...g]);
  const picks = [];
  for (const k of [...shuffle(near), ...shuffle(pool)]) {
    if (picks.length === 3) break;
    if (pool.includes(k) && !same(k) && !picks.includes(k)) picks.push(k);
  }
  return shuffle([target, ...picks]);
}

export const beats = (kana) => kana.match(/.[ゃゅょャュョァィゥェォぁぃぅぇぉ]?/gu) ?? [];
// How each beat of a word is said, with a tip for the ones that aren't said the way they look.
export function soundOut(kana) {
  let before = '', vowel = '';
  return beats(kana).map((beat) => {
    let sound = romaji(beat), tip = '';
    if ('っッ'.includes(beat)) [sound, tip] = ['pause', `Small ${beat} is a short pause before the next sound.`];
    else if (beat === 'ー') [sound, tip] = [vowel, `ー holds the “${vowel}” for one more beat.`];
    else if ('うウ'.includes(beat) && vowel === 'o') [sound, tip] = ['o', `After ${before}, う just holds the “o” for one more beat.`];
    else if ('いイ'.includes(beat) && vowel === 'e') [sound, tip] = ['e', `After ${before}, い just holds the “e” for one more beat.`];
    else if ('んン'.includes(beat)) tip = `${beat} is “n,” and it gets a beat of its own.`;
    if (!'っッ'.includes(beat)) { before = beat; vowel = sound.at(-1); }
    return { beat, sound, tip, silent: 'っッー'.includes(beat) || tip.startsWith('After') };
  });
}
// Tokyo pitch: accent 0 never drops, accent n drops after beat n.
export const pitch = (kana, accent) => beats(kana).map((b, i) => [b, accent === 1 ? i === 0 : i > 0 && (accent === 0 || i < accent)]);
