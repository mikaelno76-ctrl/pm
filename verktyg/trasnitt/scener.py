import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
"""Bokens bilder, en funktion per sida. t går 0..1 i de bilder som rör sig."""
import sys,math,numpy as np; sys.path.insert(0,'.')
from prylar import *; from figur import *
pi2=2*math.pi
S={}; VAL={}     # VAL = inställningar till snittet
def scen(namn,w=900,h=960,**val):
    def d(f): S[namn]=(f,w,h); VAL[namn]=val; return f
    return d
def gang(ph,steg=.30,**o):       # en gångcykel, figuren går framåt (-Y)
    a=pi2*ph; f=lambda q:(-steg*math.cos(q),max(0,math.sin(q))*.12 if math.sin(q)>0 else 0)
    yv,zv=f(a+math.pi*0); yh,zh=f(a+math.pi); d=dict(hoft=(0,0,.90+.015*math.cos(2*a)),fotV=(.09,yv,zv),fotH=(-.09,yh,zh),handV=(.27,-.02+.20*math.cos(a),.82),handH=(-.27,-.02-.20*math.cos(a),.82),lut=-4); d.update(o); return d
sitt=lambda **o:{**dict(hoft=(0,0,.50),fotV=(.11,-.42,0),fotH=(-.11,-.42,0),knaV=(.1,-1,.6),knaH=(-.1,-1,.6),lut=-4,handV=(.10,-.26,.62),handH=(-.10,-.26,.62)),**o}
knas=lambda **o:{**dict(hoft=(0,0,.30),fotV=(.12,.28,0),fotH=(-.12,.28,0),knaV=(.1,-1,-.3),knaH=(-.1,-1,-.3),taV=(0,.2,-1),taH=(0,.2,-1),handV=(.14,-.30,.55),handH=(-.14,-.30,.55)),**o}
def flack(o,z=.0): return o
vag=lambda x,y:.05*np.sin(x*1.1+1)*np.sin(y*.8)
mamma=lambda pose,**o:Figur('kvinna',pose,**{**dict(fro=1,mun=.4),**o})
toma=lambda pose,**o:Figur('flicka',pose,**{**dict(skala=.80,barn=1,fro=3,mun=.6),**o})
pablo=lambda pose,**o:Figur('pojke',pose,**{**dict(skala=.70,barn=1,fro=5,mun=.5),**o})
ciri=lambda pose,**o:Figur('soldat',pose,**{**dict(fro=8,hatt='kepi',skala=.98),**o})
gamla=lambda pose,**o:Figur('gumma',pose,**{**dict(fro=6,sjal=1,harmat='vit',kjol='mork',mun=.5,skala=.95),**o})
def perrong(natt=False):
    mark(lambda x,y:np.where(y<-1.6,-.45,0.),y=(-5,30),n=200); N=Nat(); N.lada((0,-1.55,-.20),(30,.10,.24),'sten'); N.ut(); rals(-20,20,-3.2,-.42)
    N=Nat(); N.lada((0,1.9,1.9),(12,.15,1.9),'vit'); N.lada((0,1.72,.45),(12,.05,.45),'tegel')
    for x in(-3.9,2.6): N.lada((x,1.72,1.5),(.62,.06,1.15),'mork'); N.lada((x,1.70,2.72),(.74,.07,.07),'sten')
    for x in(-5.4,-1.9,1.95,4.6): N.cyl((x,-.95,0),(x,-.95,3.3),.085,'tra',n=10); N.ror([(x,-.95,2.8),(x+.25,-.95,3.15),(x+.7,-.95,3.3)],.04,'tra',6); N.ror([(x,-.95,2.8),(x-.25,-.95,3.15),(x-.7,-.95,3.3)],.04,'tra',6)
    N.lada((0,.25,3.42),(12,1.9,.06),'tegel'); N.ut()
@scen('s01',himmelton=(.80,.97),mitt=.36)
def s01(t):
    perrong(); bank((.35,.55,0),0,2.3); gamla(sitt(huvud=(22,-4,-6),handV=(.16,-.30,.66),handH=(-.16,-.30,.64))); figur(gamla(sitt(huvud=(26,2+2*math.sin(pi2*t),-4),handV=(.10,-.34,.72),handH=(-.14,-.34,.70))),(-.28,.48,0),8); korg((-1.02,.28,.0),.28,'bland'); skylt('LUQUE',(.55,1.55,1.62),.36,'mork')
    N=Nat(); N.svarv((1.2,-.95,2.45),[(.02,.40),(.10,.34),(.12,.05),(.08,0),(0,0)],'massing',12); N.ut(); hona((1.02,-.15,0),215,s=1.25); sol((-3,-7,2.6),2.7); sol((3,-6,2),.9); kamera((.20,-3.0,1.10),(.28,.5,.98),42)
@scen('s02',900,620,ram=True,himmelton=(.97,.97),mitt=.40)
def s02(t):
    oga(-1.32); brev(0); ora(1.30); sol((-3,-6,4),2.6); kamera((.10,-7,.06),(.10,0,.06),52)
def oga(x0):
    sdfobj(snitt(ell((x0,0,0),(.52,.25,.31)),plan((0,0,0),(0,1,0)),.02),'vit',.014); sdfobj(ell((x0,-.14,0),(.19,.14,.19)),'tra',.01); sdfobj(ell((x0,-.265,0),(.085,.05,.085)),'svart',.008); sdfobj(ell((x0+.04,-.315,.045),(.024,.02,.024)),'vit',.005)
    N=Nat(); q=[(x0+.57*math.cos(a),-.12,(.37*math.sin(a) if math.sin(a)>0 else .31*math.sin(a))) for a in np.linspace(0,pi2,40)]; N.ror(q,.045,'hud',8); [N.ror([(x0+x*.47,-.14,.31-.55*x*x),(x0+x*.66,-.16,.56-.44*x*x)],[.020,.006],'svart',5) for x in np.linspace(-1,1,9)]; N.ror([(x0+x*.66,-.10,.74-.28*x*x) for x in np.linspace(-1,1,14)],[.02+.040*(1-abs(x)) for x in np.linspace(-1,1,14)],'svart',6); N.ut()
def brev(x0):
    N=Nat(); R=rot((0,1,0),-7); q=lambda *p:R@np.array(p)+np.array([x0,0,0]); N.lada((x0,0,0),(.52,.02,.36),'ljus',R); N.ror([q(-.52,-.03,.36),q(0,-.03,-.04),q(.52,-.03,.36)],.013,'svart',5); N.ror([q(-.52,-.03,-.36),q(-.10,-.03,.05)],.009,'svart',5); N.ror([q(.52,-.03,-.36),q(.10,-.03,.05)],.009,'svart',5); N.svarv((x0,-.03,-.03),[(0,-.02),(.095,-.02),(.105,0),(.105,.02)],'rod',20,(0,1,0)); N.ut()
def ora(x0):
    N=Nat(); ut=[(x0+.02+.27*math.cos(a)*(1.0 if math.sin(a)>-.2 else .85),-.06,.10+.38*math.sin(a)) for a in np.linspace(-2.45,2.35,34)]; N.ut()
    f=union([ell((x0+.02,.06,.06),(.26,.10,.38)),ell((x0-.05,.05,-.34),(.12,.09,.13))],.08); f=bort(f,ell((x0+.03,-.08,.10),(.19,.12,.30)),.03); f=union([f]+[kon(ut[i],ut[i+1],.045,.045) for i in range(len(ut)-1)],.025); f=union([f]+[kon(a,b,.032,.032) for a,b in(((x0-.10,-.03,-.16),(x0+.06,-.06,-.10)),((x0+.06,-.06,-.10),(x0+.14,-.06,.08)),((x0+.14,-.06,.08),(x0+.06,-.06,.30)),((x0+.14,-.06,.08),(x0-.02,-.05,.26)))]+[ell((x0-.14,-.04,-.08),(.05,.05,.075))],.025); sdfobj(f,'hud',.011); sdfobj(ell((x0-.055,-.035,-.045),(.040,.02,.060)),'svart',.006)
    N=Nat(); [N.ror([(x0+.44+.15*i+.05*math.cos(a),-.05,.05+(.17+.11*i)*math.sin(a)) for a in np.linspace(-1.1,1.1,9)],.018,'rod',5) for i in range(3)]; N.ut()
@scen('s03',himmelton=(.74,.97))
def s03(t):
    mark(vag); kullar(y=70,h=9); d=(1-min(1,t*1.0))*0; lok((.55,4.0,.10),0,1,2); rals(-9,20,4.0); palm((-4.3,9,0),7,1,vind=.2*math.sin(pi2*t)); palm((6.2,12,0),8,2,vind=.2*math.sin(pi2*t)); trad((-3.1,8,0),3.3,1)
    u=t; molnrok([(-.60,4.0,4.2),(.1+.2*math.sin(pi2*u),4.2,5.0),(1.9+.3*math.sin(pi2*u+1),4.6,5.9)],.35,1.1+.08*math.sin(pi2*u),fro=2)
    dz=.05*abs(math.sin(pi2*t*2)); figur(mamma(dict(handV=(.16,-.12,1.80),armbV=(1,0,-.2),handH=(-.34,-.14,.90),vrid=-12,huvud=(10,-6,0)),mun=.9),(-1.15,.2,0),20); korg((-1.13,.14,1.705),.25,'bland')
    figur(toma(dict(handV=(.38,-.15,1.50+dz),armbV=(1,0,-.6),handH=(-.34,-.2,1.25),armbH=(-1,0,-.4),huvud=(20,-14,0),hoft=(0,0,.93+dz),fotV=(.16,0,dz*1.2),fotH=(-.10,0,dz*.5)),skala=.68,mun=1.2),(-.28,-.30,0),25)
    figur(pablo(dict(handV=(.075,-.17,1.36),handH=(-.075,-.17,1.36),armbV=(1,-.2,-.5),armbH=(-1,-.2,-.5),huvud=(0,8,6)),skala=.58,mun=-1.6,sorg=1,blund=1,oppen=1),(.42,-.45,0),5)
    figur(Figur('bonde',dict(handV=(.46,-.1,1.78),armbV=(1,0,0),handH=(-.40,-.15,1.2),vrid=14),hatt='halm',fro=7,mun=1),(1.55,.4,0),-28); figur(Figur('kvinna',dict(handV=(.5,-.1,1.5),armbV=(1,0,0),handH=(-.5,-.1,1.35),armbH=(-1,0,0),hoft=(0,0,.93+dz)),fro=12,kjol='rod'),(2.5,1.6,0),-10); sol((-4,-4,4),2.8); kamera((.15,-5.3,1.45),(.18,2,1.66),42)
@scen('s04',himmelton=(.86,.98))
def s04(t):
    mark(vag,m='mark'); rancho((.3,4.6,0),0,6.5,3,2.3); trad((-4.2,6,0),3.4,4); trad((4.6,6.5,0),3.2,7)
    figur(mamma(dict(handV=(.25,-.16,1.22),handH=(-.24,-.20,1.16),huvud=(0,0,2)),mun=.5,bryn=.004),(-.42,.35,0),6)
    figur(Figur('bonde',dict(handV=(.16,-.24,1.10),handH=(-.14,-.26,1.16),vrid=-8,huvud=(-6,4,0)),fro=17,mun=.7,skjorta='mork'),(-1.12,.2,0),14); N=Nat(); N.ror([(-1.20,-.10,1.14),(-1.00,-.14,1.30),(-.92,-.14,1.36)],.022,'jarn',7); N.ring((-.90,-.14,1.40),.045,.016,'jarn',(0,1,0),16,6); N.ut()
    figur(Figur('bonde',dict(handV=(.10,-.25,1.20),handH=(-.10,-.27,1.14),huvud=(8,10,0)),fro=18,mun=.3,skala=.96),(.52,.3,0),-10); N=Nat(); N.lada((.55,.02,1.20),(.035,.03,.085),'tra'); N.boll((.55,.02,1.31),.035,'tra',8); N.ut()
    figur(toma(dict(handV=(.16,-.16,1.02),handH=(-.16,-.16,1.02)),mun=.8),(-.06,-.45,0),0); figur(pablo(dict(handV=(.28,-.10,.80),handH=(-.14,-.20,1.32),armbH=(-1,0,-.5),huvud=(-14,-4,-6)),mun=1),(1.16,-.28,0),-16); sol((-4,-5,4.5),2.6); kamera((.0,-4.4,1.30),(.0,0,.98),50)
@scen('s06',himmelton=(.84,.97))
def s06(t):
    mark(vag); langhus((1.4,7.5,0),0,15,4,3.6,9); langhus((-9,13,0),0,8,4,3,5); telegraf(-9,12,4.6,5.6,4); palm((-3.8,10,0),8,5); N=Nat()
    for i in range(24): x=-4.2+.36*i; N.cyl((x,1.15,0),(x,1.15,1.55),.022,'jarn',n=6); N.cyl((x,1.15,1.55),(x,1.15,1.68),.03,'jarn',.002,n=6)
    for z in(.25,1.38): N.lada((0,1.15,z),(4.4,.02,.025),'jarn')
    for x in(-1.35,1.35): N.lada((x,1.15,.95),(.20,.20,.95),'vit'); N.boll((x,1.15,2.05),.2,'vit',10)
    N.ut(); figur(Figur('kvinna',dict(handV=(.14,-.10,1.78),armbV=(1,0,-.1),handH=(-.30,-.2,1.05),huvud=(-6,6,0)),fro=21,hud='hud3',mun=-.3,har='knut'),(.1,1.9,0),8)
    N=Nat(); N.svarv((.12,1.90,1.71),[(.09,0),(.19,.16),(.17,.30),(.08,.40),(.11,.46),(.07,.46)],'tegel',20); N.ut(mjuk=True); figur(Figur('bonde',dict(handH=(-.2,-.25,1.1)),hatt='hog',skjorta='svart',byxa='mork',fro=23,mustasch=1),(2.7,4.4,.1),40); sol((4,-4,5),2.6); kamera((.25,-2.9,1.5),(.25,2,1.55),40)
