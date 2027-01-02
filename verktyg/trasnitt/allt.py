import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,os,time,subprocess; sys.path.insert(0,'.')
import scener as Q; from gor import rita; from PIL import Image
U=ARB+'/ut'; os.makedirs(U+'/bild',exist_ok=True); os.makedirs(U+'/spel',exist_ok=True); os.makedirs(ARB+'/film',exist_ok=True)
vad=sys.argv[1]
if vad=='still':
    for n in [x for x in Q.S if not x.startswith('g_')]+[x for x in Q.S if x.startswith('g_')]:
        f=f'{U}/{"spel" if n.startswith("g_") else "bild"}/{n}.webp'
        if os.path.exists(f) and '-om' not in sys.argv: continue
        t=time.time()
        try: rita(n,None and f,t=1.0 if n=='s44' else 0,prov=18); 
        except Exception as e: print('FEL',n,e,flush=True); continue
        im=rita.sist; I=Image.fromarray(im); I.save(f,quality=80 if not n.startswith('g_') else 82,method=6); print(n,round(time.time()-t),os.path.getsize(f)//1024,'kB',flush=True)
else:
    for n in sys.argv[2:]:
        N=24 if n=='s44' else 20 if n in('omslag','s03') else 12; t=time.time(); d=ARB+f'/film/{n}'; os.makedirs(d,exist_ok=True)
        for i in range(N):
            f=f'{d}/{i:03d}.png'
            if os.path.exists(f): continue
            rita(n,None,t=i/(N-1) if n=='s44' else i/N,skala=.8,prov=10,fro=1+i%3); Image.fromarray(rita.sist).save(f)
        print('film',n,round(time.time()-t),flush=True)
