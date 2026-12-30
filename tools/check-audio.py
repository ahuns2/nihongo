# Checks the clips in audio/: recognises what each one says and measures whether single words drop in pitch where they should.
# Needs: pip install sherpa-onnx praat-parselmouth numpy, ffmpeg, and the SenseVoice model folder from
# https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models (sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17)
# Usage: python3 tools/check-audio.py <model folder>
import sys,json,subprocess,re,unicodedata
import numpy as np,parselmouth,sherpa_onnx
from concurrent.futures import ThreadPoolExecutor
R=__import__('os').path.abspath(__import__('os').path.dirname(__file__)+'/..')+'/';D=sys.argv[1]
lines=json.loads(subprocess.run(['node','-e',"import('%stools/make-audio.mjs').then(m=>console.log(JSON.stringify(m.script())))"%R],capture_output=True,text=True).stdout)
man=json.load(open(R+'audio/manifest.json'))
rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=D+'/model.int8.onnx',tokens=D+'/tokens.txt',language='ja',use_itn=False,num_threads=2)
def load(l):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',R+'audio/'+man[l['key']],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32)
with ThreadPoolExecutor(4) as ex: wavs=list(ex.map(load,lines))
beat=lambda k:re.findall('.[ゃゅょャュョァィゥェォ]?',k)
# Beats with no voice (small っ, a whispered く) can't be measured, so drops are taken between the beats around them.
def pitch_ok(c,A,flat):
    v=[(k,x) for k,x in enumerate(c) if not np.isnan(x)]
    drops=[(x-y,i+1,j+1) for (i,x),(j,y) in zip(v,v[1:])] # size, last beat before, first beat after
    if flat: return not drops or max(drops)[0]<=3.5
    if not drops: return False
    size,i,j=max(drops);return size>1.5 and i<=A+1 and j>A
out=[]
for l,x in zip(lines,wavs):
    st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(6400,np.float32),x,np.zeros(6400,np.float32)]));rec.decode_stream(st);heard=st.result.text
    s=parselmouth.Sound(x.astype(float),16000);n=len(beat(l['reading']));info='';bad=''
    if l.get('accent') is not None and n>1:
        p=s.to_pitch_ac(time_step=.005,pitch_floor=65,pitch_ceiling=500 if l['key'].startswith('zephyr') else 280);f=p.selected_array['frequency'];t=p.xs();i=s.to_intensity(time_step=.005)
        lv=np.array([i.get_value(q) for q in t]);on=np.where(lv>np.nanmax(lv)-28)[0];a,b=t[on[0]],t[on[-1]];c=[]
        for k in range(n):
            m=(t>=a+(b-a)*(k+.25)/n)&(t<a+(b-a)*(k+1)/n)&(f>0);c.append(12*np.log2(np.median(f[m])/200) if m.any() else np.nan)
        c=np.array(c);A=l.get('accent');info=' '.join('%.1f'%v for v in c)
        ok=pitch_ok(c,A,A in(0,n) or l['text'].endswith('ます'))
        bad='' if ok else 'PITCH'
    out.append((l['key']+('' if l['reading']==l['text'].replace('。','。') else '('+l['reading']+')'),l.get('accent'),round(len(x)/16000,2),heard,info,bad))
kana=[o for o in out if len(beat(o[0]))==1]
print('KANA',' '.join(f'{o[0]}={o[3]}({o[2]})' for o in kana))
for o in out:
    if o not in kana: print(*o,sep=' ; ')
print('pitch flags:',','.join(o[0] for o in out if o[5]))
