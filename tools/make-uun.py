# ううん (“no”) has to dip and come back up, or it sounds like うん (“yeah”). Google's voice only rises and falls,
# so this bends the melody of a plain ううん and joins it to the rest of the line.
# Needs praat-parselmouth, numpy and ffmpeg.
# Usage: python3 tools/make-uun.py <ううん clip> <high Hz> <low Hz> <end Hz> <out.wav> [<rest of the line>]
import sys, subprocess, wave
import numpy as np, parselmouth
from parselmouth.praat import call
RATE = 44100
def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def trim(x, floor=.03):
    on = np.where(np.abs(x) > np.abs(x).max() * floor)[0]
    return x[on[0]:on[-1]]
src, high, low, end, out, *rest = sys.argv[1:]
x = trim(load(src)); s = parselmouth.Sound(x, RATE); T = s.duration
m = call(s, 'To Manipulation', .01, 60, 600); tier = call(m, 'Extract pitch tier'); call(tier, 'Remove points between', 0, T)
for at, hz in [(0, high), (.15, high), (.5, low), (.6, low), (.92, end), (1, end)]: call(tier, 'Add point', T * at, float(hz))
call([tier, m], 'Replace pitch tier'); y = call(m, 'Get resynthesis (overlap-add)').values[0]
# Keep the end as loud as the start, then fade.
n = int(.04 * RATE); env = np.sqrt(np.convolve(y ** 2, np.ones(n) / n, 'same')); y = y * np.clip(np.median(env) / np.maximum(env, 1e-4), .6, 2.5)
f = int(.03 * RATE); y[:f] *= np.linspace(0, 1, f); y[-2 * f:] *= np.linspace(1, 0, 2 * f)
if rest:
    z = trim(load(rest[0]), .01); y = np.concatenate([y * (np.sqrt((z ** 2).mean()) / np.sqrt((y ** 2).mean())), np.zeros(int(.13 * RATE)), z])
y = np.concatenate([np.zeros(int(.05 * RATE)), y / np.abs(y).max() * .8, np.zeros(int(.05 * RATE))])
with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((y * 32767).astype('<i2').tobytes())
