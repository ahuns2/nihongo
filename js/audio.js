// Playback and recording. Uses prepared clips when they exist, and the phone's own voice until then.
let clips = null, current = null, stopCurrent = () => {};
const loadClips = () => (clips ??= fetch('audio/manifest.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
export const hasClips = async () => Object.keys(await loadClips()).length > 0;
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* older iOS */ } };

let voices = [];
const readVoices = () => { voices = globalThis.speechSynthesis?.getVoices() ?? []; };
if (globalThis.speechSynthesis) { readVoices(); speechSynthesis.addEventListener?.('voiceschanged', readVoices); }
export const japaneseVoice = () => {
  readVoices();
  const ja = voices.filter((v) => v.lang.replace('_', '-').startsWith('ja'));
  return ja.find((v) => /otoya|hattori/i.test(v.name)) ?? ja.find((v) => /premium|enhanced/i.test(v.name + v.voiceURI)) ?? ja.find((v) => /kyoko|o-ren/i.test(v.name)) ?? ja[0] ?? null;
};

// 'normal' and 'relaxed' are the everyday speeds. 'slow' is the snail button.
const rates = { normal: { voice: 0.9, clip: 1 }, relaxed: { voice: 0.68, clip: 0.84 }, slow: { voice: 0.5, clip: 0.68 } };
let everyday = 'normal';
export const setRelaxed = (on) => { everyday = on ? 'relaxed' : 'normal'; };

export function stop() { stopCurrent(); stopCurrent = () => {}; globalThis.speechSynthesis?.cancel(); }

function playUrl(url, rate = 1) {
  return new Promise((done) => {
    current ??= new Audio();
    const finish = (ok) => { current.onended = current.onerror = null; done(ok); };
    current.src = url; current.playbackRate = rate; current.preservesPitch = true;
    current.onended = () => finish(true); current.onerror = () => finish(false);
    stopCurrent = () => { current.pause(); finish('interrupted'); };
    current.play().catch(() => finish(false));
  });
}
function speak(text, rate) {
  return new Promise((done) => {
    const voice = japaneseVoice();
    if (!voice) return done(false);
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = 'ja-JP'; u.rate = rate;
    // iOS sometimes drops the end event, so never wait forever.
    const timer = setTimeout(() => finish(true), 2500 + text.length * 450 / rate);
    const finish = (ok) => { clearTimeout(timer); done(ok); };
    u.onend = () => finish(true); u.onerror = () => finish(false);
    stopCurrent = () => finish('interrupted');
    speechSynthesis.speak(u);
  });
}
// Resolves true once played, false if there was nothing to play it with.
export async function say(text, { slow = false, voice = null } = {}) {
  stop(); session('playback');
  const rate = rates[slow ? 'slow' : everyday];
  const find = async () => { const all = await loadClips(); return all[voice + '|' + text] ?? all[text]; };
  const file = await find();
  if (file && await playUrl('audio/' + file, rate.clip)) return true;
  // An update can replace the clips while the app is open. Get the new list and try once more.
  clips = null;
  const newer = await find();
  if (newer && newer !== file && await playUrl('audio/' + newer, rate.clip)) return true;
  return speak(text, rate.voice);
}

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
export async function record() {
  stop(); session('play-and-record');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  const type = ['audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const ended = new Promise((done) => { recorder.onstop = done; });
  recorder.start();
  const limit = setTimeout(() => recorder.state === 'recording' && recorder.stop(), 15000);
  const result = ended.then(() => {
    clearTimeout(limit);
    stream.getTracks().forEach((t) => t.stop()); // turns the mic light off and restores speaker volume
    session('playback');
    const blob = new Blob(chunks, { type: recorder.mimeType });
    return { url: URL.createObjectURL(blob), size: blob.size, type: recorder.mimeType };
  });
  return { stop: () => recorder.state === 'recording' && recorder.stop(), result };
}
export async function playBack(take) { stop(); session('playback'); return playUrl(take.url); }
