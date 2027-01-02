"""Allt i bokens värld utom människorna. Varje funktion ställer ut något i scenen. Mått i meter, markplan z=0."""
import numpy as np,math,bpy
from scen import *
from sdf import *
rs=lambda f:np.random.default_rng(f)
def M4(plats=(0,0,0),vrid=0,skala=1,lut=(0,0)):
    return Matrix.Translation(plats)@Matrix.Rotation(math.radians(vrid),4,'Z')@Matrix.Rotation(math.radians(lut[0]),4,'X')@Matrix.Rotation(math.radians(lut[1]),4,'Y')@Matrix.Scale(skala,4)
class Nat:
    """samlar ytor per material och ställer ut dem som ett föremål"""
    def __init__(s): s.d={}
    def lagg(s,v,f,m):
        v=np.asarray(v,np.float32).reshape(-1,3); f=np.asarray(f,np.int32); L=s.d.setdefault((m,f.shape[1]),[[],[],0]); L[0].append(v); L[1].append(f+L[2]); L[2]+=len(v); return s
    def lada(s,c,h,m,R=None):
        c,h=np.array(c,float),np.array(h,float); q=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*h
        if R is not None: q=q@np.asarray(R).T
        return s.lagg(q+c,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],m)
    def ror(s,P,r,m,n=10,lock=True):       # rör längs punkter, r tal eller lista
        P=np.array(P,float); k=len(P); r=np.ones(k)*r if np.isscalar(r) else np.array(r,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; a=np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([1.,0,0]); V_=[]
        for i in range(k):
            x=np.cross(a,T[i]); x/=np.linalg.norm(x)+1e-9; y=np.cross(T[i],x); a=np.cross(T[i],x)*0+a; th=np.linspace(0,2*np.pi,n,endpoint=False); V_.append(P[i]+r[i]*(np.cos(th)[:,None]*x+np.sin(th)[:,None]*y))
        v=np.concatenate(V_); f=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(k-1) for j in range(n)]; s.lagg(v,f,m)
        if lock:
            for i,o in((0,-1),(k-1,1)):
                c=len(V_[i]); s.lagg(np.concatenate([V_[i],[P[i]]]),[[j,(j+1)%c,c] if o>0 else [(j+1)%c,j,c] for j in range(c)],m)
        return s
    def cyl(s,a,b,r,m,r2=None,n=20): return s.ror([a,b],[r,r if r2 is None else r2],m,n)
    def svarv(s,c,prof,m,n=28,ax=(0,0,1)):   # prof: [(radie,höjd)]
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); a=np.array([1.,0,0]) if abs(ax[0])<.9 else np.array([0,1.,0]); x=np.cross(ax,a); x/=np.linalg.norm(x); y=np.cross(ax,x); th=np.linspace(0,2*np.pi,n,endpoint=False); v=np.concatenate([np.array(c)+ax*h+r*(np.cos(th)[:,None]*x+np.sin(th)[:,None]*y) for r,h in prof]); k=len(prof)
        return s.lagg(v,[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(k-1) for j in range(n)],m)
    def boll(s,c,r,m,n=12):
        r=np.ones(3)*r if np.isscalar(r) else np.array(r,float); u=np.linspace(0,np.pi,n); w=np.linspace(0,2*np.pi,2*n,endpoint=False); v=np.array([[math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a)] for a in u for b in w])*r+np.array(c); k=2*n
        return s.lagg(v,[[i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k] for i in range(n-1) for j in range(k)],m)
    def ring(s,c,R_,r,m,ax=(0,0,1),n=32,k=8):
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); a=np.array([1.,0,0]) if abs(ax[0])<.9 else np.array([0,1.,0]); x=np.cross(ax,a); x/=np.linalg.norm(x); y=np.cross(ax,x); v=[]
        for i in range(n):
            t=2*np.pi*i/n; d=np.cos(t)*x+np.sin(t)*y
            for j in range(k): p=2*np.pi*j/k; v.append(np.array(c)+d*(R_+r*np.cos(p))+ax*r*np.sin(p))
        return s.lagg(v,[[i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k] for i in range(n) for j in range(k)],m)
    def ut(s,plats=(0,0,0),vrid=0,skala=1,mjuk=False,lut=(0,0),nr=None,namn='p'):
        if nr is None: nasta()
        o=[]; M=M4(plats,vrid,skala,lut)
        for (m,k),(v,f,_) in s.d.items():
            q=natobj(np.concatenate(v),np.concatenate(f),m,namn,mjuk,nr); q.matrix_world=M; o.append(q)
        return o
# ---------- mark, vatten, växter ----------
def mark(fn=None,x=(-30,30),y=(-6,80),n=160,m='mark',z=0,nr=900):
    X=np.linspace(*x,n); t=np.linspace(0,1,n)**2.2; Y=y[0]+(y[1]-y[0])*t; XX,YY=np.meshgrid(X,Y); Z=np.zeros_like(XX)+z if fn is None else fn(XX,YY)+z; v=np.stack([XX,YY,Z],-1).reshape(-1,3); i=np.arange(n-1)[:,None]*n+np.arange(n-1); i=i.ravel(); return natobj(v,np.stack([i,i+1,i+n+1,i+n],1),m,'mark',True,nr)
def vatten(z=0,x=(-60,60),y=(-6,160),n=220,t=0,amp=.05,m='vatten',nr=901):
    f=lambda X,Y:amp*(np.sin(Y*1.3+np.sin(X*.35+t*6.283)*1.5+t*6.283)+.6*np.sin(Y*2.9-X*.5-t*12.566)+.4*np.sin(X*1.7+Y*.8+t*6.283)); return mark(f,x,y,n,m,z,nr)