LAND={'Brasil':[(0,0),(1.2,.55),(1.35,1.6),(.55,2.3),(.9,3.3),(1.7,4.3),(1.5,6.0),(2.6,6.9),(4.2,7.0),(5.6,6.6),(7.6,5.4),(7.3,4.0),(6.6,2.6),(5.3,1.9),(4.0,1.35),(3.2,.2),(2.3,-.75),(1.55,-.95),(.9,-.35)],'Uruguay':[(.0,-.15),(.85,-.45),(1.5,-1.05),(1.25,-1.65),(.45,-1.75),(-.15,-1.35)],
'Argentina':[(-.15,-.1),(-.3,-1.35),(.25,-1.9),(.35,-2.6),(-.3,-3.1),(-1.0,-4.2),(-1.9,-5.2),(-2.9,-5.0),(-3.0,-3.0),(-2.9,-1.0),(-2.7,1.2),(-2.3,2.5),(-1.5,2.55),(-.55,1.5),(-.45,.95),(.35,.75),(1.05,.62),(.0,.08)],'Paraguay':[(-1.35,2.6),(-.45,1.65),(-.35,1.1),(.35,.92),(1.0,.75),(1.15,1.55),(.45,2.2),(-.35,2.35),(-.6,3.1),(-1.3,3.2)]}
@scen('s07',himmelton=(.3,.3),ljus=2.1,mitt=.34)
def s07(t):
    N=Nat(); N.lada((1.4,1.2,-.3),(12,10,.1),'tra'); N.ut()
    for n,h,m in(('Brasil',.34,'blad'),('Argentina',.30,'bla'),('Uruguay',.30,'ockra'),('Paraguay',.42,'rod')):
        p=np.array(LAND[n],float); c=p.mean(0); p=c+(p-c)*.972; k=len(p); import bmesh
        # runda av med Chaikin så att bitarna ser sågade ut
        for _ in range(2): p=np.concatenate([np.stack([p*.75+np.roll(p,-1,0)*.25,p*.25+np.roll(p,-1,0)*.75],1).reshape(-1,2)])
        nasta(); bm=bmesh.new(); vs=[bm.verts.new((x,y,0)) for x,y in p]; f=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,h)); me=bpy.data.meshes.new(n); bm.normal_update(); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=bpy.data.objects.new(n,me); me.materials.append(mat(m)); o.pass_index=nasta(); bpy.context.collection.objects.link(o)
        q={'Brasil':(4.0,4.3,.95),'Argentina':(-1.55,-1.6,.66),'Uruguay':(.62,-1.12,.36),'Paraguay':(-.10,1.70,.36)}[n]; c_=bpy.data.curves.new('t','FONT'); c_.body=n.upper(); c_.size=q[2]; c_.align_x='CENTER'; c_.align_y='CENTER'; c_.extrude=.05; c_.offset=.012; o=bpy.data.objects.new('t',c_); bpy.context.collection.objects.link(o); c_.materials.append(mat('papper')); o.location=(q[0],q[1],h+.02); o.pass_index=nasta()
        if n=='Argentina': o.rotation_euler=(0,0,math.radians(68))
        if n=='Paraguay': o.rotation_euler=(0,0,math.radians(-22)); c_.size=.34
    sol((-4,3,6),2.6); kamera((1.9,-6.6,13.2),(1.75,.85,0),40)
@scen('s08',himmelton=(.72,.97))
def s08(t):
    vatten(t=t); kullar(y=60,h=5); palm((-9,48,0),8,3); palm((12,50,0),9,4); angare((1.5,13,.1),6,1,True,'bla'); molnrok([(1.2,13,5.2),(2.4,13.2,6.2),(5,13.5,7.0)],.4,1.0,fro=3); angare((-6.2,20,.1),-28,1,False,'rod'); molnrok([(-6.1,20,5.2),(-4.6,20.2,6.0),(-2,20.5,6.6)],.35,.9,fro=6)
    kanot((-1.6,3.6,.05),25,.9); ciri(dict()); [figur(ciri(sitt(hoft=(0,0,.42),handV=(.2,-.35,.9),handH=(-.2,-.35,.85)),fro=30+i),(-1.6+.9*math.cos(math.radians(25))*(i*1.5-.8),3.6+.9*math.sin(math.radians(25))*(i*1.5-.8),.05),115) for i in range(2)]; sol((-4,-3,4),2.6); kamera((0,-5,2.3),(.2,12,2.55),44)
@scen('s09',himmelton=(.84,.98))
def s09(t):
    mark(vag); langhus((1,9,0),0,17,4,2.6,10,'halm','lera',6); langhus((-3,16,0),0,17,4,2.6,10,'halm','lera',6); N=Nat()
    for x in(-2.9,2.7): N.cyl((x,2.4,0),(x,2.4,2.3),.045,'tra',n=7)
    N.ror([(-2.9+5.6*u,2.4,2.25-.18*4*u*(1-u)) for u in np.linspace(0,1,15)],.012,'svart',4); N.ut()
    for i in range(4):
        x=-2.15+1.25*i; z=2.13-.1*(1-((x+.1)/2.8)**2); f=veck(union([lada((x,2.4,z-.36),(.27,.035,.36),.03),kon((x-.22,2.4,z-.08),(x-.52,2.4,z-.62),.09,.06),kon((x+.22,2.4,z-.08),(x+.50,2.4,z-.60),.09,.06)],.05),.02,lambda P:np.sin(P[:,0]*26+np.sin(P[:,2]*8+i))); sdfobj(f,'rod',.018)
    N=Nat(); N.lada((-.2,.55,.20),(.36,.26,.20),'tra'); N.ut(); figur(ciri(sitt(hoft=(0,0,.48),handV=(.10,-.30,.70),handH=(-.04,-.34,.72),huvud=(4,26,0),lut=-16),hatt='',mun=.5),(-.2,.55,0),16); N=Nat(); N.lada((-.02,.17,.70),(.14,.10,.008),'papper',rot((1,0,0),24)); N.ror([(-.12,.16,.74),(-.17,.20,.92)],[.006,.016],'vit',5); N.ut()
    figur(ciri(dict(hoft=(0,0,.16),lut=52,handV=(.25,.30,.20),handH=(-.20,-.05,.45),fotV=(.14,-.75,0),fotH=(-.05,-.72,0),huvud=(0,-20,0)),hatt='',blund=1,mun=-.8,fro=33),(1.45,2.2,0),-55); gras((-4,4),(-1.6,1.2),240,(.06,.18)); sol((-4,-4,5),2.5); kamera((0,-4.0,1.35),(.1,1.5,1.22),42)
natthimmel=(.03,.16)
def mane(plats=(4,60,20),r=2.6): sdfobj(ell(plats,(r,.3,r)),'papper',r/14)
@scen('s10',himmelton=natthimmel,mitt=.50)
def s10(t):
    vatten(t=t,amp=.06); kullar(y=75,h=6,m='svart'); mane((9,95,31),3.2)
    for i,(x,y) in enumerate(((.6,14),(-6.5,24),(5.2,34),(-2,46))): b=.05*math.sin(pi2*t+i); angare((x-.0,y,b),-8+5*i,1,i%2==1,None,2,False); molnrok([(x-.1,y,5.2),(x+1.4,y+.3,6.1+.1*math.sin(pi2*t+i)),(x+4.2,y+.6,6.6)],.35,1.0,'mork',fro=i+2)
    l=sol((3,20,9),1.0); sol((-4,-5,6),.45); kamera((-.3,-4,2.4),(-.2,14,2.75),42)
@scen('s11',himmelton=(.70,1.0))
def s11(t):
    vatten(t=t,amp=.05); kullar(y=70,h=4,m='blad'); sdfobj(ell((-10,90,8.5),(4,.3,4)),'rod',.3); angare((1.1,11,.05),12,1,False,'rod'); molnrok([(1.0,11,4.9),(1.2,11,5.9),(1.7,11.2,6.8)],.25,.55,'vit',fro=3)
    for i,x in enumerate((-16,-10.5,-5)): molnrok([(x,66,4),(x+1.5,66,8+i*2),(x+5,66,11+i*2)],.8,2.6,'mork',fro=i+7)
    figur(Figur('eldare',dict(handV=(.20,-.25,1.02),handH=(-.20,-.25,1.02),huvud=(0,16,0),lut=-8),fro=17,mun=-1,hatt='duk',hattmat='rod'),(-.95,1.4,.55),150); N=Nat(); N.lada((0,1.15,1.52),(6,.05,.04),'ljus'); [N.cyl((x,1.15,.3),(x,1.15,1.5),.03,'ljus',n=6) for x in np.arange(-3,3.2,.5)]; N.lada((0,2.0,.42),(6,.9,.10),'tra'); N.ut(); sol((-6,20,8),2.4); sol((3,-5,5),1.0); kamera((0,-2.0,2.05),(0,8,2.25),40)
@scen('s12',himmelton=(.02,.10),mitt=.50)
def s12(t):
    mark(vag); kullar(y=60,h=5,m='svart'); [tunntalt((x,y,0),v,1.3) for x,y,v in((-4.2,8,12),(-1.2,10,-6),(4.6,9,-12))]; [palm((x,y,0),8,i+3,m='svart') for i,(x,y) in enumerate(((-6,16),(5.5,18)))]
    N=Nat(); [N.cyl((x,2.9,0),(x,2.9,2.55),.035,'tra',n=7) for x in(-1.9,1.9)]; N.ror([(-1.9+3.8*u,2.9,2.5-.22*4*u*(1-u)) for u in np.linspace(0,1,11)],.010,'svart',4); N.ut(); 
    for x,z in((-1.15,2.28),(0,2.20),(1.15,2.28)): sdfobj(ell((x,2.9,z-.14),(.085,.085,.12)),'eld',.012); lampa((x,2.55,z-.18),22,.10)
    P=[('trumma',-1.25,1.9,16,dict(handV=(.16,-.34,1.08),handH=(-.14,-.30,1.16)),''),('horn',-.38,2.25,6,dict(handV=(.05,-.36,1.52),handH=(-.05,-.30,1.50)),'kepi'),('gitarr',.48,1.95,-6,dict(handV=(.36,-.20,1.22),handH=(-.10,-.24,1.04)),'kepi'),('horn',1.32,2.3,-16,dict(handV=(.05,-.36,1.46),handH=(-.05,-.30,1.44)),'')]
    for i,(ins,x,y,v,pose,ht) in enumerate(P):
        figur(ciri({**pose,'huvud':(0,4 if i!=2 else 14,0)},fro=300+i,hatt=ht,mun=-.9,sorg=.6,blund=1 if i in(1,3) else 0),(x,y,0),v); M=M4((x,y,0),v,.98)
        if ins=='trumma': [setattr(o,'matrix_world',M@Matrix.Translation((.02,-.40,.66))@Matrix.Rotation(math.radians(18),4,'X')) for o in trumma((0,0,0),.23,.28)]
        if ins=='horn': z=pose['handV'][2]+.03; N=Nat(); N.ror([(0,-.14,z),(0,-.45,z-.02),(.02,-.74,z-.05)],[.012,.032,.10],'massing',14); [setattr(o,'matrix_world',M) for o in N.ut()]
        if ins=='gitarr': o=sdfobj(union([ell((-.06,-.22,1.0),(.15,.055,.17)),ell((.05,-.21,1.13),(.11,.05,.12))],.03),'tra',.012); o.matrix_world=M; N=Nat(); N.cyl((.07,-.22,1.17),(.40,-.22,1.42),.020,'tra',n=7); N.boll((-.05,-.275,1.02),.035,'svart',6); [setattr(o,'matrix_world',M) for o in N.ut()]
    figur(ciri(sitt(hoft=(0,0,.20),fotV=(.16,-.5,0),fotH=(-.16,-.5,0),handV=(.16,-.3,.42),handH=(-.16,-.3,.42),huvud=(0,18,0)),fro=310,hatt='',mun=-1),(-2.05,.6,0),-150); N=Nat(); [N.lada((x,y,.10),(.13,.10,.055),'svart',rot((0,0,1),v)) for x,y,v in((1.2,.5,20),(1.5,.9,-30),(.9,.95,60))]; N.ut(); mossa((.25,.35,.02),200,1.1,(0,12)); sol((-4,-5,5),.35); kamera((0,-3.1,1.45),(.02,2,1.18),42)
@scen('s13',himmelton=(.84,.97))
def s13(t):
    mark(vag); langhus((0,6.5,0),0,14,4,2.9,8,'halm','lera',4); N=Nat(); N.cyl((-3.2,3.2,0),(-3.2,3.2,2.4),.05,'tra',n=7); N.cyl((3.4,3.2,0),(3.4,3.2,2.4),.05,'tra',n=7); N.ror([(-3.2+6.6*u,3.2,2.35-.15*4*u*(1-u)) for u in np.linspace(0,1,9)],.012,'svart',4); N.ut(); [sdfobj(veck(lada((x,3.2,1.62),(.55,.02,.60),.01),.03,lambda P:np.sin(P[:,0]*15+x)),'linne',.022) for x in(-2.0,-.6,1.0,2.3)]
    F=ciri(dict(handV=(.16,-.46,1.16),handH=(-.10,-.48,1.14),huvud=(-4,16,0),lut=-6),hatt='',mun=1,fro=41); figur(F,(-.46,.2,0),62); M=M4((-.46,.2,0),62,.98); p=M@Vector((.03,-.52,1.16)); N=Nat(); [N.boll((p[0]+a*.072,p[1]+b*.072,p[2]+.055+c*.062),.046,'orange',9) for a,b,c in((-.6,-.5,0),(.6,-.5,0),(.5,.6,0),(-.5,.6,0),(0,0,1))]; N.ut(mjuk=True)
    a,h=np.array(M@Vector(F.eH)),np.array(M@Vector(F.haH)); N=Nat(); [N.cyl(a+(h-a)*u,a+(h-a)*(u+.13),.078,'linne',.073,n=14) for u in np.arange(.15,.8,.13)]; N.ut(); figur(toma(dict(handV=(.14,-.36,1.02),handH=(-.14,-.36,1.02),huvud=(0,-14,0)),mun=1.1),(.62,.05,0),-64); sol((-4,-4,5),2.6); kamera((0,-3.3,1.18),(.02,0,1.06),54)
def sa(fas): return dict(hoft=(0,.10,.86),lut=-44,handV=(.16,-.52,.62-.10*fas),handH=(-.14,-.36,.84),huvud=(0,18,0),fotV=(.12,-.22,0),fotH=(-.10,.22,0))
@scen('s14',himmelton=(.02,.13),mitt=.50)
def s14(t):
    mark(lambda x,y:.055*np.sin(x*7.5)+.03*np.sin(y*2+x)); kullar(y=60,h=7,m='svart'); mane((-5.5,80,24),4.2); rancho((4.6,13,0),-15); palm((-6.5,15,0),8,2,m='svart'); palm((2.0,24,0),8,5,m='svart')
    for i,(x,y) in enumerate(((-.95,1.6),(.55,3.1),(-2.3,5.0))): f=.5+.5*math.sin(pi2*t+i*2); F=Figur('kvinna',sa(f),fro=50+i,har='knut',hud=['hud','hud2','hud'][i]); figur(F,(x,y,0),-62); p=M4((x,y,0),-62)@Vector((-.17,-.45,.72)); korg((p[0],p[1],p[2]-.02),.17,'tom' if 0 else 'apelsin' if 0 else 'bland',fro=i)
    figur(pablo(dict(fotV=(.10,-.30,.05+.05*math.sin(pi2*t)),handV=(.42,-.1,1.05),handH=(-.42,-.1,1.05),armbV=(1,0,0),armbH=(-1,0,0),huvud=(0,24,0)),skala=.66,mun=.8),(1.35,1.0,0),-50); sol((-6,20,11),2.9); sol((3,-5,6),.55); kamera((-.1,-3.9,1.55),(-.1,3,1.42),42)
