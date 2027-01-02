import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sherpa_onnx as so, numpy as np, re, glob
D=MODELLER+'/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
W=MODELLER+'/sherpa-onnx-whisper-small/'
def tts():
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=2)))
def lasa(t,text,sid,lang,steg=16,fart=1.0,tyst=None):
    g=so.GenerationConfig(); g.sid=sid; g.num_steps=steg; g.speed=fart; g.extra['lang']=lang
    if tyst is not None: g.silence_scale=tyst
    a=t.generate(text,g); return np.array(a.samples,dtype=np.float32),a.sample_rate
_r={}
def hor(x,sr,lang):
    if lang not in _r: _r[lang]=so.OfflineRecognizer.from_whisper(encoder=W+'small-encoder.int8.onnx',decoder=W+'small-decoder.int8.onnx',tokens=W+'small-tokens.txt',language=lang,num_threads=2)
    r=_r[lang]; ut=[]
    for i in range(0,len(x),sr*27):
        s=r.create_stream(); s.accept_waveform(sr,x[i:i+sr*27]); r.decode_stream(s); ut.append(s.result.text)
    return ' '.join(ut)
def norm(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',s.lower())).strip()