def kullar(z=0,y=60,h=7,fro=1,m='blad',x=(-80,80),nr=902):
    r=rs(fro); k=[(r.uniform(*x),r.uniform(.3,1)*h,r.uniform(9,24)) for _ in range(11)]; X=np.linspace(*x,260); H=sum(a*np.exp(-((X-c)/w)**2) for c,a,w in k)*.6+.5; v=np.concatenate([np.stack([X,np.full_like(X,y),np.full_like(X,z-2)],1),np.stack([X,np.full_like(X,y+.1),z+H*.6],1),np.stack([X,np.full_like(X,y+h*1.5),z+H],1)]); n=260; i=np.arange(n-1); return natobj(v,np.concatenate([np.stack([i,i+1,i+n+1,i+n],1),np.stack([i+n,i+n+1,i+2*n+1,i+2*n],1)]),m,'kullar',True,nr)
def palm(plats,h=6,fro=0,blad=15,m='blad',vind=0):
    r=rs(fro+50); N=Nat(); lu=r.uniform(-.5,.5)*h*.10; P=[(lu*(u**2),0,h*u) for u in np.linspace(0,1,10)]; N.ror(P,[.14-.05*u for u in np.linspace(0,1,10)],'tra',8); T=np.array(P[-1]); L=h*.0+1.9
    for i in range(blad):
        a=i*2.399+r.uniform(-.2,.2); lyft=r.uniform(-.2,1.1); d=np.array([math.cos(a),math.sin(a),0]); s_=np.array([-math.sin(a),math.cos(a),0]); q=[T+d*(L*u)*(.9)+np.array([vind*u*u*.5,0,(lyft*u-(.95+lyft*.55)*u*u)*L*.62]) for u in np.linspace(0,1,12)]
        N.ror(q,[.03*(1-u*.8) for u in np.linspace(0,1,12)],m,4)
        for j in range(1,12):
            w=.50*math.sin(math.pi*min(1,(j+1.2)/12.5))+.10; t=(q[j]-q[j-1]); t/=np.linalg.norm(t)
            for sd in(-1,1):
                e=q[j]+s_*sd*w+t*.26+np.array([0,0,-.34*w-.08]); b=t*.075; N.lagg([q[j]-b,q[j]+b,e],[[0,1,2]],m)
    return N.ut(plats,r.uniform(0,360),namn='palm')
def trad(plats,h=3.2,fro=0,frukt=18,m='blad',krona=1.25):
    r=rs(fro+90); L=[]; c=np.array([0,0,h*.68])
    for i in range(13): a=r.uniform(0,6.28); b=r.uniform(-.5,1); L.append(ell(c+np.array([math.cos(a)*krona*.55,math.sin(a)*krona*.55,b*krona*.55]),np.array([1,1,.85])*r.uniform(.42,.68)*krona))
    f=veck(union(L,.12),.10,lambda P:np.sin(P[:,0]*9+fro)*np.sin(P[:,1]*9.7)*np.sin(P[:,2]*10.3)); nasta(); v=nat(f,.055); o=[natobj(v[0],v[1],m)]; N=Nat(); N.ror([(0,0,0),(.05,0,h*.25),(-.03,0,h*.5)],[.13,.10,.08],'tra',8)
    for i in range(frukt):
        k=v[0][r.integers(len(v[0]))]; N.boll(k,.072,'orange',6)
    n=N.ut(nr=None,mjuk=True); M=M4(plats,r.uniform(0,360))
    for q in o+n: q.matrix_world=M
    return o+n
def gras(x,y,n=2500,h=(.15,.45),fro=0,m='blad',fn=None,vind=0,t=0,bredd=.02,nr=903):
    r=rs(fro+7); X=r.uniform(*x,n); Y=r.uniform(*y,n); Z=np.zeros(n) if fn is None else fn(X,Y); H=r.uniform(*h,n); a=r.uniform(0,6.28,n); bo=r.uniform(.1,.5,n)*H; v_=vind*H*(.5+.5*np.sin(t*6.283+X*.9+Y*.5)); b=np.stack([X,Y,Z],1); w=np.stack([np.cos(a),np.sin(a)*.4,np.zeros(n)],1)*bredd; d=np.stack([np.cos(a+1)*bo+v_,np.sin(a+1)*bo*.5,np.zeros(n)],1); k=b+d*.35+np.stack([0*H,0*H,H*.6],1); e=b+d+np.stack([0*H,0*H,H],1); V_=np.stack([b-w,b+w,k-w*.7,k+w*.7,e],1).reshape(-1,3); i=np.arange(n)[:,None]*5; N=Nat(); N.lagg(V_,i+np.array([[0,1,3,2]]),m); N.lagg(V_,i+np.array([[2,3,4]]),m); return N.ut(nr=nr)
def molnrok(P,r0,r1,m='rok',fro=0,n=9,nr=None):
    r=rs(fro); L=[]
    P=np.array(P,float); u=np.linspace(0,1,n); Q=np.stack([np.interp(u,np.linspace(0,1,len(P)),P[:,i]) for i in range(3)],1)
    for i,q in enumerate(Q): R_=r0+(r1-r0)*u[i]; L.append(ell(q+r.uniform(-.3,.3,3)*R_,(R_*1.15,R_*.8,R_*.85)))
    f=veck(union(L,r1*.25),r1*.10,lambda P:np.sin(P[:,0]*3.3/r1+1)*np.sin(P[:,2]*3.7/r1)); return sdfobj(f,m,max(.03,r1/9))