@scen('s15',himmelton=(.80,.97),mitt=.38)
def s15(t):
    mark(vag); [tunntalt((x,y,0),v,1.3) for x,y,v in((-4.5,8,10),(-1,10,-8),(3.5,9,14),(6.5,12,0))]
    figur(Figur('allierad',dict(handV=(.10,-.24,1.18),handH=(-.10,-.30,1.34),huvud=(12,-5,0),vrid=8),fro=61,hatt='kepi',hattmat='bla',mun=.4,skala=.98),(-.56,.22,0),10); N=Nat(); N.cyl((-.72,-.10,.3),(-.80,.06,2.3),.020,'tra',n=8); N.ut(); flagga((-.78,.10,2.12),('bla','vit','bla'),.62,.115,t)
    figur(Figur('allierad',dict(handV=(.10,-.26,1.24),handH=(-.05,-.31,1.27),huvud=(-4,18,0)),fro=62,mustasch=1,hatt='kepi',hattmat='bla',bandmat='rod',sack=0),(.02,-.18,0),-2); N=Nat(); N.lada((.03,-.50,1.255),(.11,.08,.007),'papper',rot((1,0,0),32)); N.ror([(-.045,-.51,1.285),(-.10,-.49,1.43)],[.005,.014],'vit',5); N.ut()
    figur(Figur('allierad',dict(handV=(.14,-.24,1.28),handH=(-.18,-.22,1.10),huvud=(-14,-5,3),vrid=-8),fro=63,hatt='kepi',hattmat='bla',hud='hud3',mun=.3,har='knut',bredd=.94,skala=.97),(.60,.20,0),-10); N=Nat(); N.cyl((.70,-.06,.3),(.86,.02,1.95),.020,'tra',n=8); N.cyl((.84,.0,1.55),(.90,.03,2.05),.012,'jarn',n=8); N.ut(); sol((-3,-7,2.2),2.9); sol((4,-5,2),.8); kamera((0,-2.45,1.52),(0,0,1.50),54)
@scen('s16',himmelton=(.88,.96),mitt=.46)
def s16(t):
    vatten(amp=.012,t=t,m='ljusvatten',z=-.03); mark(m='ljusmark',fn=lambda x,y:-.10+.16*np.maximum(-.2,np.sin(x*.8+y*.25)*np.sin(y*.6)),y=(-4,80)); r=rs(6); k=0
    for rad,(y,n,dx) in enumerate(((1.4,4,1.55),(4.4,6,1.6),(8.5,9,1.7),(14,13,1.9),(22,18,2.2))):
        for i in range(n):
            x=(i-(n-1)/2)*dx+r.uniform(-.25,.25)*(rad>0); ph=(t+r.uniform())%1; ste=(rad==0 and i in(1,2)) or (rad>0 and i%3==0 and rad<4); P=gang(ph,.26,handV=(.22,-.30,1.03) if (rad==0 and ste) else (.26,-.16,1.52) if ste else (.25,-.14,1.12),armbV=(1,.2,-.4) if ste else (.5,.8,-.2),handH=(-.20,-.20,1.10),huvud=(r.uniform(-8,8),4,0)); F=Figur('allierad',P,fro=70+k,hatt='kepi',hattmat='bla',hud=['hud','hud3','hud2','hud'][k%4],sack=1,skagg=k%5==0); k+=1
            if rad>2: F.delar=[d for d in F.delar if d[0] not in('drag','knapp','krage','handV','handH')]; F.delar=[(a,b,c,d*1.8) for a,b,c,d in F.delar]
            figur(F,(x,y,-.03),r.uniform(-4,4)); 
            if rad==0 and ste:
                if i==1: stege((-1.85,1.05,.86+.02*math.sin(pi2*t*2)),(1.70,1.08,.92+.02*math.sin(pi2*t*2)),.15,13)
            elif ste: stege((x+.24,y-1.0,1.50),(x+.34,y+1.6,1.66),.19,9)
            else: N=Nat(); N.cyl((x-.20,y-.25,.95),(x-.08,y+.06,1.72),.016,'tra',n=6); N.cyl((x-.08,y+.06,1.72),(x-.04,y+.14,2.02),.008,'jarn',n=5); N.ut()
    [molnrok([(x,40,2.0),(x+2+.4*math.sin(pi2*t+i),40,4.2),(x+6,41,6.0)],1.0,2.2,'rok',fro=i) for i,x in enumerate((-14,-3,9))]; gras((-5,5),(-1.5,7),330,(.1,.4),3); sol((-4,-5,4),3.0); kamera((.0,-1.9,1.62),(.0,5,1.05),40)
@scen('s17',himmelton=(.45,.92),mitt=.47)
def s17(t):
    vatten(amp=.01,t=t,z=-.02,m='ljusvatten'); mark(m='ljusmark',fn=lambda x,y:-.10+.17*np.maximum(-.2,np.sin(x*.9+y*.3)*np.sin(y*.65+.5)),y=(-4,80)); N=Nat(); N.lada((0,24,1.0),(40,1.6,1.1),'lera'); N.ut(); r=rs(9)
    for i in range(26): x=-13+i*1.05; N=Nat(); [N.cyl((x+r.uniform(-.6,.6),20+r.uniform(-1,1),0),(x+r.uniform(-1.4,1.4),19+r.uniform(-1.5,.5),r.uniform(1,2.2)),.05,'tra',.01,n=5) for _ in range(4)]; N.ut()
    stege((-1.5,1.0,.06),(.9,2.9,.20),.22,11); stege((1.6,4.5,.05),(2.6,6.4,1.5),.22,10); stege((-3.2,7.5,.0),(-1.2,9.3,.2),.22,10); stege((2.2,12,.0),(4.6,12.6,.2),.22,10); mossa((.86,.62,.03),35,1.25,(12,-8)); N=Nat(); N.cyl((-.9,.35,.05),(.05,.05,.09),.022,'tra',n=7); N.ut(); [molnrok([(x,22,2.2),(x+1.5+.3*math.sin(pi2*t),22,4.5),(x+5,22.5,6.5)],.9,2.0,'rok',fro=i) for i,x in enumerate((-9,-1,6))]; gras((-4,4),(-1.3,6),150,(.08,.30),5); sol((-6,8,4),1.9); sol((3,-5,5),1.2); kamera((0,-2.6,1.45),(0,4,.95),40)
@scen('s18',himmelton=(.6,.6))
def s18(t):
    N=Nat(); N.lada((0,3.2,1.6),(6,.1,2.4),'ljus'); N.lada((0,1,-.05),(6,4,.05),'tra'); N.lada((-2.0,3.08,2.0),(.62,.05,.80),'papper'); [N.lada((-2.0+x,3.02,2.0),(.025,.03,.80),'tra') for x in(-.62,0,.62)]; [N.lada((-2.0,3.02,2.0+z),(.64,.03,.025),'tra') for z in(-.80,0,.80)]; N.ut()
    N=Nat(); N.lada((.45,1.05,1.42),(1.32,.03,.36),'tra'); N.lada((.45,1.01,1.42),(1.26,.02,.31),'papper'); [N.cyl((x,1.15,.0),(x,1.05,1.9),.035,'tra',n=7) for x in(-.65,1.55)]; N.lada((.45,.98,1.07),(1.35,.06,.02),'tra'); N.ut()
    r=rs(5); N=Nat(); N.lada((.45,.985,1.25),(1.24,.004,.13),'ockra'); N.lada((.45,.985,1.43),(1.24,.004,.05),'blad')
    for i in range(46): x=-.72+2.34*((i*.618)%1); z=1.17+.17*((i*.371)%1); N.lada((x,.975,z),(.011,.003,.026),'rod' if i%4==0 else 'svart'); N.boll((x,.975,z+.036),.012,'svart',5)
    N.ut(); F=Figur('bonde',dict(handV=(.44,-.34,1.42),armbV=(1,.3,-.8),handH=(-.20,-.02,1.05),armbH=(-.6,.4,-.6),huvud=(0,2,0),lut=-3),fro=81,skagg=1,skjorta='mork',byxa='svart',mun=.2); F.delar=[d for d in F.delar if d[0] not in('handH','armH')]; M=M4((.02,.30,0),168); figur(F,(.02,.30,0),168); 
    h=np.array(M@Vector(F.haV)); N=Nat(); N.cyl(h+np.array([-.02,.02,-.03]),h+np.array([.04,.16,.06]),.009,'tra',n=6); N.cyl(h+np.array([.04,.16,.06]),h+np.array([.05,.19,.07]),.012,'svart',.002,n=6); N.ut(); bord((-1.35,1.0,0),.8,.6,.75); N=Nat(); [N.svarv((-1.55+.22*i,.95,.78),[(0,0),(.05,0),(.05,.10),(.035,.10)],['rod','ockra','bla'][i],12) for i in range(3)]; N.ut(); sol((-5,-3,4),2.3); kamera((.0,-3.5,1.45),(.12,.7,1.28),48)
@scen('s19',himmelton=(.82,.97))
def s19(t):
    mark(vag); [koja((x,y,0),v,1.25,i) for i,(x,y,v) in enumerate(((-3.6,6,12),(-.7,7.6,-6),(2.6,6.4,10),(5.4,8.5,0),(-6.5,9,5)))]; [palm((x,y,0),7.5,i+3) for i,(x,y) in enumerate(((-5.5,13),(4.2,15)))]; brunn((-.05,1.0,0))
    F=ciri(dict(handV=(.14,-.20,1.36),handH=(-.10,-.20,1.34),huvud=(0,-22,0),lut=6),fro=91,hatt='',blund=1); figur(F,(-1.05,.55,0),38); p=M4((-1.05,.55,0),38,.98)@Vector((.02,-.22,1.40)); N=Nat(); N.svarv((p[0],p[1],p[2]-.02),[(0,0),(.085,.05),(.10,.12),(.05,.19),(.06,.22)],'tegel',16); N.ut(mjuk=True)
    figur(ciri(dict(handV=(.10,-.42,1.02),handH=(-.10,-.42,1.02),lut=-14,huvud=(0,14,0)),fro=92),(.95,.85,0),-72); figur(Figur('bonde',dict(handV=(.35,-.05,.72),handH=(-.35,-.05,.72)),fro=93,skjorta='linne',hatt=''),(2.0,2.6,0),-20); N=Nat(); [N.svarv((2.0+s*.34,2.5,.30),[(0,0),(.13,0),(.16,.28),(.14,.28)],'tra',14) for s in(-1,1)]; N.ut(); sol((-4,-4,5),2.6); kamera((0,-3.5,1.4),(.05,1.5,1.18),44)
@scen('s20',himmelton=(.60,.96))
def s20(t):
    mark(vag); [koja((x,y,0),v,1.25,i) for i,(x,y,v) in enumerate(((-3.6,7,12),(-.7,9.6,-6),(2.9,7.4,10),(6.4,10.5,0)))]; brunn((-1.15,2.2,0),True); N=Nat(); N.boll((-1.25,2.1,.82),(.16,.13,.10),'sten',8); [N.cyl((.75+math.cos(a)*.55,1.0+math.sin(a)*.45,0),(.75,1.0,1.55),.03,'tra',n=6) for a in(0,2.1,4.2)]; N.cyl((.75,1.0,1.5),(.75,1.0,.98),.008,'svart',n=4); N.ut(); gryta((.75,1.0,.52),.27); eld((.75,1.0,0),.62,2,40,t); molnrok([(.75,1.0,1.05),(.82+.05*math.sin(pi2*t),1.05,1.7),(1.1,1.1,2.6)],.10,.34,'vit',fro=4)
    figur(ciri(knas(handV=(.16,-.38,.62),handH=(-.10,-.38,.70),huvud=(0,10,0)),fro=95,hatt=''),(1.65,1.15,0),-70); figur(ciri(dict(handV=(.1,-.24,1.10),handH=(-.1,-.24,1.10),huvud=(0,20,0)),fro=8,mun=-.5),(-.25,2.6,0),10); sol((-5,-3,3),2.2); kamera((.1,-3.0,1.35),(.1,1.5,1.02),44)
@scen('s21',himmelton=(.02,.07),mitt=.50)
def s21(t):
    mark(vag); [tunntalt((x,y,0),v,1.4,'linne') for x,y,v in((-2.6,4.2,18),(2.9,5.2,-14))]; palm((-4.6,11,0),7,5,m='svart'); eld((.85,.35,0),.75,5,95,t); N=Nat(); N.lada((-.42,.62,.20),(.34,.24,.20),'tra'); N.ut()
    F=ciri(sitt(hoft=(0,0,.48),handV=(.09,-.30,.80),handH=(-.10,-.27,.86),huvud=(6,26,0),lut=-16,armbV=(.9,.3,-.4),armbH=(-.9,.3,-.4)),hatt='kepi',mun=.7); figur(F,(-.42,.62,0),28); M=M4((-.42,.62,0),28,.98); p=M@Vector((.07,-.35,.84)); N=Nat(); R=np.array(rot((0,0,1),28)@rot((1,0,0),28)); N.lada(p,(.085,.020,.065),'ljus',R); N.ut(); h=np.array(M@Vector((-.10,-.29,.90))); q=np.array(M@Vector((.02,-.37,.88))); N=Nat(); N.cyl(h,h+(q-h)*.55,.011,'tra',n=6); N.cyl(h+(q-h)*.5,q,.008,'jarn',.002,n=5); N.ut()
    figur(ciri(sitt(hoft=(0,0,.30),handV=(.12,-.26,.80),handH=(-.12,-.26,.80),fotV=(.16,-.5,0),fotH=(-.16,-.5,0),huvud=(0,8,0)),fro=97,hatt='',mun=1),(1.75,1.35,0),-52); N=Nat(); R=np.array(rot((0,0,1),-52)@rot((1,0,0),30)); N.lada((1.50,1.10,.86),(.16,.006,.21),'papper',R); N.ut(); figur(ciri(sitt(hoft=(0,0,.25),fotV=(.16,-.5,0),fotH=(-.16,-.5,0)),fro=98),(2.3,.7,0),-70); sol((-4,10,8),.7); kamera((.35,-2.6,1.12),(.35,1,.86),42)
@scen('s22',760,900,ram=True,plattor=False,himmelton=(.95,.98),mitt=.45)
def s22(t):
    figur(mamma(dict(handV=(.17,-.12,1.80),armbV=(1,0,-.2),handH=(-.24,-.22,1.00),vrid=-8,huvud=(-4,0,0)),mun=.7),(0,0,0),6); korg((.02,-.02,1.715),.28,'bland'); N=Nat(); [N.ror([(.0+math.cos(a)*.62,.5,1.75+math.sin(a)*.62),(.0+math.cos(a)*(1.0 if i%2 else 1.25),.5,1.75+math.sin(a)*(1.0 if i%2 else 1.25))],[.020,.006],'svart',5) for i,a in enumerate(np.linspace(0,pi2,36,endpoint=False))]; N.ut(); mark(None,y=(-1,1.5)); gras((-1.2,1.2),(.2,1.2),120,(.1,.35),2); sol((-4,-5,5),2.5); kamera((0,-4.4,1.28),(0,0,1.26),73)
