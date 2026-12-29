import test from 'node:test';
import assert from 'node:assert/strict';
import { script, yomigana } from '../tools/make-audio.mjs';
test('pitch is written the way Google expects', () => {
  assert.equal(yomigana('はし', 0), '^はし'); assert.equal(yomigana('はし', 1), '^は!し'); assert.equal(yomigana('はし', 2), '^はし!');
  assert.equal(yomigana('きょう', 1), '^きょ!う');
});
test('every line gets one clip, with the name filled in', () => {
  const all = script();
  assert.equal(new Set(all.map((x) => x.text)).size, all.length);
  assert.ok(all.every((x) => x.text && !/[{}／]/.test(x.text)));
});