# ---------- hus ----------
def rancho(plats,vrid=0,b=4.2,d=3.0,h=2.0,fro=0):
    N=Nat(); N.lada((0,0,h/2),(b/2,d/2,h/2),'lera'); N.lada((-.5,-d/2-.01,.85),(.42,.02,.85),'mork'); N.lada((1.1,-d/2-.01,1.15),(.28,.02,.25),'mork'); t=h+1.5; o=.55
    a=[(-b/2-o,-d/2-o,h-.12),(b/2+o,-d/2-o,h-.12),(b/2+o,d/2+o,h-.12),(-b/2-o,d/2+o,h-.12),(-b/2+.5,0,t),(b/2-.5,0,t)]; r=rs(fro); n=26
    def yta(p,q,s,u):
        p,q,s,u=map(lambda k:np.array(k,float),(p,q,s,u)); v=[]
        for i in range(n+1):
            A=p+(q-p)*i/n; B=u+(s-u)*i/n; l=r.uniform(-.10,.10)
            for j in range(7): w=j/6; c=A+(B-A)*w; c=c+np.array([0,0,.05*np.sin(i*2.2)*(1-w*.3)]); v.append(c-(B-A)*(l if j==0 else 0)*.3)
        N.lagg(v,[[i*7+j,(i+1)*7+j,(i+1)*7+j+1,i*7+j+1] for i in range(n) for j in range(6)],'halm')
    yta(a[0],a[1],a[5],a[4]); yta(a[2],a[3],a[4],a[5]); yta(a[1],a[2],a[5],a[5]); yta(a[3],a[0],a[4],a[4])
    for x in(-b/2-.3,0,b/2+.3): N.cyl((x,-d/2-.45,0),(x,-d/2-.45,h-.05),.05,'tra',n=8)
    return N.ut(plats,vrid)
