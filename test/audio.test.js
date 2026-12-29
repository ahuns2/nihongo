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
test('two different voices speak in every scene', () => {
  for (const l of lessons) for (const other of new Set(l.scene.map((x) => x.who).filter((w) => w !== 'You' && w !== 'Ken' || !l.scene.some((x) => x.who === 'Mika'))))
    if (other !== 'You') assert.notEqual(sceneVoice(l, other), sceneVoice(l, 'You'), l.title);
});
