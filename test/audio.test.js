import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { lessons, sceneVoice } from '../js/lessons.js';
import { script, yomigana } from '../tools/make-audio.mjs';
test('pitch is written the way Google expects', () => {
  assert.equal(yomigana('はし', 0), '^はし'); assert.equal(yomigana('はし', 1), '^は!し'); assert.equal(yomigana('はし', 2), '^はし!');
  assert.equal(yomigana('きょう', 1), '^きょ!う');
});
test('every line gets one clip, with the name filled in', () => {
  const all = script();
  assert.equal(new Set(all.map((x) => x.key)).size, all.length);
  assert.ok(all.every((x) => x.text && !/[{}／]/.test(x.text)));
});
test('every line has a clip in the app', () => {
  const clips = JSON.parse(readFileSync(new URL('../audio/manifest.json', import.meta.url)));
  assert.deepEqual(script().filter((x) => !clips[x.key]).map((x) => x.key), []);
  assert.ok(Object.values(clips).every((f) => existsSync(new URL('../audio/' + f, import.meta.url))));
});
test('you always have the main voice, and nobody you talk to shares it', () => {
  for (const l of lessons) for (const who of new Set(l.scene.map((x) => x.who))) assert.equal(sceneVoice(l, who) === null, who === 'You', `${l.title}: ${who}`);
  for (const l of lessons) if (l.scene.some((x) => x.who === 'Mika')) assert.notEqual(sceneVoice(l, 'Mika'), sceneVoice(l, 'Ken'));
});
test('は is sent so it can’t come out as “ha” where it should be “wa”', async () => {
  const { sent, spoken } = await import('../tools/make-audio.mjs');
  for (const l of script()) {
    if (l.accent !== undefined && /^こん(にち|ばん)は$/.test(l.text)) assert.equal(l.reading, spoken[l.text]);
    if (l.accent === undefined && /.はいり/.test(l.text)) assert.ok(/は要り/.test(sent[l.text] ?? ''), `${l.text} could be read as “hairi”`);
  }
});
test('ます words are sent as normal text, so they end in “mas”', async () => {
  const { natural } = await import('../tools/make-audio.mjs');
  for (const l of script()) if (l.accent !== undefined && l.text.endsWith('ます')) assert.ok(natural[l.text], `${l.text} would say its last u in full`);
});