def langhus(plats,vrid=0,b=12,d=4,h=3.2,pelare=7,tak='tegel',vagg='vit',dorrar=4):
    N=Nat(); N.lada((0,0,h/2),(b/2,d/2,h/2),vagg); n=40; y0,y1=-d/2-1.5,d/2+.4
    for s in(-1,1):
        v=[]
        for i in range(n+1):
            x=-b/2-.3+(b+.6)*i/n
            for j in range(5): w=j/4; yy=(y0 if s<0 else y1)*(1-w)+0*w; v.append((x,yy,h-.1+(1.5)*w+.05*math.sin(i*math.pi)))
        v=np.array(v); v[:,2]+=.045*np.sin(np.arange(len(v))//5*math.pi/1.0+.5); N.lagg(v,[[i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1][::s] for i in range(n) for j in range(4)],tak)
    for s in(-1,1): N.lagg([(s*b/2,-d/2,h),(s*b/2,d/2,h),(s*b/2,0,h+1.4)],[[0,1,2]],vagg)
    for i in range(pelare): x=-b/2+.1+(b-.2)*i/(pelare-1); N.cyl((x,-d/2-1.35,0),(x,-d/2-1.35,h-.15),.13,vagg,n=12)
    for i in range(dorrar): x=-b/2+b*(i+.5)/dorrar; N.lada((x,-d/2-.01,1.15),(.48,.03,1.15),'mork')
    N.lada((0,-d/2-.75,.06),(b/2+.2,.85,.06),'sten'); return N.ut(plats,vrid)
def kyrka(plats,vrid=0,ruin=False,skala=1):
    N=Nat(); N.lada((0,3,3),(3.4,5,3),'vit')
    def torn(x,y,h,b=.95):
        k=h*(.62 if ruin and x!=0 else 1); N.lada((x,y,k/2),(b,b,k/2),'vit'); 
        for z in np.arange(1.6,k-.6,2.2):
            for s in(-1,1): N.lada((x+s*b*.45,y-b-.01,z+.3),(.20,.03,.55),'mork')
        N.lada((x,y,k-.1),(b+.12,b+.12,.10),'vit')
        if not(ruin and x!=0): N.svarv((x,y,k),[(b*.85,0),(b*.9,.35),(b*.62,1.0),(b*.20,1.6),(.05,2.3)],'bla'); N.lada((x,y,k+2.6),(.04,.04,.35),'svart'); N.lada((x,y,k+2.7),(.20,.04,.04),'svart')
        else: N.lada((x-.4,y,k+.3),(.35,.8,.3),'vit',rot((0,1,0),14))
    torn(-3.2,-2.2,8.5); torn(3.2,-2.2,8.5); torn(0,-2.4,10.5,1.1)
    for i in range(8): x=-4.0+8*i/7; N.cyl((x,-3.9,0),(x,-3.9,3.3),.16,'vit',n=12)
    N.lada((0,-3.7,3.45),(4.3,.5,.16),'vit'); N.lada((0,-2.0,2.2),(.6,1.6,1.3),'mork'); 
    if not ruin: N.lagg([(-3.6,-2,6),(3.6,-2,6),(3.6,8,6),(-3.6,8,6),(0,-2,7.6),(0,8,7.6)],[[0,1,4,4],[1,2,5,4],[2,3,5,5],[3,0,4,5]],'tegel')
    return N.ut(plats,vrid,skala)
def tunntalt(plats,vrid=0,s=1,m='linne'):
    N=Nat(); b,d,h=1.15*s,1.5*s,1.55*s; k=8; v=[]
    for i in range(k+1):
        y=-d+2*d*i/k; sag=.06*math.sin(math.pi*i/k)*s
        for x,z in((-b,0),(-b*.52,h*.5-.05*s),(0,h-sag),(b*.52,h*.5-.05*s),(b,0)): v.append((x,y,z))
    N.lagg(v,[[i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1] for i in range(k) for j in range(4)],m); N.lagg([(-b*.28,-d-.01,0),(b*.28,-d-.01,0),(0,-d-.01,h*.8)],[[0,1,2]],'svart'); N.lagg([(-b,-d,0),(b,-d,0),(0,-d,h)],[[0,1,2]],m); N.lagg([(-b,d,0),(b,d,0),(0,d,h)],[[1,0,2]],m); return N.ut(plats,vrid)
# ---------- tåget ----------
def ekerhjul(N,c,R_,ax=(0,1,0),ekrar=10,m='svart',b=.06):
    N.ring(c,R_,b,m,ax); N.cyl(np.array(c)-np.array(ax)*.09,np.array(c)+np.array(ax)*.09,R_*.16,m,n=12); ax=np.array(ax,float); a=np.array([0,0,1.]); x=np.cross(ax,a)
    for i in range(ekrar): t=2*math.pi*i/ekrar; N.cyl(c,np.array(c)+(math.cos(t)*x+math.sin(t)*a)*R_,.028,m,n=5)
def lok(plats,vrid=0,skala=1,vagnar=1):     # kör åt -X, sett från -Y
    N=Nat(); N.svarv((1.4,0,1.55),[(.0,0),(.56,0),(.58,.05),(.56,.12),(.56,2.9),(.60,2.95),(.60,3.05),(0,3.06)],'mork',ax=(-1,0,0)); N.svarv((-1.63,0,1.55),[(0,.0),(.50,.0),(.44,.08),(0,.10)],'svart',ax=(-1,0,0))
    for x in(-1.0,-.2,.6): N.svarv((x,0,1.55),[(.585,-.03),(.585,.03)],'massing',ax=(-1,0,0))
    N.svarv((-1.15,0,2.0),[(.19,0),(.17,.9),(.20,1.0),(.42,1.5),(.44,1.62),(.30,1.75),(.0,1.76)],'svart'); N.svarv((.25,0,2.05),[(.30,0),(.30,.38),(.26,.52),(.12,.60),(0,.62)],'massing'); N.svarv((-.45,0,2.08),[(.07,0),(.07,.25),(.16,.34),(.16,.40),(0,.52)],'massing')
    N.lada((2.0,0,1.0),(.85,.72,.12),'mork'); N.lada((2.05,0,2.95),(.95,.85,.05),'rod')
    for x in(1.3,2.8):
        for y in(-.74,.74): N.lada((x,y,2.0),(.05,.05,.95),'rod')
    for y in(-.76,.76): N.lada((2.05,y,1.45),(.78,.04,.40),'rod')
    N.lada((-.1,0,.92),(2.1,.50,.10),'rod')
    for y in(-.62,.62):
        ekerhjul(N,(1.45,y,.62),.60); ekerhjul(N,(.15,y,.62),.60); 
        for x in(-1.0,-1.55): ekerhjul(N,(x,y,.34),.33,ekrar=8)
        N.cyl((-1.35,y*1.16,.78),(-.75,y*1.16,.78),.17,'massing',n=14); N.cyl((-.75,y*1.22,.74),(1.45,y*1.22,.42),.035,'jarn',n=6); N.cyl((.15,y*1.20,.44),(1.45,y*1.20,.44),.04,'jarn',n=6)
    for i in range(7): y=-.62+1.24*i/6; N.cyl((-1.95,y*.95,.80),(-2.55+abs(y)*.55,y*1.05,.16),.035,'rod',n=5)
    N.lada((-1.98,0,.84),(.06,.70,.09),'rod'); N.svarv((-1.85,0,2.3),[(.16,0),(.18,.26),(.05,.34)],'massing'); N.lada((3.55,0,.95),(.95,.72,.10),'mork'); 
    for s in((3.55,-.72),(3.55,.72)): N.lada((s[0],s[1],1.40),(.95,.04,.42),'rod')
    for i in range(9): N.cyl((2.8+.19*i,-.55,1.85+.05*(i%3)),(2.8+.19*i,.55,1.85+.05*((i+1)%3)),.10,'tra',n=7)
    for x in(3.0,4.1):
        for y in(-.62,.62): ekerhjul(N,(x,y,.36),.34,ekrar=8)
    ut=N.ut(plats,vrid,skala)
    for k in range(vagnar):
        V_=Nat(); x0=7.1+k*5.1; V_.lada((x0,0,.95),(2.35,.85,.08),'mork'); V_.lada((x0,0,1.45),(2.3,.84,.45),'rod'); V_.lada((x0,0,2.95),(2.5,1.0,.07),'ockra')
        for i in range(7):
            for y in(-.82,.82): V_.lada((x0-2.25+4.5*i/6,y,2.35),(.06,.05,.55),'rod')
        for x in(x0-1.5,x0+1.5):
            for y in(-.66,.66): ekerhjul(V_,(x,y,.38),.36,ekrar=8)
        ut+=V_.ut(plats,vrid,skala)
    return ut
def rals(x0,x1,y=0,z=.0,spar=.72,luckor=None):
    N=Nat()
    for s in(-spar,spar): N.lada(((x0+x1)/2,y+s,z+.10),((x1-x0)/2,.045,.06),'jarn')
    for x in np.arange(x0,x1,.62): N.lada((x,y,z+.03),(.11,1.15,.05),'tra')
    return N.ut()
# ---------- fartyg ----------
def skrov(N,L,B,H,m='mork',stav=.9,akter=.55,sprang=.35,z0=-.4,dack='tra',n=36,k=9):
    v=[]; 
    for i in range(n+1):
        u=i/n; x=-L/2+L*u; f=(1-max(0,(.30-u)/.30)**2.0*stav)*(1-max(0,(u-.80)/.20)**2*(1-akter)); zt=H+sprang*((2*u-1)**2); 
        for j in range(k): w=j/(k-1); a=-1+2*w; yy=np.sign(a)*B/2*f*min(1,abs(a)**.55 if abs(a)<1 else 1); zz=z0+(zt-z0)*abs(a)**2.3; v.append((x,yy,zz))
    N.lagg(v,[[i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1] for i in range(n) for j in range(k-1)],m); d=[]
    for i in range(n+1): d+=[v[i*k],v[i*k+k-1]]
    d=np.array(d); d[:,2]-=.10; N.lagg(d,[[2*i,2*i+2,2*i+3,2*i+1] for i in range(n)],dack); N.ror([v[i*k] for i in range(n+1)],.06,'ljus',5); N.ror([v[i*k+k-1] for i in range(n+1)],.06,'ljus',5)
def angare(plats,vrid=0,skala=1,hjul=False,flagga='rod',master=2,ljus=False):   # seglar åt -X
    N=Nat(); skrov(N,15,3.0,1.15); N.lada((1.0,0,1.65),(2.6,.95,.50),'vit'); N.lada((-1.6,0,1.9),(.55,.7,.75),'vit'); N.svarv((-.1,0,1.6),[(.42,0),(.40,3.6),(.46,3.65),(.46,3.85),(.40,3.86)],'svart'); N.svarv((-.1,0,4.55),[(.425,0),(.425,.22)],'vit')
    for x,h in((-4.3,6.6),(4.6,5.8))[:master]:
        N.cyl((x,0,1),(x,0,h),.09,'tra',.05,n=8); N.cyl((x,-1.6,h*.72),(x,1.6,h*.72),.05,'tra',n=6)
        for s in(-1,1): N.cyl((x,0,h*.93),(x+.9,s*1.35,1.3),.02,'svart',n=4); N.cyl((x,0,h*.93),(x-.9,s*1.35,1.3),.02,'svart',n=4)
    N.cyl((-4.3,0,6.4),(-8.6,0,2.2),.02,'svart',n=4); N.cyl((-7.2,0,1.5),(-9.2,0,2.4),.07,'tra',n=6); N.cyl((-4.3,0,6.4),(4.6,0,5.6),.018,'svart',n=4)
    for i in range(5): N.lada((-.6+1.0*i,-.97,1.75),(.18,.02,.16),'eld' if ljus else 'mork')
    if hjul:
        for s in(-1,1): N.svarv((.6,s*1.45,.85),[(0,.0),(1.35,0),(1.35,.55),(0,.56)],'vit',ax=(0,s,0)); N.svarv((.6,s*2.02,.85),[(.5,.0),(1.05,.01)],'mork',ax=(0,s,0))
    for x in(-3.2,2.9,-5.4): N.cyl((x,-.9,1.35),(x,-1.75,1.45),.11,'jarn',.09,n=10)
    if flagga: N.cyl((7.2,0,1.5),(7.6,0,3.6),.03,'tra',n=5); q=[(7.6+.16*i,.10*math.sin(i*1.1),3.5-.0*i) for i in range(9)]; N.lagg([p for a in q for p in(a,(a[0],a[1],a[2]-.30))],[[2*i,2*i+1,2*i+3,2*i+2] for i in range(8)],flagga); N.lagg([p for a in q for p in((a[0],a[1],a[2]-.30),(a[0],a[1],a[2]-.60))],[[2*i,2*i+1,2*i+3,2*i+2] for i in range(8)],'vit')
    return N.ut(plats,vrid,skala,mjuk=False)
def pansar(plats,vrid=0,skala=1,ljus=True):
    N=Nat(); skrov(N,16,3.6,.75,'jarn',.85,.7,.10,dack='mork'); v=[(-3.2,-1.6,.7),(3.2,-1.6,.7),(3.2,1.6,.7),(-3.2,1.6,.7),(-2.7,-1.05,2.1),(2.7,-1.05,2.1),(2.7,1.05,2.1),(-2.7,1.05,2.1)]; N.lagg(v,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],'jarn')
    for i in range(3): x=-1.9+1.9*i; N.lada((x,-1.36,1.35),(.24,.10,.20),'svart'); N.cyl((x,-1.2,1.35),(x,-1.95,1.35),.10,'svart',.08,n=10)
    N.svarv((.6,0,2.1),[(.40,0),(.38,2.6),(.45,2.65),(.45,2.85),(.36,2.86)],'svart'); N.lada((-1.6,0,2.5),(.5,.5,.42),'jarn'); N.cyl((-5,0,.7),(-5,0,4.6),.06,'tra',n=6); N.cyl((5.2,0,.7),(5.2,0,4.2),.06,'tra',n=6)
    for a in range(0,16): N.boll((-3.0+.4*a,-1.50,.95),.045,'ljus',4)
    return N.ut(plats,vrid,skala)
