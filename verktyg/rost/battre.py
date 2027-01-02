# Läser om de meningar som taligenkännaren hörde sämst, några gånger var, och behåller den tydligaste.
import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,json,os; sys.path.insert(0,ROT+'/verktyg/rost'); from tala import *
import tala
l=sys.argv[1]; grans=float(sys.argv[2]) if len(sys.argv)>2 else .2; K=json.load(open(ARB+f'/lyssnat_{l}.json')); LOG=ARB+f'/rost_{l}.json'; R=json.load(open(LOG)); t=tts(); i=L.index(l); n=0
def h16(y,sr):
    m=int(len(y)*16000/sr); return np.interp(np.arange(m)*sr/16000,np.arange(len(y)),y).astype(np.float32)
def basta(x):
    b=None
    for v,(steg,f) in enumerate(((16,1.0),(20,.95),(16,1.04),(24,.92),(16,.97))):
        y,sr=lasa(t,tal(x,l),SID,l,steg=steg,fart=FART[l]*f); y=trimma(y,sr); w=wer(tal(x,l),hor(np.concatenate([np.zeros(3200,np.float32),h16(y,sr),np.zeros(6400,np.float32)]),16000,l))
        if b is None or w<b[0]-1e-6: b=(w,y,sr)
        if w<=.02: break
    return b
for k,(w,*_) in sorted(K.items(),key=lambda q:-q[1][0]):
    if w<grans: break
    f=f'{UT}/{l}/{k.replace(":","_").replace(".","_")}.mp3'; s=T[k][i]; h=s+(T[KAP[k]][i] if k in KAP else ''); d=([(T[KAP[k]][i]+'.',.75)] if k in KAP else [])+[(x,.40) for x in stycken(s)]; ljud=[]; tider=[]; nu=.08; ws=[]
    for x,p in d: b=basta(x); ws.append(round(b[0],2)); y,sr=b[1],b[2]; tider.append([round(nu,2),x]); nu+=len(y)/sr+p; ljud+=[y,np.zeros(int(p*sr),np.float32)]
    x=np.concatenate([np.zeros(int(.08*sr),np.float32)]+ljud[:-1]+[np.zeros(int(.15*sr),np.float32)]); r=np.sqrt(np.mean(x[np.abs(x)>.01]**2)); x=np.tanh(x*(.115/r))*.97
    spara(x,sr,f); R=json.load(open(LOG)); R[l+k]={'t':h,'s':round(len(x)/sr,2),'d':tider}; json.dump(R,open(LOG,'w'),ensure_ascii=False); n+=1; print(l,k,w,'->',ws,flush=True)
print('klart',l,n)
