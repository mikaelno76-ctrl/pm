# Låter en taligenkännare höra efter: stämmer det som sägs med texten?
import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,json,subprocess,os,numpy as np; sys.path.insert(0,ROT+'/verktyg/rost'); from tala import *
l=sys.argv[1]; UT2=ARB+f'/lyssnat_{l}.json'; K=json.load(open(UT2)) if os.path.exists(UT2) else {}
T0=os.path.getmtime(UT2) if os.path.exists(UT2) else 0
for k in T:
    f=f'{UT}/{l}/{k.replace(":","_").replace(".","_")}.mp3'
    if not os.path.exists(f) or (k in K and os.path.getmtime(f)<(K[k][2] if len(K[k])>2 else T0)): continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ar','16000','-ac','1','-'],capture_output=True).stdout,np.float32); h=hor(x,16000,l); i=L.index(l); s=(T[KAP[k]][i]+'. ' if k in KAP else '')+T[k][i]
    K[k]=[round(wer(s,h),2),h,__import__('time').time()]; json.dump(K,open(UT2,'w'),ensure_ascii=False)
V=sorted(K.items(),key=lambda q:-q[1][0]); print(l,len(K),'medel',round(sum(v[1][0] for v in V)/len(V),3))