def monitor(plats,vrid=0,skala=1):
    N=Nat(); skrov(N,11,2.9,.32,'jarn',.8,.7,.04,dack='mork'); N.svarv((-1.0,0,.28),[(1.05,0),(1.05,1.15),(.95,1.25),(0,1.28)],'jarn'); N.lada((-1.9,-.25,.95),(.25,.16,.18),'svart'); N.cyl((-1.6,0,.95),(-2.9,0,.95),.12,'svart',.09,n=10); N.svarv((1.5,0,.3),[(.30,0),(.28,1.9),(.34,1.95),(.34,2.1),(.28,2.11)],'svart'); return N.ut(plats,vrid,skala)
def kanot(plats,vrid=0,skala=1):
    N=Nat(); skrov(N,6.2,.95,.34,'tra',1.0,.08,.22,z0=-.12,dack='mork',n=24); return N.ut(plats,vrid,skala)
# ---------- mindre saker ----------
def korg(plats,r=.24,innehall='apelsin',skala=1,fro=0):
    N=Nat(); prof=[(r*.62,0),(r*.9,r*.28),(r,r*.62),(r*.95,r*.70)]; N.svarv((0,0,0),prof+[(r*.86,r*.66),(r*.5,r*.35)],'ockra',20); [N.ring((0,0,z),rr+.004,.012,'tra',n=24,k=6) for rr,z in((r*.72,r*.10),(r*.92,r*.34),(r,r*.64))]; q=rs(fro)
    for i in range(22):
        a=i*2.4; d=r*.78*math.sqrt(i/22); z=r*.62+.07*(1-(d/r)**2)+.02
        if innehall=='apelsin' or(innehall=='bland' and i%3==0): N.boll((math.cos(a)*d,math.sin(a)*d,z),.047,'orange',7)
        else: N.ring((math.cos(a)*d,math.sin(a)*d,z+.01*q.uniform()),.038,.018,'ockra',ax=(q.uniform(-.5,.5),q.uniform(-.5,.5),1),n=12,k=6)
    return N.ut(plats,0,skala,mjuk=True)
