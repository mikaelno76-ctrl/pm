# Gör text_<språk>.js av manuset och röstens tider.
import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,re,json; sys.path.insert(0,ROT+'/verktyg/manus'); sys.path.insert(0,ROT+'/verktyg/rost'); import text3
T,U=text3.T,text3.U; L=['sv','en','fr','es','it']; R=json.load(open(ROT+'/verktyg/manus/tider.json')); [R.update(json.load(open(f))) for f in sorted(__import__('glob').glob(ARB+'/rost_*.json'))]; UT=ROT+'/js/bok/'
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
for i,l in enumerate(L):
    r={}
    for k in T:
        q=R.get(l+k)
        if q and q.get('d') and q['t'].startswith(T[k][i]):
            d=[list(x) for x in q['d']]; kap=int(q['t']!=T[k][i]); t=T[k][i]; n=0; ut=[]
            for a,x in d[kap:]:      # var i texten meningen börjar och slutar; slutcitatet hör till meningen före
                st=None; m=n
                for c in x:
                    if not c.isalnum(): continue
                    while t[m]!=c: m+=1
                    if st is None: st=m
                    m+=1
                while st>n and t[st-1] not in ' ': st-=1
                if t[max(0,st-2):st]=='« ': st-=2
                while m<len(t) and (t[m]!=' ' or t[m+1:m+2] in ('»','!','?',':',';')): m+=1
                en=m
                ut.append([a,st,en]); n=en
            r[k]=[q['s'],ut]
    rader=',\n'.join(f'  {json.dumps(k)}: {js(a[i])}' for k,a in T.items()); u=',\n'.join(f'  {k}: {js(a[i])}' for k,a in U.items()); rr=',\n'.join(f'  {json.dumps(k)}: {js(v)}' for k,v in r.items())
    open(UT+f'text_{l}.js','w',encoding='utf8').write(f'// Bokens text. Ändra inte här utan i manuset (test/bok kollar att alla fem språken har samma rader).\n// R = röstens tider: [sekunder, [[start i sekunder, första tecknet, sista tecknet], …]] per mening\nBOK.T = {{\n{rader}\n}};\nBOK.U = {{\n{u}\n}};\nBOK.R = {{\n{rr}\n}};\n')
    print(l,len(T),len(r))