def humaita(ruin=False,natt=False):
    mark(lambda x,y:np.where(y<5,-1.2+np.clip((y-3.2),0,2)*.66,0)+.0,y=(-6,80),n=220); N=Nat(); N.lada((0,7.2,.55),(22,.8,.65),'lera'); N.ut(); kyrka((1.6,17,0),0,ruin,.78); langhus((-7.5,13,0),0,9,3.5,2.5,6,'halm','lera',4); langhus((11,14,0),0,9,3.5,2.5,6,'halm','lera',4); [kanon((x,6.3,.1),-90,.9) for x in(-5.2,-2.7,4.3,6.8)]; N=Nat(); N.cyl((-.2,6.9,.5),(-.2,6.9,5.4),.05,'tra',n=7); N.ut(); [palm((x,y,0),7,i+2) for i,(x,y) in enumerate(((-10.5,22),(9.5,24)))]
def flagga(p,farger,b=1.1,h=.24,t=0,at=1):
    for j,m in enumerate(farger):
        v=[]
        for i in range(13): u=i/12; y=.10*math.sin(u*7-pi2*t); v+=[(p[0]+at*b*u,p[1]+y,p[2]-h*j-.08*u*u),(p[0]+at*b*u,p[1]+y,p[2]-h*(j+1)-.08*u*u)]
        N=Nat(); N.lagg(v,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(12)],m); N.ut(mjuk=True)
@scen('s23',himmelton=(.72,.97))
def s23(t):
    vatten(z=-.55,t=t,y=(-6,40)); humaita(); flagga((-.15,6.9,5.3),('rod','vit','bla'),t=t); N=Nat(); a=np.array([-4.5,-1.6,-.25]); b=np.array([3.6,5.4,-.1]); k=46
    for i in range(k): u=i/(k-1); p=a+(b-a)*u+np.array([0,0,-.5*4*u*(1-u)*.35]); d=(b-a)/np.linalg.norm(b-a); N.ring(p,.13,.040,'jarn',np.cross(d,(0,0,1)) if i%2 else (0,0,1),14,6)
    N.ut(mjuk=True); [(lambda o:o)(kanot((a+(b-a)*u)+np.array([0,0,-.42]),110,.62)) for u in(.22,.5,.78)]; sol((-4,-4,5),2.6); kamera((-.4,-5.0,2.6),(.1,9,1.9),38)
@scen('s24',himmelton=(.55,.99))
def s24(t):
    vatten(t=t,amp=.05); kullar(y=80,h=6); sdfobj(ell((7,100,9),(4,.3,4)),'rod',.3); 
    for i,(x,y) in enumerate(((-2.0,15),(2.2,26),(-3.5,40))): pansar((x,y,0),82+4*i,1); monitor((x+2.9,y+1,0),84+4*i,1); molnrok([(x,y,3.3),(x+1,y,4.6),(x+3.2,y+1,5.8)],.4,1.1,'mork',fro=i+1)
    N=Nat(); N.lada((-3.3,2.6,.1),(2.2,1.1,.5),'lera',rot((0,0,1),8)); N.ut(); figur(ciri(dict(handV=(.25,-.1,.82),handH=(-.16,-.16,1.55),armbH=(-1,0,-.3),huvud=(6,0,0)),fro=8),(-2.1,2.2,.5),160); kanon((-3.5,2.6,.55),60,.8); sol((6,20,12),1.2); sol((-3,-5,5),1.3); kamera((0,-3.5,2.7),(.3,12,2.2),40)
@scen('s25',himmelton=(.80,.97))
def s25(t):
    mark(vag); rancho((-5.0,11,0),14); rancho((6.5,13,0),-10); trad((-7.5,8,0),3.3,2); palm((3.8,18,0),8,3); oxe((-1.7,4.6,0),180); karra((1.5,4.6,0),180); r=rs(3)
    for i,(x,y) in enumerate(((-3.6,7.0),(-1.0,7.6),(1.9,8.0),(4.2,7.0),(0.4,10.5),(3.0,11.5),(-3.4,11.5),(6.0,10.0))): F=Figur(['kvinna','bonde','kvinna','kvinna','bonde'][i%5],gang((t+i*.37)%1,.24,handV=(.16,-.12,1.78),armbV=(1,0,-.2)) if i%3==0 else gang((t+i*.37)%1,.24),fro=110+i,hatt='halm' if i%5==1 else '',hud=['hud','hud2','hud3','hud'][i%4]); figur(F,(x,y,0),-90); i%3==0 and N_ba(x,y,i)
    F=Figur('kvinna',gang(t,.26,handV=(.12,-.26,1.12),handH=(-.08,-.28,1.16)),fro=121,kjol='rod',mun=-.4); figur(F,(-.6,1.5,0),-82); hona((-.92,1.50,1.10),182,'vit',1.3); figur(Figur('bonde',gang((t+.4)%1,.28,handV=(.16,-.22,1.05),handH=(-.16,-.22,1.05),lut=-10),fro=122,hatt='hog',skjorta='mork',byxa='mork',mustasch=1,mun=-1),(1.3,1.8,0),-88); N=Nat(); N.lada((1.02,1.78,1.15),(.13,.26,.17),'tra'); N.svarv((1.02,1.64,1.15),[(0,-.14),(.12,-.14),(.13,-.13)],'papper',18,(0,1,0)); N.ut()
    figur(toma(dict(handV=(.15,-.2,1.02),handH=(-.15,-.2,1.02),huvud=(0,-6,0)),mun=-.1),(.3,-.55,0),165); hona((-1.5,.1,0),160,'vit',1.2); hona((1.9,.3,0),200,'ockra',1.2); sol((-4,-4,5),2.6); kamera((.05,-4.2,1.6),(.05,3,1.30),42)
def N_ba(x,y,i): korg((x,y-.02,1.68),.24,'bland',fro=i)
@scen('s26',himmelton=(.55,.90),mitt=.47)
def s26(t):
    mark(vag); kyrka((1.2,15,0),0,True,.8); langhus((-7,12,0),0,8,3.5,2.3,5,'halm','lera',3); r=rs(3); N=Nat(); [N.lada((r.uniform(-5,6),r.uniform(7,11),.1),(r.uniform(.1,.35),r.uniform(.1,.3),r.uniform(.08,.2)),'vit',rot((0,0,1),r.uniform(0,90))) for _ in range(22)]; N.ut(); gryta((.25,.75,.02),.30); 
    figur(ciri(sitt(hoft=(0,0,.16),fotV=(.16,-.55,0),fotH=(-.13,-.50,0),handV=(.18,-.42,.42),handH=(-.16,-.40,.42),huvud=(0,16,0),lut=-8),mun=-.5,fro=8),(-.72,1.15,0),30); figur(Figur('kvinna',sitt(hoft=(0,0,.16),fotV=(.16,-.5,0),fotH=(-.13,-.45,0),handV=(.18,-.24,.44),handH=(-.05,-.30,.50),huvud=(8,20,6)),fro=131,sitter=1,mun=-.6,sjal=1,sjalmat='mork'),(1.15,1.2,0),-26); figur(pablo(sitt(hoft=(0,0,.14),fotV=(.14,-.45,0),fotH=(-.10,-.45,0),handV=(.14,-.3,.38),handH=(-.10,-.3,.38),huvud=(-20,14,-10)),skala=.62,fro=132,mun=-1),(.72,.62,0),-20); figur(ciri(dict(hoft=(0,0,.90),handV=(.1,-.2,1.2),huvud=(0,10,0)),fro=133),(-2.2,3.4,0),30); sol((-5,-2,3),2.1); kamera((.15,-2.9,1.1),(.15,1.8,.98),42)
@scen('s27',himmelton=(.02,.10),mitt=.52)
def s27(t):
    vatten(t=t,amp=.035); kullar(y=60,h=4,m='svart'); 
    for i,x in enumerate((-7,-3,2.5,6.5)): sdfobj(ell((x,50,1.6),(.5,.3,.8)),'eld',.1); lampa((x,48,2),900,.5)
    def kan(x,y,v,s,fro,narm):
        b=.03*math.sin(pi2*t+fro); kanot((x,y,b),v,1); M=M4((x,y,b),v); 
        for j,(u,ty) in enumerate(((-2.1,'s'),(-.9,'k'),(.15,'b'),(1.1,'k2'),(2.1,'s2'))):
            p=M@Vector((u,0,.06)); pad=math.sin(pi2*t+(j>2)*math.pi)
            if ty in('s','s2'):
                F=ciri(sitt(hoft=(0,0,.28),fotV=(.14,-.5,.02),fotH=(-.14,-.5,.02),handV=(.34,-.38-.12*pad,.72),handH=(.16,-.22-.05*pad,1.08),armbV=(1,0,-.4),armbH=(-.6,0,0),lut=-10-6*pad),fro=140+fro+j,hatt='' if ty=='s2' else 'kepi'); figur(F,p,v-90); q=M4(p,v-90,.98); N=Nat(); N.cyl(q@Vector((.13,-.20-.05*pad,1.16)),q@Vector((.48,-.46-.16*pad,.02)),.018,'tra',n=6); N.cyl(q@Vector((.45,-.43-.15*pad,.14)),q@Vector((.53,-.52-.18*pad,-.20)),.07,'tra',.06,n=6); N.ut()
            elif ty=='b': figur(pablo(sitt(hoft=(0,0,.22),fotV=(.12,-.4,0),fotH=(-.12,-.4,0),huvud=(18,-4,0)),skala=.66,fro=150+fro,mun=-.4),p,v-90)
            else: figur(Figur('kvinna',sitt(hoft=(0,0,.24),fotV=(.12,-.42,0),fotH=(-.12,-.42,0),handV=(.1,-.25,.5),handH=(-.05,-.28,.48),huvud=(10,8,0)),fro=155+fro+j,sitter=1,sjal=1,sjalmat='mork' if ty=='k' else 'linne',skala=.95),p,v-90)
    kan(0,2.6,7,1,0,True); kan(-3.4,7.5,4,1,3,False); kan(4.2,10,6,1,6,False); sol((-3,20,9),2.0); sol((4,-6,5),.95); kamera((0,-3.6,1.7),(0,3.2,.85),42)
@scen('s28',himmelton=(.02,.02),mitt=.52)
def s28(t):
    N=Nat(); N.lada((0,2.6,1.6),(5,.1,2.4),'mork'); N.lada((0,.8,-.05),(5,4,.05),'tra'); N.ut(); stol((.42,1.15,0),152); bord((-.62,1.05,0),.95,.62,.74); ljus((-.62,.98,.77),True,11+1.2*math.sin(pi2*t)); N=Nat(); N.lada((-.34,.95,.775),(.10,.14,.003),'papper',rot((0,0,1),14)); N.ut(); sjal=veck(union([kon((.28,1.10,.98),(.56,1.24,.98),.045,.045),kon((.30,1.02,.95),(.26,.98,.52),.055,.085),kon((.50,1.13,.95),(.46,1.06,.46),.055,.085)],.08),.014,lambda P:np.sin(P[:,0]*38+P[:,2]*6)); sdfobj(sjal,'rod',.012); kamera((0,-1.9,1.25),(-.02,1.1,.84),46); sol((3,-5,4),.22)
@scen('s29',himmelton=(.66,.96))
def s29(t):
    mark(lambda x,y:.05*np.sin(x*1.1+1)*np.sin(y*.8)+.0*x,y=(-5,90)); kullar(y=55,h=13,fro=3); kullar(y=75,h=20,fro=8,m='bla'); r=rs(12)
    P=[(-.2,1.6),(-1.6,3.3),(.1,5.2),(-1.2,7.6),(.9,10),(-.2,13),(1.6,16),(.8,19.5),(2.4,23),(1.7,27),(3.2,31),(2.6,36)]
    for i,(x,y) in enumerate(P):
        ty='kvinna'; g=gang((t+i*.31)%1,.20,lut=-9,huvud=(0,8,0)); 
        if i%3==1: g.update(handV=(.15,-.10,1.78),armbV=(1,0,-.2))
        if i==0: g.update(handH=(-.34,-.05,.78))
        F=Figur(ty,g,fro=160+i,sjal=i%2==0,sjalmat=['mork','linne','svart'][i%3],hud=['hud','hud2','hud','hud3'][i%4],mun=-.5)
        if i>5: F.delar=[(a,b,c,d*1.8) for a,b,c,d in F.delar if a not in('drag','handV','handH')]
        figur(F,(x,y,0),172); 
        if i%3==1: korg((x,y,1.69),.24,'bland',fro=i) if i<7 else None
    figur(toma(gang((t+.5)%1,.24,handH=(.0,0,0) if 0 else (-.27,-.05,.80),handV=(.28,-.02,1.0),lut=-6),skala=.84),(.50,1.35,0),176); figur(pablo(gang((t+.2)%1,.24,handV=(.34,.0,1.1)),skala=.76),(-.86,1.15,0),170); gras((-5,5),(-1.5,9),420,(.08,.35),4); sol((-5,-2,5),2.4); kamera((.0,-3.0,1.75),(.2,8,1.72),42)
@scen('s31',himmelton=(.01,.05),mitt=.54)
def s31(t):
    mark(lambda x,y:.08*np.sin(x*1.3)*np.sin(y)); r=rs(21)
    for i in range(26):
        x=r.uniform(-7,7); y=r.uniform(3.0,16); 
        if abs(x)<1.1 and y<9: x+=2.2*np.sign(x+.01)
        N=Nat(); h=9; b=r.uniform(.14,.34); lu=r.uniform(-.6,.6); N.ror([(x+lu*u*u,y,h*u) for u in np.linspace(0,1,7)],[b*(1.5-u*.7) if u<.2 else b*(1.1-.4*u) for u in np.linspace(0,1,7)],'tra',10); [N.ror([(x+lu*.2,y,h*u0),(x+lu*.3+s*.7,y,h*u0+.6),(x+s*1.6,y+.2,h*u0+.9)],[b*.5,b*.3,.02],'tra',6) for s,u0 in((1,r.uniform(.25,.6)),(-1,r.uniform(.3,.7)))]; N.ut()
    for i in range(16): x=r.uniform(-5,5); y=r.uniform(1.6,9); (abs(x)>1.0) and gras((x-.5,x+.5),(y-.4,y+.4),40,(.4,1.1),i,'blad',bredd=.03)
    # El Pombero: bara en hatt, två ögon och en visselpipa av mörker, långt in
    N=Nat(); N.svarv((1.75,8.2,0),[(.35,0),(.30,.8),(.20,1.05),(.42,1.08),(.42,1.12),(.18,1.14),(.14,1.34),(0,1.36)],'svart',20); N.ut(); N=Nat(); [N.boll((1.75+s*.07,7.96,.98),.030,'eld',6) for s in(-1,1)]; N.ut()
    for i,(F,x,y) in enumerate(((mamma(gang(.1,.18,huvud=(28,-4,0),handH=(-.32,-.05,.80),handV=(.30,-.15,1.28),armbV=(.8,.4,-.4)),sjal=1,sjalmat='linne',mun=-.2),-.40,1.4),(toma(gang(.6,.18,huvud=(40,-6,0),handV=(.30,-.02,1.05)),mun=-.2,skala=.82),-1.05,1.2),(pablo(gang(.3,.18,huvud=(34,-6,0),handH=(-.30,0,1.15)),mun=-.3,skala=.74),.18,1.05))): figur(F,(x,y,0),24)
    lampa((-.10,.55,1.15),40,.05); sol((6,16,10),.9); sol((-4,-5,7),.28); N=Nat(); N.svarv((-.10,.98,.98),[(.05,0),(.055,.14),(.02,.20)],'eld',10); N.ut(); kamera((.0,-2.9,1.45),(.12,2.5,1.20),42)