def ring_av_stenar(N,R_,n=9):
    for i in range(n): a=6.283*i/n; N.boll((math.cos(a)*R_,math.sin(a)*R_,.05),(.13,.10,.09),'sten',6)
def eld(plats,s=1,fro=0,styrka=70,t=0):
    r=rs(fro+int(t*97)); N=Nat(); ring_av_stenar(N,.48*s)
    for i in range(5): a=i*1.257+.3; N.cyl((math.cos(a)*.42*s,math.sin(a)*.42*s,.06),(-math.cos(a)*.08*s,-math.sin(a)*.08*s,.20*s),.055*s,'tra',n=7)
    o=N.ut(plats); L=[]
    for i in range(7): a=r.uniform(0,6.28); d=r.uniform(0,.20)*s; h=r.uniform(.35,.95)*s*(1-.8*d); b=np.array([math.cos(a)*d,math.sin(a)*d,.10]); k=b+np.array([r.uniform(-.10,.10)*s,0,h*.55]); e=b+np.array([r.uniform(-.14,.14)*s,0,h]); L+=[kon(b,k,.11*s,.085*s),kon(k,e,.085*s,.01*s)]
    f=sdfobj(union(L,.04*s),'eld',.022*s,plats); lampa((plats[0],plats[1]-.15*s,plats[2]+.55*s),styrka*s*s,.18); return o+[f]
def telegraf(x0,x1,y,h=5.2,n=5):
    N=Nat(); X=np.linspace(x0,x1,n)
    for x in X: N.cyl((x,y,0),(x,y,h),.08,'tra',.06,n=7); N.lada((x,y,h-.35),(.40,.04,.04),'tra'); [N.boll((x+s*.34,y,h-.24),.055,'vit',5) for s in(-1,1)]
    for s in(-1,1):
        for a,b in zip(X[:-1],X[1:]): N.ror([(a+(b-a)*u+s*.34,y,h-.22-.35*4*u*(1-u)) for u in np.linspace(0,1,9)],.014,'svart',4)
    return N.ut()
def karra(plats,vrid=0,last=True,fro=0):
    N=Nat(); N.lada((0,0,1.15),(1.25,.72,.06),'tra'); r=rs(fro)
    for s in(-.72,.72):
        for i in range(6): N.cyl((-1.2+.48*i,s,1.15),(-1.2+.48*i,s*1.06,1.85),.03,'tra',n=5)
        N.cyl((-1.25,s*1.06,1.85),(1.25,s*1.06,1.85),.035,'tra',n=5); ekerhjul(N,(0,s*1.28,.86),.84,ekrar=12,m='tra',b=.07)
    N.cyl((1.2,0,1.1),(3.6,0,.95),.06,'tra',n=7)
    if last:
        for i in range(7): N.boll((r.uniform(-.9,.9),r.uniform(-.4,.4),1.45+r.uniform(0,.35)),(r.uniform(.25,.45),r.uniform(.2,.35),r.uniform(.2,.32)),['linne','ockra','rod','linne','bla'][i%5],8)
        N.lada((.55,-.1,2.0),(.38,.28,.25),'tra',rot((0,0,1),20)); 
        for x in(-.3,-.05): N.cyl((x,.2,1.9),(x-.2,.25,2.7),.03,'tra',n=5)
    return N.ut(plats,vrid,mjuk=False)
def oxe(plats,vrid=0,fro=0,m='lera'):        # tittar åt +X
    f=union([ell((0,0,1.0),(.78,.34,.40)),ell((.55,0,1.12),(.32,.30,.38)),kon((.75,0,1.2),(1.1,0,1.15),.20,.17),ell((1.25,0,1.08),(.24,.13,.14)),ell((1.42,0,1.0),(.10,.10,.09)),ell((-.62,0,1.02),(.30,.30,.34))]+[kon((x,y,.85),(x+.03,y,.42),.12,.07) for x in(.55,-.58) for y in(-.17,.17)]+[kon((x+.03,y,.42),(x,y,.04),.065,.06) for x in(.55,-.58) for y in(-.17,.17)]+[kon((-.90,0,1.2),(-.98,0,.55),.03,.02)],.07); o=[sdfobj(f,m,.025)]; N=Nat()
    for s in(-1,1): N.ror([(1.12,s*.10,1.22),(1.14,s*.30,1.28),(1.20,s*.42,1.44)],[.035,.028,.008],'ljus',7); N.boll((1.30,s*.115,1.13),.022,'svart',5)
    o+=N.ut(nr=None,mjuk=True); M=M4(plats,vrid)
    for q in o: q.matrix_world=M
    return o
