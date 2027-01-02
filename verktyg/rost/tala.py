import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys,os,re,json,time,subprocess,numpy as np
sys.path.insert(0,ROT+'/verktyg/manus'); sys.path.insert(0,ROT+'/verktyg/rost')
import text3; from rost_bas import *
T=text3.T; L=['sv','en','fr','es','it']; UT=ARB+'/ut/rost'; SID=4; FART={'sv':.88,'en':.89,'fr':.92,'es':.89,'it':.90}
# tal och namn som de ska läsas
SIFF={'sv':[('1861–1870','artonhundrasextioett till artonhundrasjuttio'),('22 september 1866','tjugoandra september artonhundrasextiosex'),('12 augusti 1869','tolfte augusti artonhundrasextionio'),('16 augusti 1869','sextonde augusti artonhundrasextionio'),('1 mars 1870','första mars artonhundrasjuttio'),('Den 24 maj','Den tjugofjärde maj'),('Den 5 augusti','Den femte augusti'),('den 19 februari','den nittonde februari'),('november 1864','november artonhundrasextiofyra'),('april 1865','april artonhundrasextiofem'),('juni 1865','juni artonhundrasextiofem'),('april 1866','april artonhundrasextiosex'),('februari 1868','februari artonhundrasextioåtta'),('december 1868','december artonhundrasextioåtta'),('1867','Artonhundrasextiosju'),('slutet av 1870','slutet av artonhundrasjuttio')],
'en':[('1861–1870','eighteen sixty-one to eighteen seventy'),('22nd of September 1866','twenty-second of September eighteen sixty-six'),('12th of August 1869','twelfth of August eighteen sixty-nine'),('16th of August 1869','sixteenth of August eighteen sixty-nine'),('1st of March 1870','first of March eighteen seventy'),('24th','twenty-fourth'),('5th','fifth'),('19th','nineteenth'),('1864','eighteen sixty-four'),('1865','eighteen sixty-five'),('1866','eighteen sixty-six'),('1867','eighteen sixty-seven'),('1868','eighteen sixty-eight'),('1870','eighteen seventy')],
'fr':[('1861–1870','mille huit cent soixante et un à mille huit cent soixante-dix'),('1er mars','premier mars'),('1864','mille huit cent soixante-quatre'),('1865','mille huit cent soixante-cinq'),('1866','mille huit cent soixante-six'),('1867','mille huit cent soixante-sept'),('1868','mille huit cent soixante-huit'),('1869','mille huit cent soixante-neuf'),('1870','mille huit cent soixante-dix'),('Le 24 mai','Le vingt-quatre mai'),('22 septembre','vingt-deux septembre'),('du 18 au 19 février','du dix-huit au dix-neuf février'),('5 août','cinq août'),('12 août','douze août'),('16 août','seize août')],
'es':[('1861–1870','mil ochocientos sesenta y uno a mil ochocientos setenta'),('1864','mil ochocientos sesenta y cuatro'),('1865','mil ochocientos sesenta y cinco'),('1866','mil ochocientos sesenta y seis'),('1867','mil ochocientos sesenta y siete'),('1868','mil ochocientos sesenta y ocho'),('1869','mil ochocientos sesenta y nueve'),('1870','mil ochocientos setenta'),('El 24','El veinticuatro'),('22 de','veintidós de'),('19 de','diecinueve de'),('12 de','doce de'),('16 de','dieciséis de'),('El 5 de','El cinco de'),('El 1 de','El primero de')],
'it':[('1861–1870','milleottocentosessantuno, milleottocentosettanta'),('1864','milleottocentosessantaquattro'),('1865','milleottocentosessantacinque'),('1866','milleottocentosessantasei'),('1867','milleottocentosessantasette'),('1868','milleottocentosessantotto'),('1869','milleottocentosessantanove'),('1870','milleottocentosettanta'),('1º marzo','primo marzo'),('24 maggio','ventiquattro maggio'),('22 settembre','ventidue settembre'),('19 febbraio','diciannove febbraio'),('5 agosto','cinque agosto'),('12 agosto','dodici agosto'),('16 agosto','sedici agosto')]}
NAMN={'sv':[('Ña Dolores','Nja Dolores'),('Acosta Ñu','Akosta Njo'),('Luque','Loke'),('Cirilos','Sirilos'),('Cirilo','Sirilo'),('chipan','tjipan'),('chipa','tjipa'),('Chipa','Tjipa'),('Cabrera','Kabrera'),('Cabichuí','Kabitjoí'),('Curupayty','Kurupajtí'),('Yberá','Iberá'),('payaguá','pajaguá'),('Cerro Corá','Serro Korá'),('Cerro León','Serro León'),('Piribebuy','Piribeboj'),('Tuyutí','Tojotí'),('Humaitá','Omajtá'),('Conceição','Konsejsaong'),('Cándido','Kándido'),('guaraní','guaraní')],
'en':[('Ña Dolores','Nia Dolores'),('Acosta Ñu','Acosta Nyoo'),('Luque','Lookeh'),('Cirilo','Sirilo'),('chipa','cheepa'),('Chipa','Cheepa'),('Cabichuí','Cabichwee'),('Curupayty','Curupaytee'),('Yberá','Ibera'),('Payaguá','Payagwa'),('Cerro Corá','Serro Cora'),('Cerro León','Serro Leon'),('Piribebuy','Piribebwee'),('Tuyutí','Tuyutee'),('Humaitá','Umaita'),('Conceição','Conseisao'),('Julián','Hoolian'),('Ramón','Ramon')],
'fr':[('Ña Dolores','Gna Dolorès'),('Acosta Ñu','Acosta Gnou'),('Luque','Louqué'),('chipa','tchipa'),('Cabichuí','Cabitchoui'),('Curupayty','Couroupaïti'),('Yberá','Ibéra'),('Payaguás','Payagouas'),('Cerro Corá','Cerro Cora'),('Piribebuy','Piribébouï'),('Tuyutí','Touyouti'),('Humaitá','Oumaïta'),('Conceição','Concéissao'),('Julián','Joulian'),('Ramón','Ramone')],
'es':[('Yberá','Iberá'),('Humaitá','Umaitá'),('Curupayty','Curupaití'),('Conceição','Conseisao')],
'it':[('Ña Dolores','Gna Dolores'),('Acosta Ñu','Acosta Gnu'),('Luque','Luche'),('Cirilo','Sirilo'),('chipa','cipa'),('Cabichuí','Cabiciuì'),('Curupayty','Curupaitì'),('Yberá','Iberà'),('payaguá','paiaguà'),('Cerro Corá','Serro Corà'),('Cerro León','Serro Leòn'),('Piribebuy','Piribebùi'),('Tuyutí','Tuiutì'),('Humaitá','Umaità'),('Conceição','Conseisao'),('Julián','Giuliàn')]}
def tal(s,l):
    for a,b in SIFF[l]+NAMN[l]: s=s.replace(a,b)
    for c in '”“«»': s=s.replace(c,'')
    s=s.replace('Omajtá låg','Omajtá, låg') if 0 else s
    return s.replace('’',"'").replace(' ?','?').replace(' !','!').replace(' ;',';').replace(' :',':').strip()