@scen('s32',himmelton=(.02,.02),mitt=.52)
def s32(t):
    mark(lambda x,y:.02*np.sin(x*6)*np.sin(y*7),m='mark',x=(-4,4),y=(-2,6)); r=rs(5); N=Nat(); [N.boll((math.cos(a)*d,math.sin(a)*d*.8,.03),(r.uniform(.04,.09),r.uniform(.04,.09),.03),'rod' if (i%3==0) else 'svart' if i%3==1 else 'mork',6) for i,(a,d) in enumerate((r.uniform(0,6.28),.42*math.sqrt(r.uniform())) for _ in range(90))]; N.ut(); lampa((0,-.10,.30),34+3*math.sin(pi2*t),.16); N=Nat(); [N.boll((x,y,.10),.072,'orange',12) for x,y in((-.18,-.05),(.02,.12),(.22,-.02),(.05,-.18))]; N.ut(mjuk=True)
    F=Figur('kvinna',knas(hoft=(0,0,.34),handV=(.06,-.52,.16),handH=(-.16,-.46,.26),huvud=(0,24,0),lut=-32),fro=171,sjal=1,sjalmat='linne',mun=.1); figur(F,(-.72,.45,0),52); figur(pablo(knas(hoft=(0,0,.30),handV=(.10,-.36,.48),handH=(-.10,-.36,.48),huvud=(0,18,0),lut=-20),skala=.84,mun=.6),(.62,.62,0),-38); N=Nat(); N.boll((.42,.34,.52),.055,'orange',10); N.ut(mjuk=True); figur(toma(knas(hoft=(0,0,.32),handV=(.08,-.34,.36),handH=(-.12,-.34,.34),huvud=(0,18,0),lut=-20),skala=.92),(-.04,.98,0),4); sol((4,8,7),.35); kamera((0,-2.1,1.02),(-.02,.35,.47),45)
@scen('s33',himmelton=(.5,.5))
def s33(t):
    N=Nat(); N.lada((0,2.4,1.6),(5,.1,2.4),'lera'); N.lada((0,.9,-.05),(5,4,.05),'mark'); N.lada((1.35,2.28,1.75),(.48,.06,.52),'papper'); [N.cyl((1.35+x,2.20,1.2),(1.35+x,2.20,2.3),.022,'tra',n=6) for x in(-.3,0,.3)]; N.ut(); bank((-.05,1.0,0),0,1.9,False); rulle((.28,.95,.475),8,1.35,.42); f=veck(lada((-.62,.98,.50),(.26,.16,.025),.02),.010,lambda P:np.sin(P[:,0]*40)); sdfobj(f,'linne',.01); sol((-2.4,3.0,3.4) if 0 else (4,-3,4),1.9,.02); kamera((.05,-1.55,1.10),(.05,1.0,.72),44)
@scen('s34',himmelton=(.84,.97))
def s34(t):
    mark(vag); kullar(y=60,h=8); rancho((-3.8,8,0),12); F=pablo(dict(handV=(.175,-.10,1.695),handH=(-.175,-.10,1.705),armbV=(1,-.5,-.9),armbH=(-1,-.5,-.9),huvud=(4,0,-5),grepp=.35),skala=.86,hatt='kepi',hattskala=1.34,hatthojd=.034,mun=1.5,skjorta='rod',fro=5); figur(F,(0,0,0),6); N=Nat(); N.cyl((.9,1.6,0),(.95,1.6,2.0),.05,'tra',n=7); N.ut(); figur(ciri(dict(handH=(-.18,-.25,1.10)),fro=181,mustasch=1,mun=-.6),(1.25,2.6,0),14); figur(ciri(dict(),fro=182,mun=-.4,skagg=1),(-1.35,3.0,0),-6); sol((-3,-7,1.8),2.8); sol((4,-5,3),.8); kamera((0,-2.0,1.30),(0,0,1.18),60)
@scen('s35',himmelton=(.30,1.0),mitt=.45)
def s35(t): acosta(t,0)
@scen('s36',himmelton=(.62,1.0),mitt=.40)
def s36(t): acosta(t,1)
def acosta(t,ljusare):
    mark(lambda x,y:.06*np.sin(x*.7)*np.sin(y*.4),y=(-3,120)); kullar(y=100,h=6,fro=5,m='bla'); sdfobj(ell((3.5,110,7.2+1.2*ljusare),(3.4,.3,3.4)),'ockra',.28); gras((-3.5,3.5),(.9,7),2600,(.35,.95),1,'blad',vind=.16,t=t,bredd=.014); gras((-9,9),(7,26),2600,(.4,1.0),2,'blad',vind=.16,t=t,bredd=.03); gras((-3,-.55),(-.6,1.0),330,(.25,.7),3,'blad',vind=.16,t=t,bredd=.012); gras((.62,3),(-.6,1.0),330,(.25,.7),4,'blad',vind=.16,t=t,bredd=.012); gras((-.6,.7),(-.3,.9),90,(.05,.14),5,'blad',bredd=.01); mossa((.03,.34,.02),28,1.75,(7,5)); sol((3,20,6),2.2 if not ljusare else 2.6); sol((-3,-5,6),.9 if not ljusare else 1.5); kamera((.05,-1.9,.86),(.05,4,.60),40)
@scen('s37',himmelton=(.72,.98))
def s37(t):
    mark(lambda x,y:np.where(np.abs(x*.5+y*.35-9+1.4*np.sin(y*.18))<1.1,-.35,.0)+.3*np.sin(x*.12)*np.sin(y*.1),y=(-5,140),n=240); vatten(z=-.18,amp=.02,t=t,y=(-5,70)); kullar(y=120,h=16,fro=11,x=(-120,120)); kullar(y=90,h=8,fro=12); [palm((x,y,0),h,i+2) for i,(x,y,h) in enumerate(((-9,24,9),(-6.5,30,10),(8,28,9),(11,36,10),(3,44,10),(-14,40,10)))]; [hast((x,y,0),v,m) for x,y,v,m in((1.0,34,160,'mork'),(3.4,36,195,'svart'),(-1.8,38,170,'lera'))]; gras((-7,7),(-1,12),900,(.2,.7),4,bredd=.02,vind=.05,t=t); sol((-5,-3,5),2.3); kamera((0,-4,4.6),(.3,30,1.4),42)
@scen('s38',himmelton=(.84,.97))
def s38(t):
    N=Nat(); N.lada((-2.6,2.0,1.3),(1.9,.12,1.3),'lera'); N.lada((2.5,2.0,1.3),(1.6,.12,1.3),'lera'); N.lada((.1,2.0,2.45),(1.0,.12,.28),'lera'); N.lada((.1,2.9,1.2),(.9,.1,1.3),'mork'); N.ut(); mark(vag); N=Nat(); r=rs(3); [N.cyl((x,1.1+r.uniform(-.1,.1),2.62),(x+r.uniform(-.04,.04),2.6,3.5),.045,'halm',n=5) for x in np.arange(-4.5,4.5,.075)]; N.ut()
    figur(mamma(dict(handV=(.24,-.14,1.0),handH=(-.10,-.20,1.12),huvud=(-14,6,0)),mun=-.4,sorg=1),(.0,1.75,0),-4); figur(toma(dict(handV=(.15,-.16,1.0),handH=(-.15,-.16,1.0),huvud=(-12,0,0)),skala=.98,barn=.35,mun=-.3,fro=3),(.62,1.45,0),-14); figur(Figur('bonde',dict(handV=(.14,-.26,1.10),handH=(-.03,-.36,1.14),huvud=(0,20,0)),fro=191,hatt='hog',skjorta='svart',byxa='mork',mun=-.5,skagg=1,harmat='vit',sorg=.8),(-.95,.65,0),58); M=M4((-.95,.65,0),58); p=M@Vector((.07,-.36,1.13)); N=Nat(); R=np.array(rot((0,0,1),58)@rot((1,0,0),25)); N.lada(p,(.15,.11,.010),'papper',R); q=np.array(M@Vector((-.02,-.38,1.17))); N.ror([q,q+np.array([-.07,-.02,.17])],[.006,.016],'vit',5); N.ut(); hona((1.35,.5,0),150,'ockra',1.3); sol((-4,-5,5),2.5); kamera((-.05,-2.8,1.35),(-.05,1,1.14),48)
@scen('s39',himmelton=(.84,.98))
def s39(t):
    mark(vag,m='sten'); langhus((-3,13,0),0,15,4,3.3,9); langhus((11,15,0),0,10,4,3.3,6); palm((-7,19,0),8,3); r=rs(8)
    for i,(x,y,v) in enumerate(((-2.9,4.4,24),(-.6,6.0,-10),(2.1,5.0,-24),(3.7,7.0,-10),(-4.4,7.6,10),(.9,8.6,0))): F=Figur(['kvinna','gumma','kvinna','kvinna'][i%4],knas(hoft=(0,0,.22),handV=(.2,-.35,.45),handH=(-.2,-.3,.45)) if i%2==0 else dict(handV=(.16,-.1,1.78),armbV=(1,0,-.2)),fro=200+i,sitter=i%2==0,sjal=i%4==1,kjol=['vit','mork','rod','vit'][i%4],hud=['hud','hud2','hud','hud3'][i%4],mun=.5); figur(F,(x,y,0),v); korg((x+.1,y-.75,0),.28,'apelsin' if i%2 else 'bland',fro=i) if i%2==0 else korg((x,y,1.69),.24,'bland',fro=i)
    figur(mamma(dict(handV=(.28,-.14,1.02),handH=(-.26,-.16,1.02),armbV=(1,.2,0),armbH=(-1,.2,0),huvud=(0,-6,0)),mun=.2,bryn=.006),(-.62,.85,0),38); korg((-.30,.05,0),.32,'bland'); figur(toma(dict(handV=(.05,-.14,1.52),armbV=(.8,0,-1),handH=(-.2,-.1,.95),huvud=(0,0,4)),skala=1.0,barn=.3,mun=1),(-1.35,1.25,0),24); figur(Figur('bonde',dict(handV=(.42,-.25,1.28),armbV=(.8,.4,-.6),handH=(-.40,-.25,1.28),armbH=(-.8,.4,-.6),huvud=(0,-4,4)),fro=212,hatt='halm',mustasch=1,mun=-1.2,bryn=.008,skala=.97),(.85,.55,0),-44); sol((-4,-4,5),2.6); kamera((.02,-3.35,1.35),(.02,1.5,1.10),43)
@scen('s40',himmelton=(.40,.98))
def s40(t):
    mark(lambda x,y:vag(x,y)+.35*np.exp(-((y-1.3)/1.3)**2)); kullar(y=60,h=8); sdfobj(ell((-7,80,8),(4,.3,4)),'rod',.3); r=rs(2); N=Nat(); [N.lada((x,1.3,.36),(.11,1.05,.05),'tra') for x in np.arange(-6,7,.62)]; [N.lada((0,1.3+q,.44),(8,.04,.05),'jarn') for q in(-.62,.62)]; N.ut(); palm((5,14,0),8,2); rancho((3.4,9,0),-8)
    F=Figur('allierad',dict(handV=(.14,-.36,1.14),handH=(-.24,-.10,.88),huvud=(0,0,-4),lut=2),fro=8,hatt='halm',byxa='linne',sack=0,rem=0,skagg=1,mun=.7,bredd=.9); F.delar=[d for d in F.delar if d[0] not in('kanga','balte')]; figur(F,(-.52,1.25,.33),68); M=M4((-.52,1.25,.33),68); p=np.array(M@Vector((.13,-.145,1.02))); N=Nat(); N.lada(M@Vector((.16,-.10,1.05)),(.045,.05,.055),'linne',np.array(rot((0,0,1),68))); N.ut(); figur(mamma(dict(handV=(.12,-.40,1.12),handH=(-.30,-.14,1.00),armbH=(-1,.2,0),huvud=(0,-2,0)),mun=.1,sorg=1,harmat='mork'),(.50,1.25,.33),-66); q=M4((.50,1.25,.33),-66)@Vector((.10,-.46,1.17)); N=Nat(); N.ring(q,.045,.021,'ockra',(0,.4,1),16,8); N.ut(mjuk=True); gras((-4,4),(-.6,1.0),330,(.1,.35),3); sol((-6,6,4),1.5); sol((-2,-5,5),1.7); kamera((0,-2.6,1.55),(0,1,1.36),50)
@scen('s41',himmelton=(.84,.97))
def s41(t):
    mark(vag); langhus((3.5,9,0),0,13,4,3.6,7); [palm((x,y,0),8,i+4) for i,(x,y) in enumerate(((-5.5,13),(-3.2,17)))]; N=Nat()
    for i in range(26): x=-.15+.17*i; h=.92 if x<1.3 else 1.95; N.cyl((x,1.1,0),(x,1.1,h),.020,'jarn',n=6); N.cyl((x,1.1,h),(x,1.1,h+.13),.026,'jarn',.002,n=6)
    [N.lada((.55,1.1,z),(.75,.02,.025),'jarn') for z in(.25,.80)]; [N.lada((2.9,1.1,z),(1.55,.02,.025),'jarn') for z in(.25,1.75)]; N.lada((1.36,1.1,1.05),(.06,.06,1.05),'jarn'); N.lada((-.42,1.1,1.1),(.24,.24,1.1),'vit'); N.boll((-.42,1.1,2.40),.23,'vit',10); N.ut()
    figur(Figur('allierad',dict(handV=(.10,-.42,1.20),handH=(-.26,-.1,.82),huvud=(0,-2,0)),fro=221,hatt='kepi',hattmat='bla',hud='hud3',mun=-.1,sack=1,skala=1.0),(-1.02,.42,0),50); figur(Figur('kvinna',dict(handV=(.16,-.30,1.24),handH=(-.16,-.30,1.24),huvud=(0,0,0),armbV=(.8,.2,-.6),armbH=(-.8,.2,-.6)),fro=222,hud='hud3',hatt='duk',mun=-.1,sorg=1),(.56,1.42,0),-22); lampa((-.5,-1.5,1.9),55,.5); sol((-4,-5,5),2.6); kamera((-.15,-2.9,1.35),(-.15,1,1.24),48)