def hast(plats,vrid=0,m='mork'):
    f=union([ell((0,0,1.15),(.68,.26,.30)),ell((.50,0,1.2),(.30,.25,.32)),kon((.62,0,1.35),(1.02,0,1.85),.19,.12),kon((1.02,0,1.88),(1.38,0,1.62),.12,.07),ell((-.52,0,1.2),(.30,.27,.31))]+[kon((x,y,1.0),(x+.02,y,.52),.11,.055) for x in(.52,-.55) for y in(-.13,.13)]+[kon((x+.02,y,.52),(x,y,.05),.05,.045) for x in(.52,-.55) for y in(-.13,.13)]+[kon((-.80,0,1.3),(-.95,0,.65),.06,.05),kon((1.0,.05,1.95),(1.02,.06,2.07),.03,.01),kon((1.0,-.05,1.95),(1.02,-.06,2.07),.03,.01)],.06); o=sdfobj(f,m,.025); o.matrix_world=M4(plats,vrid); return [o]
def hona(plats,vrid=0,m='ockra',s=1):
    o=[sdfobj(union([ell((0,0,.20),(.145,.10,.095)),ell((.07,0,.225),(.08,.08,.085)),kon((.10,0,.26),(.150,0,.355),.052,.030),ell((.158,0,.372),(.034,.028,.029)),kon((-.08,0,.225),(-.16,0,.265),.07,.045)],.03),m,.010)]
    for sd in(-1,1): nasta(); o.append(sdfobj(union([ell((-.01,sd*.088,.215),(.095,.022,.055)),ell((-.085,sd*.080,.225),(.05,.016,.028))],.02),m,.008))      # vingen
    N=Nat()      # stjärtfjädrarna, en solfjäder
    for k in range(6): a=math.radians(64+k*17); b=np.array([-.135,0,.255]); e=b+np.array([math.cos(a+1.0)*.0-math.sin(a-.55)*.17,(k%2-.5)*.022,math.cos(a-1.15)*.19]); N.cyl(b,(b+e)/2,.022,m,.030,n=8); N.boll(e*.0+(b+e)/2+(e-b)*.18,.030,m,6)
    N.cyl((.185,0,.372),(.232,0,.360),.013,'massing',.002,6); [N.boll((.135+.019*q,0,.404+.006*(q==1)),.014,'rod',6) for q in range(4)]; N.boll((.190,0,.342),.014,'rod',6); [N.cyl((.01+.02*q,y,.13),(.02+.05*q,y,.0),.008,'massing',n=5) for q,y in((0,-.045),(1,.045))]; [N.cyl((.02+.05*q,y,.006),(.065+.05*q,y+dy,.004),.005,'massing',n=4) for q,y in((0,-.045),(1,.045)) for dy in(-.022,0,.022)]; [N.boll((.172,sd*.025,.380),.0085,'svart',6) for sd in(-1,1)]; o+=N.ut(nr=None); M=M4(plats,vrid,s)
    for q in o: q.matrix_world=M
    return o
def stege(a,b,br=.22,n=11,m='tra'):
    a,b=np.array(a,float),np.array(b,float); d=b-a; d/=np.linalg.norm(d); s_=np.cross(d,(0,-1,0.0)); s_=s_/np.linalg.norm(s_)*br; N=Nat(); [N.cyl(a+k*s_,b+k*s_,.032,m,n=6) for k in(-1,1)]
    for i in range(n): p=a+(b-a)*(i+.5)/n; N.cyl(p-s_,p+s_,.022,m,n=5)
    return N.ut()
def trumma(plats,r=.24,h=.34,lut=0,vrid=0):
    N=Nat(); N.svarv((0,0,0),[(0,.0),(r,0),(r,h),(0,h)],'rod',28); N.svarv((0,0,h),[(0,.012),(r*.97,.012)],'linne',28); N.ring((0,0,.02),r+.008,.018,'ockra'); N.ring((0,0,h-.02),r+.008,.018,'ockra')
    for i in range(10): a,b=6.283*i/10,6.283*(i+.5)/10; N.cyl((math.cos(a)*(r+.01),math.sin(a)*(r+.01),.03),(math.cos(b)*(r+.01),math.sin(b)*(r+.01),h-.03),.007,'vit',n=4); N.cyl((math.cos(b)*(r+.01),math.sin(b)*(r+.01),h-.03),(math.cos(a+.628)*(r+.01),math.sin(a+.628)*(r+.01),.03),.007,'vit',n=4)
    return N.ut(plats,vrid,lut=(lut,0))
def bank(plats,vrid=0,b=1.6,rygg=True,m='tra'):
    N=Nat(); [N.lada((0,-.16+.16*i,.45),(b/2,.07,.022),m) for i in range(3)]
    for x in(-b/2+.15,b/2-.15): N.lada((x,-.15,.22),(.035,.035,.22),m); N.lada((x,.19,.22 if not rygg else .45),(.035,.035,.22 if not rygg else .45),m)
    if rygg: [N.lada((0,.21,.62+.14*i),(b/2,.018,.05),m) for i in range(3)]
    return N.ut(plats,vrid)
def bord(plats,b=1.4,d=.8,h=.75,vrid=0,m='tra'):
    N=Nat(); N.lada((0,0,h),(b/2,d/2,.03),m); [N.lada((x,y,h/2),(.035,.035,h/2),m) for x in(-b/2+.1,b/2-.1) for y in(-d/2+.1,d/2-.1)]; return N.ut(plats,vrid)
def stol(plats,vrid=0,m='tra'):
    N=Nat(); N.lada((0,0,.45),(.22,.22,.02),m); [N.lada((x,-.19,.22),(.02,.02,.22),m) for x in(-.19,.19)]; [N.lada((x,.19,.48),(.02,.02,.48),m) for x in(-.19,.19)]; [N.lada((0,.19,z),(.19,.014,.035),m) for z in(.68,.82,.94)]; return N.ut(plats,vrid)
