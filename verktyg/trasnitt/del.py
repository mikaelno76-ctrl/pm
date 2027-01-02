import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,os; sys.path.insert(0,'.'); import scener as Q; from gor import rita; from PIL import Image
U=ARB+'/ut'
for n in sys.argv[1:]: rita(n,None,t=0,prov=18); Image.fromarray(rita.sist).save(f'{U}/{"spel" if n.startswith("g_") else "bild"}/{n}.webp',quality=82 if n.startswith('g_') else 80,method=6); print('klar',n,flush=True)