@scen('s42',himmelton=(.1,.1))
def s42(t):
    bord((0,.4,0),2.6,1.5,.75); N=Nat(); N.lada((.02,.02,.815),(.24,.19,.035),'ljus',rot((0,0,1),-8)); [N.lada((x,y,.795),(.07,.055,.018),'tra',rot((0,0,1),a)) for x,y,a in((.56,.30,20),(.50,.12,-12),(-.55,.28,8))]; r=rs(4); [N.ror([(x,y,.785),(x+.02,y+.01,.80),(x+.035,y+.03,.786)],.005,'ljus',4) for x,y in((r.uniform(-.5,.5),r.uniform(-.28,.2)) for _ in range(34))]; N.ut()
    for h,e,s_,d in(((.17,-.05,.90),(.52,-.50,1.12),'V',0),((-.13,.06,.925),(-.55,-.46,1.16),'H',1)):
        F=Figur('bonde',dict(),fro=8); hh,ee=V(*h),V(*e); F.fr=V(0,1,0); F.up=V(0,0,1); F.p['grepp']=.75 if d else .35; nasta(); o=[(F.hand(hh,ee,s_),'hud',.0045),(kon(ee,hh,.050,.030),'hud',.007),(veck(kon(ee+(ee-hh)*.35,ee+(hh-ee)*.25,.085,.066),.006,lambda P:np.sin(P[:,0]*60)),'linne',.009)]
        for f,m,st in o: v=nat(f,st); v and natobj(v[0],v[1],m)
    N=Nat(); N.cyl((-.16,.02,1.00),(-.085,.10,.90),.017,'tra',n=8); N.cyl((-.085,.10,.90),(-.045,.145,.853),.009,'jarn',.002,n=6); N.ut()
    # på klossen syns bilden av mamma, spegelvänd som den ska vara
    im=bpy.data.images.load(ROT+'/verktyg/trasnitt/tryck_spegel.png'); m=mat('ljus').copy(); m.name='kloss'; m.pass_index=ID['ljus']; n=m.node_tree; tx=n.nodes.new('ShaderNodeTexImage'); tx.image=im; n.links.new(tx.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']); me=bpy.data.meshes.new('kl'); me.from_pydata([(-.235,-.185,.852),(.235,-.185,.852),(.235,.185,.852),(-.235,.185,.852)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[k],'uv',q) for k,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; o=bpy.data.objects.new('kl',me); me.materials.append(m); o.matrix_world=Matrix.Translation((.02,.02,0))@Matrix.Rotation(math.radians(-8),4,'Z'); o.pass_index=nasta(); bpy.context.collection.objects.link(o)
    ljus((.62,.52,.78),True,7); ljus((-.52,.56,.78),True,6); sol((-3,4,6),1.6); kamera((.0,-.95,1.78),(.0,.10,.80),48)
@scen('s43',himmelton=(.80,.97),mitt=.36)
def s43(t):
    perrong(); bank((.35,.55,0),0,2.3); F=Figur('bonde',sitt(handV=(.27,-.34,.90),handH=(-.27,-.34,.90),armbV=(.8,.3,-.5),armbH=(-.8,.3,-.5),huvud=(0,8,0)),fro=231,hatt='halm',mustasch=1,skagg=1,harmat='vit',skjorta='vit',byxa='mork',mun=.2,byxlangd=.95); figur(F,(1.02,.48,0),-6); tidning((.98,.02,.98),.30,.42,-6,14); figur(gamla(sitt(huvud=(-30,-3,-3),handV=(.10,-.30,.66),handH=(-.14,-.30,.64)),mun=.8,bryn=.007),(-.28,.48,0),-4); korg((-1.0,.30,0),.28,'bland'); hona((-.05,-.75,0),30,'vit',1.3); sol((-3,-7,2.6),2.6); sol((3,-6,2),.8); kamera((.34,-3.1,1.12),(.36,.5,.98),42)
@scen('s44',himmelton=(.74,.98),mitt=.38)
def s44(t):
    perrong(); dx=-4.2*(1-(1-t)**2); lok((11.0+dx,-3.2,-.35),0,1,2); molnrok([(9.85+dx,-3.2,3.7),(10.9+dx,-3.0,4.6),(13.2+dx,-2.8,5.4)],.35,.95,fro=2); figur(gamla(dict(handV=(.16,-.48,1.24),armbV=(.8,.5,-.5),handH=(-.26,-.14,1.0),huvud=(8,-4,0)),mun=1,skala=.98),(.70,-1.0,0),-50); p=M4((.70,-1.0,0),-50,.98)@Vector((.13,-.55,1.30)); N=Nat(); N.ring(p,.060,.028,'ockra',(.3,1,.3),16,8); N.ut(mjuk=True); korg((.55,-.45,0),.27,'bland'); sol((-3,-7,3),2.7); sol((5,-5,2),.7); kamera((-2.7,-3.9,1.5),(2.2,-1.75,1.42),33)
@scen('omslag',900,1280,himmelton=(.55,.98))
def omslag(t):
    mark(vag,y=(-6,80)); kullar(y=70,h=10); N=Nat()
    for y in np.arange(-5,40,.62): N.lada((0,y,.03),(1.15,.11,.05),'tra')
    for x in(-.72,.72): N.lada((x,18,.10),(.045,23,.06),'jarn')
    N.ut(); lok((0,6.2,.10),90,1.0,2); molnrok([(0,5.0,4.3),(.5,5.4,5.4),(.2,6.0,7.2),(1.3,7,9.2)],.45,1.7,fro=3); palm((-4.3,9,0),8.5,1); palm((4.6,11,0),9,2); figur(toma(dict(handV=(.30,-.02,1.0),handH=(-.34,-.1,1.52),armbH=(-1,0,-.6),huvud=(0,-4,0)),skala=.92),(-1.45,1.3,0),165) if 0 else None
    figur(toma(dict(handV=(.16,-.16,1.02),handH=(-.16,-.16,1.02),huvud=(6,-2,0)),skala=.98,mun=.7),(-1.55,.9,0),14); korg((-1.53,.66,.72),.20,'bland'); gras((-5,-1.9),(-1,6),260,(.1,.4),1); gras((1.3,5),(-1,6),300,(.1,.4),2); sol((-4,-5,4),2.6); kamera((-.15,-5.2,1.9),(-.05,4,3.35),54)

# ═════════ Spelens bilder ═════════
import json
from bpy_extras.object_utils import world_to_camera_view as _w2c
def pix(P,w=900,h=1300):
    bpy.context.view_layer.update(); s=bpy.context.scene; q=[_w2c(s,s.camera,Vector(p)) for p in P]; return [[round(a.x*w),round((1-a.y)*h)] for a in q]
def spara(namn,d): json.dump(d,open(ROT+f'/verktyg/trasnitt/matt_{namn}.json','w'))
def koja(plats,vrid=0,s=1,fro=0):   # en hydda av grenar och gräs
    N=Nat(); r=rs(int(fro)+40); b,d,h=1.25*s,1.35*s,1.5*s; n=16
    for sd in(-1,1):
        v=[]
        for i in range(n+1):
            y=-d+2*d*i/n
            for j in range(5): u=j/4; v.append((sd*b*(1-u)*(1+.05*r.uniform(-1,1)),y+.03*r.uniform(-1,1),h*u*(1-.02*r.uniform())+.02*s*math.sin(i*2.1)))
        N.lagg(v,[[i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1][::sd] for i in range(n) for j in range(4)],'halm')
    N.lagg([(-b,d,0),(b,d,0),(0,d,h)],[[1,0,2]],'halm'); N.lagg([(-b*.78,-d+.25*s,0),(b*.78,-d+.25*s,0),(0,-d+.25*s,h*.82)],[[0,1,2]],'svart')
    for sd in(-1,1): N.cyl((sd*b*1.04,-d,0),(-sd*b*.10,-d,h*1.10),.035*s,'tra',n=6)
    return N.ut(plats,vrid)
def snett(ort=9.4,mot=(0,0,0),lut=52): a=math.radians(lut); return kamera((mot[0],mot[1]-60*math.cos(a),mot[2]+60*math.sin(a)),mot,50,ort)
RAL=dict(asu=(-2.5,-6.0),luq=(2.6,-.55),leo=(-2.2,5.6),sjo=(-.15,-3.1),kul=(.35,3.0),lund=(-3.1,.2))
@scen('g_rals',900,1300,ljus=1.25,mitt=.40)
def g_rals(t):
    mark(lambda x,y:.03*np.sin(x*2+1)*np.sin(y*1.6)-.5*np.exp(-(((x+.15)/1.25)**2+((y+3.1)/1.05)**2)**3)-.9*(1/(1+np.exp((x+4.1+.35*np.sin(y*.9)+2.6/(1+np.exp(-(y+1.6)*1.5)))*9))),x=(-9,9),y=(-14,14),n=300,m='ljusmark'); vatten(z=-.26,amp=.012,x=(-9,9),y=(-14,14),m='ljusvatten')
    f=veck(union([ell((.35,3.0,-.2),(1.15,1.0,1.05)),ell((-.35,3.25,-.2),(.8,.7,.75)),ell((1.15,3.2,-.2),(.7,.7,.7))],.4),.05,lambda P:np.sin(P[:,0]*6)*np.sin(P[:,1]*7+P[:,2]*5)); sdfobj(f,'blad',.05)
    for i,(x,y) in enumerate(((-3.1,.2),(-3.6,-.5),(-2.6,-.45),(-3.7,.9),(-2.55,.95))): trad((x,y,0),1.25,i,9,krona=.52)
    for i,(x,y) in enumerate(((3.6,-4.6),(4.0,1.6),(-4.0,3.0),(3.3,5.2),(1.2,-6.6),(-1.2,7.2),(3.9,-7.4),(1.6,.9),(-.9,-.9),(2.0,7.6))): palm((x,y,0),1.9,i,11) if 0 else [setattr(o,'matrix_world',M4((x,y,0),i*40,.27)) for o in palm((0,0,0),6.5,i,12)]
    def by(x,y,n,fro,kyrk=False):
        r=rs(fro)
        for i in range(n): a=6.283*i/n+r.uniform(-.2,.2); d=r.uniform(.55,.85); [setattr(o,'matrix_world',M4((x+math.cos(a)*d*1.15,y+math.sin(a)*d+.25,0),r.uniform(-25,25),.13)) for o in rancho((0,0,0),0,fro=i)]
    def station(x,y,s_=1): N=Nat(); N.lada((0,0,.24),(.52,.20,.24),'vit'); N.lagg([(-.62,-.32,.46),(.62,-.32,.46),(.62,.28,.46),(-.62,.28,.46),(-.5,0,.80),(.5,0,.80)],[[0,1,5,4],[2,3,4,5],[1,2,5,5],[3,0,4,4]],'tegel'); N.lada((0,-.21,.18),(.09,.02,.18),'mork'); N.cyl((.62,-.25,0),(.62,-.25,1.0),.022,'tra',n=6); N.lada((.80,-.25,.90),(.17,.012,.09),'rod'); N.ut((x,y,0),0,s_)
    station(*RAL['asu'],1.15); by(RAL['asu'][0]-.55,RAL['asu'][1]+.75,5,1); [setattr(o,'matrix_world',M4((-3.35,-5.0,0),0,.085)) for o in kyrka((0,0,0))]; station(*RAL['luq']); by(3.1,.35,5,2); station(*RAL['leo']); [setattr(o,'matrix_world',M4((-2.3+(i%2)*1.5,6.6+(i//2)*.55,0),0,.115)) for i in range(4) for o in langhus((0,0,0),0,11,4,2.5,6,'halm','lera',5)]
    sol((-4,-3,5),2.7); snett(9.2,(0,0,0),52); spara('rals',{k:pix([(x,y,0)])[0] for k,(x,y) in RAL.items()})
@scen('g_lok',420,300,sprite=True,ram=False,ljus=1.2)
def g_lok(t): lok((0,0,0),0,1,0); sol((-4,-5,4),3); kamera((.9,-14,3.2),(.95,0,1.75),58)
@scen('g_vagn',360,300,sprite=True,ram=False,ljus=1.2)
def g_vagn(t):
    N=Nat(); x0=0; N.lada((x0,0,.95),(2.35,.85,.08),'mork'); N.lada((x0,0,1.45),(2.3,.84,.45),'rod'); N.lada((x0,0,2.95),(2.5,1.0,.07),'ockra')
    for i in range(7):
        for y in(-.82,.82): N.lada((x0-2.25+4.5*i/6,y,2.35),(.06,.05,.55),'rod')
    for x in(-1.5,1.5):
        for y in(-.66,.66): ekerhjul(N,(x,y,.38),.36,ekrar=8)
    N.ut(); [figur(Figur(['kvinna','bonde','kvinna'][i],sitt(),hatt='halm' if i==1 else '',fro=i+3),(-1.4+i*1.35,0,1.25),0) for i in range(3)]; sol((-4,-5,4),3); kamera((0,-14,3.2),(.1,0,1.75),58)
# maskinrummet: en stående ångmaskin, cylindern överst och vevaxeln längst ner
VEV=dict(c=(.35,.9),r=.36,l=1.15,topp=(.35,2.05))
def rum():
    N=Nat(); [N.lada((-3+.42*i,1.2,2),(.205,.06,2.6),'tra') for i in range(16)]; N.lada((0,0,-.05),(3,1.4,.05),'mork'); [N.lada((0,1.10,z),(3,.05,.09),'mork') for z in(.7,3.6)]; N.lada((0,.2,4.35),(3,1.2,.10),'tra'); [N.lada((-2.2+1.1*i,.2,4.2),(.10,1.2,.12),'tra') for i in range(5)]; N.ut()
@scen('g_maskin',900,1300,himmelton=(.1,.1),mitt=.47,ljus=1.25)
def g_maskin(t):
    rum(); cx,cz=VEV['c']; N=Nat()
    for s in(-1,1): N.lagg([(cx+s*.34,.30,2.72),(cx+s*.50,.30,2.72),(cx+s*.95,.30,.30),(cx+s*.72,.30,.30)],[[0,1,2,3]],'jarn'); N.lada((cx+s*.20,.34,2.05),(.035,.05,.55),'massing'); N.lada((cx+s*.30,.36,1.52),(.14,.05,.04),'jarn')
    N.lada((cx,.35,.28),(1.05,.24,.09),'jarn'); N.svarv((cx,.30,2.72),[(.0,0),(.50,0),(.50,.07),(.42,.09),(.42,.92),(.50,.94),(.50,1.02),(.30,1.10),(0,1.13)],'jarn',34); [N.svarv((cx,.30,2.72+z),[(.428,-.02),(.428,.02)],'massing',34) for z in(.28,.52,.76)]; [N.boll((cx+math.cos(a)*.46,.30+math.sin(a)*.46,3.74),.028,'ljus',5) for a in np.arange(0,6.28,.5)]; N.ror([(cx-.42,.3,3.3),(cx-.75,.35,3.35),(cx-.85,.45,3.75),(-1.35,.5,3.85),(-1.45,.5,3.3)],.075,'massing',12); N.svarv((cx-.72,.28,3.52),[(.03,0),(.03,.10)],'jarn',8); N.ring((cx-.72,.28,3.66),.09,.018,'rod')
    # pannan med eldstaden
    N.lada((-1.50,.55,1.55),(.72,.55,1.45),'jarn'); [N.boll((-2.14+.16*i,-.02,z),.025,'ljus',5) for i in range(9) for z in(.25,1.35,2.9)]; N.svarv((-1.45,-.01,2.35),[(0,0),(.20,0),(.22,.04)],'massing',26,(0,-1,0)); N.svarv((-1.45,-.05,2.35),[(0,.002),(.17,0)],'papper',26,(0,-1,0)); N.lada((-1.41,-.075,2.39),(.012,.006,.08),'svart',rot((0,1,0),40)); N.svarv((-1.45,.55,3.0),[(.24,0),(.24,1.4)],'svart',20)
    N.lada((-1.50,-.03,.88),(.42,.03,.30),'svart'); N.lada((-.98,-.20,.88),(.03,.22,.30),'jarn',rot((0,0,1),-22)); [N.cyl((-2.5+.13*i,-.35-.10*(j%2),.10+.14*j),(-2.5+.13*i,.25,.10+.14*j),.065,'tra',n=8) for j in range(3) for i in range(4-j)]; N.ut()
    sdfobj(union([kon((-1.50+x,-.02,.64),(-1.50+x*1.1,-.04,.72+h),.09,.01) for x,h in((-.28,.22),(-.14,.34),(.0,.26),(.13,.38),(.27,.2))],.05),'eld',.014); lampa((-1.5,-.45,.9),34,.15); lampa((.9,-.9,3.6),26,.1)
    # fönstret (ventilen) uppe till höger
    N=Nat(); N.ring((1.52,1.06,3.0),.30,.055,'massing',(0,1,0)); N.ut(); sdfobj(cyl((1.52,1.10,3.0),(1.52,1.07,3.0),.28),'svart',.03)
    N=Nat(); N.lada((1.42,1.05,2.05),(.42,.03,.30),'tra'); N.ror([(1.15,1.0,1.95),(1.30,1.0,2.18)],.018,'jarn',6); N.ror([(1.45,1.0,1.90),(1.45,1.0,2.2)],.016,'tra',6); N.lada((1.45,1.0,2.22),(.07,.03,.035),'jarn'); N.svarv((1.68,1.0,1.90),[(.06,0),(.06,.12),(.02,.16),(.012,.26)],'massing',12); N.ut()
    sol((-2,-6,4),.55); kamera((.0,-7.6,2.2),(0,0,2.12),61); cx,cz=VEV['c']; q=pix([(cx,0.1,cz),(cx+VEV['r'],0.1,cz),(cx,0.1,cz+VEV['r']+VEV['l']),(-1.5,-.05,.88),(1.52,1.07,3.0),(1.82,1.07,3.0)]); spara('maskin',dict(vev=q[0],rr=q[1][0]-q[0][0],kors=q[2],eld=q[3],ventil=q[4],vr=q[5][0]-q[4][0],mpx=(q[1][0]-q[0][0])/VEV['r']))
def _del(f):
    f(); sol((-2,-6,4),1.6); lampa((-1.5,-2,.9),30,.3); kamera((.0,-7.6,2.2),(0,0,2.12),61)
@scen('g_vevskiva',900,1300,sprite=True,ram=False,mitt=.47,ljus=1.3)
def g_vevskiva(t):
    def f(): N=Nat(); cx,cz=VEV['c']; N.svarv((cx,.18,cz),[(0,0),(.50,0),(.52,.03),(.52,.07),(0,.08)],'jarn',48,(0,-1,0)); N.svarv((cx,.11,cz),[(.10,0),(.10,.10),(0,.11)],'massing',20,(0,-1,0)); N.svarv((cx,.11,cz+VEV['r']),[(.075,0),(.075,.16),(0,.17)],'ljus',18,(0,-1,0)); N.lagg([(cx+.48*math.cos(a),.085,cz+.48*math.sin(a)) for a in np.linspace(math.pi*1.12,math.pi*1.88,14)]+[(cx,.085,cz-.12)],[[i,i+1,14] for i in range(13)],'mork'); [N.ring((cx+math.cos(a)*.26,.085,cz+math.sin(a)*.26),.055,.012,'svart',(0,1,0),14,5) for a in(.2,2.94)]; N.ut()
    _del(f)
@scen('g_stang',900,1300,sprite=True,ram=False,mitt=.44,ljus=1.35)
def g_stang(t):   # rakt upp från vevaxelns mitt + r
    def f(): N=Nat(); cx,cz=VEV['c']; z0=cz+VEV['r']; z1=z0+VEV['l']; N.lagg([(cx-.055,-.06,z0),(cx+.055,-.06,z0),(cx+.038,-.06,z1),(cx-.038,-.06,z1),(cx-.055,.02,z0),(cx+.055,.02,z0),(cx+.038,.02,z1),(cx-.038,.02,z1)],[[0,1,2,3],[1,5,6,2],[4,0,3,7]],'ljus'); N.svarv((cx,.03,z0),[(.05,0),(.135,0),(.135,.12),(.05,.12)],'massing',24,(0,-1,0)); N.svarv((cx,.03,z1),[(.0,0),(.085,0),(.085,.12),(.0,.12)],'massing',20,(0,-1,0)); N.ut()
    _del(f)
@scen('g_kors',900,1300,sprite=True,ram=False,mitt=.44,ljus=1.3)
def g_kors(t):
    def f(): N=Nat(); cx,cz=VEV['c']; z1=cz+VEV['r']+VEV['l']; N.lada((cx,.20,z1),(.175,.12,.12),'jarn'); N.cyl((cx,.20,z1),(cx,.20,z1+.95),.045,'ljus',n=14); N.svarv((cx,.08,z1),[(.05,0),(.05,.05),(0,.05)],'massing',12,(0,-1,0)); [N.lada((cx+s*.185,.20,z1),(.02,.13,.15),'massing') for s in(-1,1)]; N.ut()
    _del(f)
@scen('g_hammare',300,300,sprite=True,ram=False,ljus=1.3)
def g_hammare(t): N=Nat(); N.cyl((.9,0,-.9),(-.2,0,.35),.06,'tra',.05,n=10); N.lada((-.27,0,.42),(.34,.13,.14),'jarn',rot((0,1,0),48)); N.ut(); sol((-3,-5,4),3); kamera((.2,-6,0),(.2,0,-.2),82)
@scen('g_kanna',300,300,sprite=True,ram=False,ljus=1.3)
def g_kanna(t): N=Nat(); N.svarv((.35,0,-.6),[(0,0),(.34,0),(.36,.05),(.30,.42),(.10,.58),(.08,.66),(0,.68)],'massing',26); N.ror([(.18,0,-.10),(-.25,0,.28),(-.62,0,.45),(-.80,0,.40)],[.05,.035,.025,.015],'massing',9); N.ror([(.60,0,-.18),(.88,0,-.1),(.90,0,-.42),(.68,0,-.50)],.03,'massing',8); N.ut(); sol((-3,-5,4),3); kamera((.05,-6,.3),(.05,0,-.05),86)
# bandaget
ARM=dict(a=(-1.25,0,.62),b=(.95,-.02,.66))
def arm(band=None,bara_band=False):
    F=Figur('soldat',dict(),fro=41); a,b=V(*ARM['a']),V(*ARM['b']); 
    if not bara_band:
        nasta(); F.fr=V(0,0,1); F.up=V(0,-1,0); F.p['grepp']=.18; h=b; e=a; fa=union([kon(e,e+(h-e)*.45,.235,.225),kon(e+(h-e)*.4,h,.225,.135),ell(h-V(.02,0,0),(.15,.13,.11))],.10); v=nat(fa,.018); natobj(v[0],v[1],'hud')
        # handen, öppen med handflatan upp
        L=[ell(h+V(.27,-.02,.01),(.23,.20,.095))]+[kon(h+V(.42,y,.01),h+V(.66+.05*k,y*1.18,.05),.052,.046) for k,y in((0,-.15),(1,-.055),(1.1,.045),(.4,.135))]+[kon(h+V(.66+.05*k,y*1.18,.05),h+V(.82+.07*k,y*1.24,.12),.046,.036) for k,y in((0,-.15),(1,-.055),(1.1,.045),(.4,.135))]+[kon(h+V(.10,-.15,.03),h+V(.30,-.31,.08),.062,.050),kon(h+V(.30,-.31,.08),h+V(.44,-.36,.13),.050,.036)]; v=nat(union(L,.055),.014); natobj(v[0],v[1],'hud'); nasta(); v=nat(veck(kon(a-V(.55,0,0),a+V(.10,0,0),.34,.30),.030,lambda P:np.sin(P[:,0]*20+np.sin(P[:,2]*9))),.022); natobj(v[0],v[1],'rod')
    return a,b
@scen('g_band',900,1300,himmelton=(.1,.1),mitt=.44,ljus=1.12)
def g_band(t):
    N=Nat(); N.lada((0,1.9,2.6),(3,.05,3.2),'lera'); N.lada((0,.1,.20),(3,1.5,.06),'tra'); [N.lada((0,-.85+.34*i,.262),(3,.165,.012),'tra') for i in range(8)]; N.ut(); sdfobj(veck(lada((0,0,.34),(1.9,.62,.075),.05),.018,lambda P:np.sin(P[:,0]*9+np.sin(P[:,1]*5))*np.sin(P[:,1]*8)),'linne',.026); a,b=arm(); d=b-a
    nasta(); f=snitt(veck(kon(a+d*.30,a+d*.74,.245,.205),.014,lambda P:np.sin(P[:,0]*26+P[:,2]*9)),union([lada(a+d*.52+V(0,-.05,.10),(.30,.30,.25),.05)],0),.03); v=nat(f,.016); natobj(v[0],v[1],'sten')
    ljus((-1.35,1.05,.25),True,30); rulle((1.15,.85,.27),25,2.4,.2); sol((-3,-4,6),1.9); kamera((.34,-3.9,4.6),(.34,.15,1.06),53); k=[a+d*(.27+.115*i) for i in range(5)]; spara('band',dict(mitt=pix([a+d*.5])[0],band=pix(k),over=pix([a+d*.5+V(0,.0,.24)])[0]))
def _band(i):
    a,b=V(*ARM['a']),V(*ARM['b']); d=b-a; u=.27+.115*i; p,q=a+d*(u-.072)+V(0,0,.0),a+d*(u+.072); r0=.262-.030*max(0,i-1)*.9; tilt=rot((0,0,1),9); m=(p+q)/2; p,q=m+tilt@(p-m),m+tilt@(q-m); nasta(); f=veck(cyl(p,q,r0,r0-.016,.012),.006,lambda P:np.sin(P[:,0]*95)); v=nat(f,.013); natobj(v[0],v[1],'linne'); sol((-3,-4,6),1.9); kamera((.34,-3.9,4.6),(.34,.15,1.06),53)
for _i in range(5): scen(f'g_band{_i}',900,1300,sprite=True,ram=False,mitt=.44,ljus=1.12)((lambda i:lambda t:_band(i))(_i))
def ramon(lugn):
    F=ciri(dict(huvud=(18,6 if lugn else -4,-10 if lugn else 4),vrid=10),hatt='',fro=41,mun=1.0 if lugn else -1.2,sorg=0 if lugn else 1.4,bryn=.0 if lugn else .004,oppen=0); figur(F,(0,0,0),12); sol((-3,-6,3),2.6); sol((4,-4,2),.7); kamera((0,-2.2,1.55),(0,0,1.50),92)
scen('g_ramon0',420,420,sprite=True,ram=False,mitt=.42)(lambda t:ramon(False)); scen('g_ramon1',420,420,sprite=True,ram=False,mitt=.42)(lambda t:ramon(True))
# lägret och vattnet
LAG=dict(brunn=(-.55,-.9),vad=(-2.9,5.0),lagun=(3.25,2.6),s1=(2.5,-3.0),s2=(-2.9,-4.0),s3=(-3.1,1.3),f1=(.3,5.3),f2=(2.7,5.9),f3=(1.6,.9))
STIG={'s1':('brunn',[(2.5,-3.0),(1.7,-3.5),(.9,-2.7),(.3,-2.2),(-.2,-1.5),(-.55,-.9)]),'s2':('brunn',[(-2.9,-4.0),(-1.9,-4.4),(-1.3,-3.5),(-1.5,-2.4),(-1.0,-1.6),(-.55,-.9)]),'s3':('brunn',[(-3.1,1.3),(-2.4,.5),(-2.6,-.5),(-1.6,-.5),(-.55,-.9)]),'f1':('vad',[(.3,5.3),(-.8,4.6),(-1.9,5.3),(-2.9,5.0)]),'f2':('lagun',[(2.7,5.9),(3.5,4.9),(2.9,3.8),(3.25,2.6)]),'f3':('lagun',[(1.6,.9),(2.4,1.6),(3.25,2.6)])}
def mjuk(P,n=12):
    P=[np.array(p,float) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; ut=[]
    for i in range(1,len(P)-2):
        for k in range(n): t=k/n; a,b,c,d=P[i-1:i+3]; ut.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return ut+[P[-2]]
@scen('g_lager',900,1300,ljus=1.25,mitt=.40)
def g_lager(t):
    pts={k:mjuk(v[1]) for k,v in STIG.items()}; fl=np.concatenate([np.array(p) for p in pts.values()])
    alv=mjuk([(-9,7.6),(-5,6.6),(-3.2,5.7),(-1.6,6.9),(.6,7.4),(3,8.6),(7,8.4)],30); alv=np.array(alv)
    def hojd(x,y):
        q=np.stack([x.ravel(),y.ravel()],1); d=np.full(len(q),9.); 
        for p in alv[::3]: d=np.minimum(d,np.hypot(*(q-p).T))
        z=-.45*np.exp(-(d/.55)**4); z-=.45*np.exp(-((np.hypot((q[:,0]-3.9)/1.15,(q[:,1]-2.6)/.85))**6)); return (z.reshape(x.shape))+.02*np.sin(x*3)*np.sin(y*2.6)
    mark(hojd,x=(-9,9),y=(-14,14),n=320,m='ljusmark'); vatten(z=-.2,amp=.012,x=(-9,9),y=(-14,14),m='ljusvatten')
    for k,p in pts.items():
        P=np.array(p); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; n_=np.stack([-T[:,1],T[:,0]],1)*.13; N=Nat(); N.lagg([q for a,b in zip(P,n_) for q in((a[0]+b[0],a[1]+b[1],.035),(a[0]-b[0],a[1]-b[1],.035))],[[2*i,2*i+1,2*i+3,2*i+2] for i in range(len(P)-1)],'papper'); N.ut()
    for k in('s1','s2','s3','f1','f2','f3'): x,y=LAG[k]; [koja((x+dx,y+dy+.25,0),v,.46,dy*9) for dx,dy,v in((-.58,.25,12),(.52,.30,-10),(0,.95,0))]; N=Nat(); N.cyl((x+.05,y+.35,0),(x+.05,y+.35,1.35),.022,'tra',n=6); N.ut()
    [setattr(o,'matrix_world',M4((-.55,-.80,0),0,.62)) for o in brunn((0,0,0))]
    for i,(x,y) in enumerate(((-4.1,-1.6),(3.9,-.9),(.4,-5.2),(-.6,2.6),(4.1,-5.3),(-4.2,-6.0),(-1.0,.9),(3.8,-6.9),(-2.2,-6.9),(.9,3.4),(1.0,-7.0))): [setattr(o,'matrix_world',M4((x,y,0),i*40,.27)) for o in palm((0,0,0),6.5,i,12)]
    langhus((0,0,0),0) if 0 else None; sol((-4,-3,5),2.7); snett(9.2,(0,0,0),52); spara('lager',dict(punkt={k:pix([(x,y,0)])[0] for k,(x,y) in LAG.items()},stig={k:dict(till=STIG[k][0],p=pix([(a[0],a[1],.04) for a in p[::4]+[p[-1]]])) for k,p in pts.items()}))
@scen('g_lock',260,200,sprite=True,ram=False,ljus=1.2)
def g_lock(t): N=Nat(); N.svarv((0,0,0),[(0,0),(.82,0),(.82,.08),(0,.08)],'tra',30); N.lada((0,0,.11),(.08,.55,.04),'mork'); N.ut(); sol((-4,-3,5),2.7); snett(1.9,(0,0,0),52)
# trossen
@scen('g_natt',900,1300,himmelton=(.02,.10),mitt=.51)
def g_natt(t):
    vatten(t=0,amp=.05,y=(-2,120)); kullar(y=90,h=6,m='svart'); N=Nat(); N.lada((0,-.2,-.1),(12,1.5,.72),'lera'); N.ut(); [kanon((x,.15,.62),90,.9) for x in(-2.6,2.5)]; 
    for x,v,i in((-1.5,160,0),(3.4,200,1)): figur(ciri(dict(handV=(.25,-.2,1.1),handH=(-.2,-.25,1.2)),fro=8+i),(x,-.3,.62),v)
    N=Nat(); [N.cyl((x,-.9,.6),(x+.1,-.9,1.35),.10,'tegel',n=10) for x in np.arange(-5,5,.42)]; N.ut(); sol((9,30,16),1.0); sol((-3,-5,5),.5); lampa((-.2,-1.6,2.0),60,.2); kamera((0,-7.0,4.9),(0,10,3.55),34)
def _skepp(vad):
    if vad in('par','pansar'): pansar((0,0,0),180,1)
    if vad in('par','monitor'): monitor((-.8 if vad=='par' else 0,-3.6 if vad=='par' else 0,0),180,1)
    sol((9,18,14),1.3); sol((-3,-6,5),1.5); kamera((0,-30,9.5),(0,-1.2,1.35),62)
for _n in('pansar','monitor'): scen('g_'+_n,900,420,sprite=True,ram=False,mitt=.46)((lambda v:lambda t:_skepp(v))(_n))
# festen
ELDAR=[(-2.7,-4.2),(1.5,-4.6),(3.1,-1.9),(-3.0,-.8),(.1,-1.6),(2.2,1.2)]
@scen('g_fast',900,1300,mitt=.52,ljus=.95)
def g_fast(t):
    mark(lambda x,y:.03*np.sin(x*2)*np.sin(y*1.7)-1.2/(1+np.exp(-(y-4.6-.35*np.sin(x*.8))*6)),x=(-9,9),y=(-14,14),n=300); vatten(z=-.5,amp=.02,x=(-9,9),y=(3.4,16)); [setattr(o,'matrix_world',M4((-.6,2.3,0),0,.16)) for o in kyrka((0,0,0),0,True)]
    N=Nat()
    for a,b in(((-4.3,3.4),(-4.3,-6.3)),((-4.3,-6.3),(4.3,-6.3)),((4.3,-6.3),(4.3,3.4))): a,b=np.array(a),np.array(b); L=np.linalg.norm(b-a); k=int(L/.5); [N.lada((*(a+(b-a)*(i+.5)/k),.18),(.27,.27,.20+.05*(i%2)),'lera') for i in range(k)]
    N.ut(); [setattr(o,'matrix_world',M4((x,y,0),v,.15)) for x,y,v in((-1.6,-3.0,8),(3.0,-3.6,-6),(-3.4,1.2,0),(1.1,.1,4),(-.9,-5.4,0)) for o in langhus((0,0,0),0,9,3.5,2.4,5,'halm','lera',4)]; [setattr(o,'matrix_world',M4((x,y,0),i*50,.25)) for i,(x,y) in enumerate(((3.7,2.6),(-3.7,2.8),(-1.9,-.4))) for o in palm((0,0,0),6.5,i,12)]
    N=Nat()
    for x,y in ELDAR:
        for i in range(8): a=i*.785; N.boll((x+math.cos(a)*.24,y+math.sin(a)*.24,.05),.075,'sten',5)
    N.ut(); [lampa((x,y-.1,.45),9,.15) for x,y in ELDAR]; sol((4,6,9),.55); snett(9.2,(0,0,0),52); spara('fast',dict(eldar=pix([(x,y,.0) for x,y in ELDAR]),strand=pix([(-3.4,4.2,-.3),(3.6,4.2,-.3),(3.2,8.2,-.3),(-3,8.2,-.3)]),torg=pix([(-.6,-2.9,0)])[0]))
def _eld(i):
    r=rs(i*7+1); L=[]
    for k in range(8): a=r.uniform(0,6.28); d=r.uniform(0,.22); h=r.uniform(.45,1.15)*(1-.8*d); b=np.array([math.cos(a)*d,math.sin(a)*d,.05]); m=b+np.array([r.uniform(-.12,.12),0,h*.55]); e=b+np.array([r.uniform(-.18,.18),0,h]); L+=[kon(b,m,.12,.09),kon(m,e,.09,.008)]
    N=Nat(); [N.cyl((math.cos(a)*.42,math.sin(a)*.3,.03),(-math.cos(a)*.1,-math.sin(a)*.1,.16),.055,'tra',n=7) for a in(.3,1.5,2.8,4.0,5.2)]; N.ut(); sdfobj(union(L,.05),'eld',.018); sol((-3,-5,4),2); kamera((0,-6,1.0),(0,0,.55),110)
for _i in range(3): scen(f'g_eld{_i}',220,300,sprite=True,ram=False)((lambda i:lambda t:_eld(i))(_i))
def _mus(i):
    P=[dict(handV=(.14,-.30,1.02),handH=(-.14,-.30,1.10)),dict(handV=(.06,-.34,1.50),handH=(-.05,-.30,1.48)),dict(handV=(.34,-.18,1.18),handH=(-.10,-.22,1.02))][i]; figur(ciri(P,fro=60+i,hatt='kepi' if i!=1 else ''),(0,0,0),[18,-10,8][i])
    if i==0: trumma((.02,-.36,.62),.20,.26,18)
    if i==1: N=Nat(); N.ror([(0,-.15,1.52),(0,-.45,1.50),(.02,-.70,1.46)],[.012,.03,.09],'massing',12); N.ut()
    if i==2: f=union([ell((-.06,-.20,.98),(.14,.05,.16)),ell((.04,-.19,1.10),(.10,.045,.11))],.03); sdfobj(f,'tra',.012); N=Nat(); N.cyl((.06,-.20,1.14),(.36,-.20,1.36),.02,'tra',n=7); N.ut()
    sol((-3,-5,4),2.4); kamera((0,-7,1.3),(0,0,.86),108)
for _i in range(3): scen(f'g_mus{_i}',260,420,sprite=True,ram=False)((lambda i:lambda t:_mus(i))(_i))
@scen('g_kanot',420,200,sprite=True,ram=False,ljus=1.1)
def g_kanot(t):
    kanot((0,0,0),0,1); 
    for j,(u,ty) in enumerate(((-2.1,'s'),(-.8,'k'),(.2,'b'),(1.1,'k'),(2.1,'s'))):
        if ty=='s': figur(ciri(sitt(hoft=(0,0,.28),fotV=(.14,-.5,.02),fotH=(-.14,-.5,.02),handV=(.34,-.38,.72),handH=(.16,-.22,1.08),lut=-10),fro=140+j,hatt='kepi' if j else ''),(u,0,.06),-90)
        elif ty=='b': figur(pablo(sitt(hoft=(0,0,.22)),skala=.66,fro=150),(u,0,.06),-60)
        else: figur(Figur('kvinna',sitt(hoft=(0,0,.24),fotV=(.12,-.42,0),fotH=(-.12,-.42,0)),fro=155+j,sitter=1,sjal=1,sjalmat='mork',skala=.95),(u,0,.06),-70)
    sol((-3,-5,4),2); kamera((0,-16,7),(0,0,.45),82)
# torget
def torgbild(ren):      # stampad röd jord under gräset, med kvastens bågar
    mark(lambda x,y:.012*np.sin(x*3)*np.sin(y*3),x=(-9,9),y=(-14,14),n=200,m='jord' if ren else 'mark'); N=Nat(); r=rs(4)
    if ren:
        for j in range(-9,5):
            for i in range(-3,4):
                cx,cy,a0=i*1.55+(j%2)*.75+r.uniform(-.2,.2),j*1.05+r.uniform(-.15,.15),r.uniform(-.75,.95)
                if r.uniform()<.34: continue
                for k in range(5):
                    R0=.52+.13*k; a=np.linspace(a0+r.uniform(0,.25),a0+1.9+r.uniform(0,.5),9); N.ror([(cx+math.cos(q)*R0,cy+math.sin(q)*R0*.8,.022) for q in a],[.004]+[.014]*7+[.004],'mork',5)
        for _ in range(26): x,y=r.uniform(-4.2,4.2),r.uniform(-8.5,4); N.boll((x,y,.02),r.uniform(.025,.05),'sten',5)
        N.ut()
    else: gras((-5,5),(-9,4.6),2600,(.18,.75),3,'blad',bredd=.028); gras((-5,5),(-9,4.6),1300,(.1,.4),5,'ockra',bredd=.03)
    [setattr(o,'matrix_world',M4((x,y,0),0,.42)) for x,y in((-2.6,6.4),(2.9,6.5)) for o in langhus((0,0,0),0,12,4,3.3,7)]; [setattr(o,'matrix_world',M4((.1,8.2,0),0,.30)) for o in kyrka((0,0,0))]; sol((-4,-3,5),2.6); snett(9.2,(0,0,0),52)
scen('g_torg0',900,1300,ljus=1.15,mitt=.42)(lambda t:torgbild(False)); scen('g_torg1',900,1300,ljus=1.35,mitt=.36)(lambda t:torgbild(True))
def _kv(i):
    if i<4: F=Figur(['kvinna','gumma','kvinna','kvinna'][i],knas(hoft=(0,0,.24),handV=(.22,-.36,.45),handH=(-.20,-.32,.5),huvud=([8,-10,14,-6][i],0,0)),fro=200+i*3,sitter=1,sjal=i==1,kjol=['vit','mork','rod','vit'][i],hud=['hud','hud2','hud3','hud'][i],mun=.6); figur(F,(0,0,0),[10,-12,6,-16][i]); korg((.0,-.72,0),.30,'apelsin' if i%2 else 'bland',fro=i)
    else: figur(Figur('bonde',dict(handV=(.42,-.25,1.28),armbV=(.8,.4,-.6),handH=(-.40,-.25,1.28),armbH=(-.8,.4,-.6),huvud=(0,8,4)),fro=212,hatt='halm',mustasch=1,mun=-1.0,bryn=.008),(0,0,0),-20)
    sol((-4,-3,5),2.6); kamera((0,-7,4.2),(0,-.25,.42 if i<4 else .9),95 if i<4 else 84)
for _i in range(5): scen(f'g_kv{_i}',300,300 if _i<4 else 430,sprite=True,ram=False,ljus=1.15)((lambda i:lambda t:_kv(i))(_i))
@scen('g_kvast',240,420,sprite=True,ram=False,ljus=1.2)
def g_kvast(t): kvast((.55,0,1.55),(0,0,.25)); sol((-4,-5,4),2.8); kamera((.15,-7,.9),(.15,0,.70),88)

@scen('g_hand',300,420,sprite=True,ram=False,ljus=1.25)
def g_hand(t):   # handen som visar: pekfingret rakt upp, spetsen nära bildens överkant
    V3=lambda *a:V(*a); k=lambda a,b,r0,r1:kon(V3(*a),V3(*b),r0,r1)
    L=[ell(V3(.05,0,-.05),(.33,.17,.36)),k((-.17,-.02,.20),(-.20,-.06,.62),.098,.086),k((-.20,-.06,.62),(-.20,-.04,1.02),.086,.066)]
    for i,x in enumerate((.02,.20,.35)): z=.26-.05*i; L+=[k((x,-.02,z),(x+.005,-.20,z+.13),.100-.006*i,.094-.006*i),k((x+.005,-.20,z+.13),(x-.01,-.26,z-.14),.092-.006*i,.080-.006*i)]
    L+=[k((-.22,-.06,-.12),(-.36,-.20,.14),.100,.086),k((-.36,-.20,.14),(-.20,-.30,.30),.084,.066),k((.06,0,-.30),(.10,.02,-.72),.19,.20)]
    nasta(); v=nat(union(L,.035),.012); natobj(v[0],v[1],'hud'); nasta(); v=nat(veck(k((.09,.02,-.62),(.16,.05,-1.4),.27,.34),.02,lambda P:np.sin(P[:,2]*16+np.sin(P[:,0]*7))),.016); natobj(v[0],v[1],'vit')
    sol((-3,-5,4),2.6); kamera((.05,-7,.3),(.03,0,-.06),122)

@scen('prov_hona',500,400)
def prov_hona(t): mark(vag); hona((0,0,0),200,'vit',1.2); hona((.6,.2,0),20,'ockra',1.2); sol((-4,-4,5),2.6); kamera((.25,-2.0,.5),(.25,0,.24),50)