def stycken(s):
    d=[x.strip() for x in re.findall(r'[^.!?]+[.!?]+|[^.!?]+$',s) if x.strip()]; ut=[]
    for x in d:
        if ut and (len(ut[-1])<22 or len(x)<14) and len(ut[-1])+len(x)<90: ut[-1]+=' '+x
        else: ut.append(x)
    return ut
KAP={'s01':'k0','s03':'k1','s07':'k2','s10':'k3','s12':'k4','s15':'k5','s19':'k6','s23':'k7','s26':'k8','s29':'k9','torg.in':'k10'}
def trimma(x,sr):
    i=np.where(np.abs(x)>.012)[0]
    if len(i)==0: return x
    a=max(0,i[0]-int(.03*sr)); b=min(len(x),i[-1]+int(.09*sr)); y=x[a:b].copy(); n=int(.012*sr); y[:n]*=np.linspace(0,1,n); m=int(.05*sr); y[-m:]*=np.linspace(1,0,m); return y
def wer(a,b):
    a,b=norm(a).split(),norm(b).split(); D=np.arange(len(b)+1)
    for i,x in enumerate(a,1):
        p=D.copy(); D[0]=i
        for j,y in enumerate(b,1): D[j]=min(p[j]+1,D[j-1]+1,p[j-1]+(x!=y))
    return D[-1]/max(1,len(a))
def gor(t,k,l):
    i=L.index(l); s=T[k][i]; delar=[]
    if k in KAP: delar.append((T[KAP[k]][i]+'.',.75))
    delar+=[(x,.40) for x in stycken(s)]
    ljud=[]; sr=44100; tider=[]; nu=.08
    for x,p in delar:
        y,sr=lasa(t,tal(x,l),SID,l,steg=14,fart=FART[l]); y=trimma(y,sr); tider.append([round(nu,2),x]); nu+=len(y)/sr+p; ljud+=[y,np.zeros(int(p*sr),np.float32)]
    x=np.concatenate([np.zeros(int(.08*sr),np.float32)]+ljud[:-1]+[np.zeros(int(.15*sr),np.float32)]); r=np.sqrt(np.mean(x[np.abs(x)>.01]**2)); x=np.tanh(x*(.115/r)*1.0)*.97
    gor.tider=tider; return x,sr
def spara(x,sr,f):
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','highpass=f=70,aresample=32000','-ac','1','-b:a','40k',f],input=x.astype(np.float32).tobytes()); assert p.returncode==0
if __name__=='__main__':
    t=tts()
    for l in sys.argv[1].split(','):
        LOG=ARB+f'/rost_{l}.json'; G=ARB+'/rost.json'; R=json.load(open(LOG)) if os.path.exists(LOG) else {k:v for k,v in json.load(open(G)).items() if k.startswith(l)}
        os.makedirs(f'{UT}/{l}',exist_ok=True); keys=sys.argv[2].split(',') if len(sys.argv)>2 else [k for k in T if not re.fullmatch(r'k\d+|v\d|undertitel',k)]
        for k in keys:
            f=f'{UT}/{l}/{k.replace(":","_").replace(".","_")}.mp3'; h=T[k][L.index(l)]+(T[KAP[k]][L.index(l)] if k in KAP else '')
            if os.path.exists(f) and R.get(l+k,{}).get('t')==h: continue
            t0=time.time(); x,sr=gor(t,k,l); spara(x,sr,f); R[l+k]={'t':h,'s':round(len(x)/sr,2),'d':gor.tider}; json.dump(R,open(LOG,'w'),ensure_ascii=False); print(l,k,round(len(x)/sr,1),'s ljud',round(time.time()-t0,1),'s',os.path.getsize(f)//1000,'kB',flush=True)