def kvast(a,b):
    a,b=np.array(a,float),np.array(b,float); d=(b-a)/np.linalg.norm(b-a); N=Nat(); N.cyl(a,b,.016,'tra',n=7); r=rs(3); x=np.cross(d,(0,1,0)); x/=np.linalg.norm(x); y=np.cross(d,x)
    for i in range(70): t=6.283*i*.618; q=math.sqrt(i/70); N.cyl(b-d*.06+(x*math.cos(t)+y*math.sin(t))*.02,b+d*r.uniform(.34,.44)+(x*math.cos(t)*1.3+y*math.sin(t)*.7)*.13*q,.006,'ockra',.003,4)
    N.cyl(b-d*.05,b+d*.03,.032,'rod',n=8); return N.ut()
def kanon(plats,vrid=0,s=1):                 # pekar åt +X
    N=Nat(); N.svarv((-.9,0,.95),[(.05,-.14),(.10,-.06),(.0,-.02),(.20,0),(.21,.10),(.17,.7),(.15,.75),(.15,1.3),(.12,2.0),(.15,2.08),(.14,2.15),(.07,2.15)],'jarn',18,(1,0,0))
    for y in(-.36,.36): ekerhjul(N,(0,y*1.25,.60),.58,m='tra',ekrar=10); N.lada((-.35,y*.55,.68),(.85,.05,.12),'tra',rot((0,1,0),12))
    return N.ut(plats,vrid,s)
def brunn(plats,lock=False):
    N=Nat(); N.svarv((0,0,0),[(.72,0),(.72,.62),(.52,.62),(.52,.1),(0,.1)],'sten',26); r=rs(2)
    for z in(.12,.32,.52): [N.boll((math.cos(a)*.70,math.sin(a)*.70,z),(.13,.13,.085),'sten',6) for a in np.arange(0,6.28,.42)+z*2]
    if lock: N.svarv((0,0,.66),[(0,0),(.78,0),(.78,.06),(0,.06)],'tra',24)
    else:
        for x in(-.66,.66): N.cyl((x,0,.3),(x,0,1.9),.05,'tra',n=7)
        N.cyl((-.85,0,1.8),(.85,0,1.8),.06,'tra',n=8); N.cyl((0,0,1.8),(0,0,.9),.012,'svart',n=4); N.svarv((0,0,.68),[(0,0),(.12,0),(.15,.24),(.13,.24)],'tra',14)
    return N.ut(plats)
def gryta(plats,r=.24):
    N=Nat(); N.svarv((0,0,0),[(0,.02),(r*.7,.05),(r,r*.55),(r*.95,r*1.15),(r*1.05,r*1.25),(r*.85,r*1.22),(r*.7,r*.5),(0,r*.4)],'jarn',22); N.ring((0,0,r*1.3),r*.98,.012,'jarn',ax=(0,1,0)); return N.ut(plats,mjuk=True)
def ljus(plats,tand=True,styrka=12):
    N=Nat(); N.svarv((0,0,0),[(.07,0),(.07,.012),(.02,.02),(.02,.05)],'massing',16); N.cyl((0,0,.04),(0,0,.19),.014,'vit',n=10); o=N.ut(plats)
    if tand: o.append(sdfobj(union([kon((0,0,.215),(0,0,.25),.011,.002),ell((0,0,.215),(.010,.010,.014))],.01),'eld',.003,plats)); lampa((plats[0],plats[1]-.03,plats[2]+.25),styrka,.03)
    return o
def rulle(plats,vrid=0,s=1,utrullad=.35):
    N=Nat(); N.svarv((0,-.09,.07),[(.012,0),(.07,0),(.07,.18),(.012,.18)],'linne',24,(0,1,0)); N.svarv((0,-.092,.07),[(.030,0),(.034,0)],'mork',20,(0,1,0)); N.svarv((0,-.092,.07),[(.050,0),(.053,0)],'mork',20,(0,1,0)); k=14; v=[p for i in range(k+1) for u in[i/k] for p in((.0+utrullad*u,-.09,.004+.012*math.sin(u*9)*u),(.0+utrullad*u,.09,.004+.012*math.sin(u*9+.4)*u))]; N.lagg(v,[[2*i,2*i+2,2*i+3,2*i+1] for i in range(k)],'linne'); return N.ut(plats,vrid,s,mjuk=True)
def mossa(plats,vrid=0,s=1,lut=(0,0)):
    N=Nat(); N.svarv((0,0,0),[(.105,0),(.104,.03)],'rod',28); N.svarv((0,0,.03),[(.104,0),(.100,.05),(.096,.10),(.088,.108),(0,.108)],'svart',28); v=[]; 
    for i in range(13):
        a=math.pi*(1.15+.70*i/12); v+=[(math.cos(a)*.104,math.sin(a)*.104,.006),(math.cos(a)*.150,math.sin(a)*.165,-.012)]
    N.lagg(v,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(12)],'svart'); return N.ut(plats,vrid,s,lut=lut)
def tidning(c,b=.30,h=.40,vrid=0,lut=20,m='papper'):
    N=Nat(); R=rot((1,0,0),lut); [N.lada(R@np.array([s*b/2,0,0]),(b/2,.003,h/2),m,R@rot((0,0,1),s*14)) for s in(-1,1)]
    for s in(-1,1):
        for i in range(9): N.lada(R@(rot((0,0,1),s*14)@np.array([s*b/2,-.006,h*.40-i*.040])),(b*.40,.001,.006 if i else .014),'svart',R@rot((0,0,1),s*14))
    return N.ut(c,vrid)
def skylt(text,plats,storlek=.3,m='svart',vrid=0):
    c=bpy.data.curves.new('t','FONT'); c.body=text; c.size=storlek; c.align_x='CENTER'; c.extrude=.004; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(mat(m)); o.matrix_world=Matrix.Translation(plats)@Matrix.Rotation(math.radians(vrid),4,'Z')@Matrix.Rotation(math.radians(90),4,'X'); o.pass_index=nasta(); return o
