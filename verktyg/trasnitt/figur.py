"""Människorna i boken, snidade som små träfigurer. Framåt är -Y, uppåt Z, figurens vänstra sida är +X. Mått i meter."""
import numpy as np
from sdf import *
def brus(P,s,fro=0):
    a=np.sin(P[:,0]*s+fro*1.7+np.sin(P[:,2]*s*.7+fro)*1.3)+np.sin(P[:,1]*s*1.13+fro*.6+np.sin(P[:,0]*s*.9)*1.1)+np.sin(P[:,2]*s*.87+fro*2.1); return a/3
class Figur:
    """typ: kvinna, flicka, gumma, bonde, pojke, soldat (Paraguay), allierad, eldare, lakare
    pose: dict med hoft (x,y,z), lut (framåt, grader), vrid (bröstkorgens vridning), huvud (vrid, nick, lut), handV/handH, fotV/fotH (x,y,z), knaV/H och armbV/H som böjriktning"""
    def __init__(s,typ,pose=None,skala=1.0,fro=0,**o):
        s.typ,s.o,s.fro=typ,o,fro; s.delar=[]   # (namn, sdf, material, steg)
        P=dict(hoft=(0,0,.93),lut=0,vrid=0,sidlut=0,huvud=(0,0,0),handV=(.30,-.08,.78),handH=(-.30,-.08,.78),fotV=(.11,0,.0),fotH=(-.11,.0,.0),knaV=(.1,-1,0),knaH=(-.1,-1,0),armbV=(.5,.8,-.2),armbH=(-.5,.8,-.2),grepp=.5); P.update(pose or {}); s.p=P; s.skala=skala
        barn=o.get('barn',0); s.barn=barn                      # 0 vuxen, 1 tioåring: större huvud, kortare ben (skalan gör resten)
        W=o.get('bredd',1.0); kv=typ in('kvinna','flicka','gumma'); s.kv=kv
        H=V(*P['hoft']); Rb=rot((0,0,1),P['vrid'])@rot((1,0,0),P['lut'])@rot((0,1,0),P['sidlut']); s.Rb=Rb
        up=Rb@V(0,0,1); fr=Rb@V(0,-1,0); va=Rb@V(1,0,0)
        L=.50*(1-.04*barn); s.brost=H+up*L*.62; s.hals=H+up*(L+.02)
        axl=(.172 if not kv else .158)*W*(1-.10*barn); s.aV=s.hals+va*axl-up*.045; s.aH=s.hals-va*axl-up*.045
        hb=.085*(1.1 if kv else 1); s.hV=H+va*hb-up*.02; s.hH=H-va*hb-up*.02
        a1,a2=.285*(1-.05*barn),.25*(1-.05*barn); b1,b2=.43*(1-.03*barn),.42*(1-.03*barn)
        s.eV,s.haV=ik(s.aV,V(*P['handV']),a1,a2,Rb@V(*P['armbV'])); s.eH,s.haH=ik(s.aH,V(*P['handH']),a1,a2,Rb@V(*P['armbH']))
        s.kV,s.foV=ik(s.hV,V(*P['fotV'])+V(0,.0,.075),b1,b2,V(*P['knaV'])); s.kH,s.foH=ik(s.hH,V(*P['fotH'])+V(0,.0,.075),b1,b2,V(*P['knaH']))
        g=P['huvud']; s.Rh=rot((0,0,1),P['vrid']*.4+g[0])@rot((1,0,0),P['lut']*.25+g[1])@rot((0,1,0),g[2]); s.hs=1.0+.16*barn
        s.hc=s.hals+up*.066+s.Rh@V(0,-.022,.085*s.hs); s.up,s.fr,s.va,s.H=up,fr,va,H
        s.bygg()
    def h(s,x,y,z): return s.hc+s.Rh@(V(x,y,z)*s.hs)             # punkt i huvudets rymd
    def lagg(s,namn,f,mat,steg=.011): s.delar.append((namn,f,mat,steg))
    def huvud(s):
        h,R,k=s.h,s.Rh,s.hs; gam=s.typ=='gumma'; E=lambda c,r:ell(h(*c),V(*r)*k,R)
        f=union([E((0,.012,.035),(.073,.090,.085)),E((0,-.018,-.045),(.054 if not s.kv else .049,.064,.062)),E((0,-.050,-.082),(.030 if not s.kv else .024,.026,.024)),kon(h(0,.03,-.05),s.hals-s.up*.03,(.046 if not s.kv else .038)*k,.056 if not s.kv else .050)],.035)
        b_=s.barn
        for x in(-1,1): f=bort(f,E((x*.030,-.098-.006*b_,.008),(.021,.022,.015)),.014)                                   # ögonhålor
        L=[f,kon(h(0,-.082,.010),h(0,-.108+.010*b_,-.022+.004*b_),(.008-.002*b_)*k,(.013-.003*b_)*k),kon(h(-.011+.003*b_,-.094+.004*b_,-.025),h(.011-.003*b_,-.094+.004*b_,-.025),(.009-.002*b_)*k,(.009-.002*b_)*k)]
        for x in(-1,1): L+=[kon(h(x*.012,-.086+.008*b_,.026),h(x*.047,-.070+.008*b_,.024),.0085*k,.006*k),E((x*.029,-.079,.006),(.0125,.0115,.0085)),E((x*.040,-.062,-.024),(.019+.006*b_,.018+.003*b_,.015+.007*b_)),E((x*.073,.010,-.002),(.010,.018,.027))]
        L+=[kon(h(-.019,-.0815,-.050),h(.019,-.0815,-.050),.006*k,.006*k),kon(h(-.015,-.0795,-.061),h(.015,-.0795,-.061),.0068*k,.0068*k)]
        f=union(L,.009); f=bort(f,kon(h(-.022,-.0905,-.0555),h(.022,-.0905,-.0555),.0026*k,.0026*k),.003)
        if gam:
            for x in(-1,1): f=bort(f,kon(h(x*.022,-.092,-.030),h(x*.034,-.078,-.062),.004*k,.003*k),.006); f=bort(f,kon(h(x*.040,-.074,-.006),h(x*.058,-.060,-.014),.0025*k,.002*k),.004)
            for z in(.045,.058): f=bort(f,kon(h(-.03,-.0835,z),h(.03,-.0835,z),.0022*k,.0022*k),.004)
        return f
    def drag(s):
        h,k=s.h,s.hs; L=[]; o=s.o; blund=o.get('blund'); gam=s.typ=='gumma'
        for x in(-1,1):
            z=.006 if not blund else .000; B=-.0935
            pts=[(x*.014,B+.000,z-.001),(x*.022,B-.0015,z+(.006 if not blund else -.003)),(x*.032,B+.0035,z+(.006 if not blund else -.003)),(x*.043,B+.013,z-.001)]; L+=[kon(h(*pts[i]),h(*pts[i+1]),.0030*k,.0030*k) for i in range(3)]
            if not blund: L+=[ell(h(x*.028,B+.0015,z),V(.0062,.0055,.0062)*k*(1+.35*s.barn),s.Rh)]
            bz=.0275+o.get('bryn',0)*(1 if x>0 else 1); L+=[kon(h(x*.014,-.0925,bz-o.get('sorg',0)*-.004),h(x*.034,-.0885,bz+.006),.0042*k*(1-.35*s.barn),.0036*k*(1-.35*s.barn)),kon(h(x*.034,-.0885,bz+.006),h(x*.052,-.0740,bz-.001-o.get('sorg',0)*.006),.0036*k*(1-.35*s.barn),.0022*k)]
        m=o.get('mun',0); pm=[(-.021,-.0850,-.0555+m*.006),(-.008,-.0915,-.0560-m*.001),(.008,-.0915,-.0560-m*.001),(.021,-.0850,-.0555+m*.006)]; L+=[kon(h(*pm[i]),h(*pm[i+1]),.0028*k,.0028*k) for i in range(3)]
        if o.get('oppen'): L+=[ell(h(0,-.090,-.060),V(.013,.007,.010)*k,s.Rh)]
        f=union(L[:1],0); g=union(L,.001); return g
    def har(s,sort):
        h,R,k=s.h,s.Rh,s.hs; E=lambda c,r:ell(h(*c),V(*r)*k,R)
        if sort in('knut','flator','lang'):   # mittbena: håret dras åt sidorna och täcker öronen
            kal=union([E((0,.020,.040),(.086,.097,.090)),E((-.058,.020,-.020),(.030,.055,.050)),E((.058,.020,-.020),(.030,.055,.050))],.02); kal=bort(kal,union([E((0,-.090,-.020),(.056,.070,.070)),kon(h(0,-.085,.0),h(0,-.080,.066),.050*k,.006*k)],.03),.010); kal=bort(kal,kon(h(0,-.075,.085),h(0,.03,.138),.004*k,.004*k),.006)
        else: kal=union([E((0,.022,.045),(.081,.092,.088))],.01); kal=bort(kal,E((0,-.075,-.012),(.066,.075,.085)),.012)
        L=[snitt(kal,plan(h(0,0,-.055),R@V(0,0,-1)),.01)]
        if sort=='knut': L+=[E((0,.112,.000),(.048,.042,.046))]
        if sort=='flator':
            for x in(-1,1): L+=[kon(h(x*.060,.045,-.03),h(x*.085,.030,-.13),.022*k,.018*k),kon(h(x*.085,.030,-.13),h(x*.088,-.005,-.235),.018*k,.010*k)]
        if sort=='lang': L+=[kon(h(0,.085,.0),h(0,.085,-.20),.055*k,.030*k)]
        f=union(L,.02); return veck(f,.0035,lambda P:np.sin(((P-s.hc)@R)[:,0]/k*330+np.sin(((P-s.hc)@R)[:,2]*40)*1.5))
    def hand(s,h,e,sida,bak=None):
        d=nrm(h-e); g=s.p.get('grepp'+sida,s.p['grepp']); t=nrm(np.cross(d,s.fr if abs(d@s.fr)<.9 else s.up)); n=np.cross(t,d)
        if sida=='H': t=-t
        L=[ell(h+d*.045,(.021,.036,.047),np.stack([n,t,d],1))]
        for i,x in enumerate((-.026,-.009,.009,.025)):
            a=h+d*.082+t*x; v=rot(t,(-1 if sida=='V' else 1)*(25+75*g))@d; b=a+v*.032; c=b+(rot(t,(-1 if sida=='V' else 1)*(30+80*g))@v)*.030; L+=[kon(a-d*.01,b,.0105,.0095),kon(b,c,.0095,.008)]
        a=h+d*.025+t*-.030; L+=[kon(a,a+nrm(d*.8-t*.7+n*.2)*.045,.013,.010)]
        return union(L,.008)
    def ben(s,r=(.075,.052,.036),fot=True):
        ut=[]
        for h,k,f,x in((s.hV,s.kV,s.foV,1),(s.hH,s.kH,s.foH,-1)):
            L=[kon(h,k,r[0],r[1]),kon(k,f,r[1],r[2]),ell(k+(f-k)*.28+V(0,.018,0),(.046,.050,.10))]
            if fot:
                t=V(*s.p.get('ta'+('V' if x>0 else 'H'),(x*.25,-1,0))); t=nrm(t); q=f-V(0,0,.045); w=np.cross(t,V(0,0,1)); L+=[ell(q-t*.02,(.032,.038,.030)),kon(q+t*.02,q+t*.13-V(0,0,.012),.036,.026)]+[ell(q+t*(.165-abs(i-x*1.0)*.008)+w*i*.016-V(0,0,.014),(.011,.018,.012),np.stack([w,t,V(0,0,1)],1)) for i in(-2,-1,0,1,2)]
            ut.append(union(L,.03))
        return ut
    def stovlar(s):
        for f,k,x in((s.foV,s.kV,1),(s.foH,s.kH,-1)):
            t=nrm(V(*s.p.get('ta'+('V' if x>0 else 'H'),(x*.25,-1,0)))); q=f-V(0,0,.04); s.lagg('kanga',union([kon(f+(k-f)*.38,f,.058,.050),kon(q-t*.03,q+t*.15,.045,.038)],.03),'svart')
    def bygg(s):
        t=s.typ; H,up,fr,va=s.H,s.up,s.fr,s.va; kv=s.kv
        s.hudm=s.o.get('hud','hud'); s.lagg('huvud',s.huvud(),s.hudm,.0062); s.lagg('drag',s.drag(),'svart',.0030)
        for a,e,h,x in((s.aV,s.eV,s.haV,'V'),(s.aH,s.eH,s.haH,'H')):
            s.lagg('arm'+x,union([kon(a,e,.045 if kv else .050,.036),kon(e,h,.040,.026),ell(e+(h-e)*.25,(.040,.040,.075),_bas(h-e))],.02),s.hudm); s.lagg('hand'+x,s.hand(h,e,x),s.hudm,.0055)
        balV=union([ell(s.brost+up*.03,(.140 if not kv else .128,.098,.17),s.Rb),ell(s.brost-up*.16,(.118 if not kv else .105,.088,.14),s.Rb),ell(H+up*.05,(.130 if not kv else .146,.100,.13),s.Rb),kon(s.aV,s.aH,.050,.050),kon(s.hals-up*.03,s.hals+up*.02,.06,.05)],.06)
        if kv: balV=union([balV]+[ell(s.brost+up*.035+va*x*.065+fr*.085,(.055,.050,.055),s.Rb) for x in(-1,1)] if t!='flicka' else [balV],.04)
        def arm(a,e,h,r,slut):   # ärm till andelen slut av armen (1 = armbågen, 2 = handleden)
            p=e if slut>=1 else a+(e-a)*slut; L=[kon(a,p,r*1.15,r)]
            if slut>1: L+=[kon(e,e+(h-e)*(slut-1),r,r*.88)]
            return union(L,.03)
        tygb=lambda f,a=.007,sk=30:veck(f,a,lambda P:brus(P,sk,s.fro)*.6+.6*np.sin(P[:,2]*46+np.sin(P[:,0]*21+s.fro)*1.7+np.sin(P[:,1]*17)*1.2))
        o=s.o
        if kv:
            # typói: vit blus med svart broderi, rött skärp, vid kjol med svart band
            bl=union([veck(balV,.018,lambda P:np.ones(len(P))),arm(s.aV,s.eV,s.haV,.066,.60),arm(s.aH,s.eH,s.haH,.066,.60)],.035); bl=bort(bl,ell(s.hals+up*.04+fr*.02,(.085,.085,.075),s.Rb),.01); s.lagg('blus',tygb(bl,.007),'vit')
            s.lagg('broderi',snitt(veck(bl,.005,lambda P:np.ones(len(P))),lambda P:np.abs((P-s.hals)@up+.060)-.020,.003),'svart')
            bot=V(H[0],H[1],0)+V(*o.get('kjolfot',(0,0,0))); topp=H+up*.10; fall=o.get('kjolkant',.16 if t!='flicka' else .30); ax=nrm(bot-topp); L=float(np.linalg.norm(bot-topp)); kn=[(s.kV@V(1,0,0),)]
            vid=o.get('kjolvidd',.33 if t!='flicka' else .27); sitt=o.get('sitter',0)
            if sitt:
                knm=(s.kV+s.kH)/2; fm=(s.foV+s.foH)/2; f=union([ell(H+V(0,.02,-.02),(.21,.20,.15)),kon(H+V(.08,0,0),s.kV,.13,.115),kon(H+V(-.08,0,0),s.kH,.13,.115),kon(s.kV,s.kV+(s.foV-s.kV)*.78,.115,.14),kon(s.kH,s.kH+(s.foH-s.kH)*.78,.115,.14),kon(knm,knm+(fm-knm)*.78,.11,.15)],.10); kjol=veck(f,.012,lambda P:np.sin(P[:,0]*58+np.sin(P[:,2]*9)*1.2)*np.clip(1.2-P[:,2]*1.0,0,1)); band=None
            else:
                def kj(P):
                    q=P-topp; h=q@ax; r3=q-h[:,None]*ax; u=np.clip(h/(L-fall),0,1); th=np.arctan2(r3[:,1],r3[:,0]); W0=.115+(vid-.115)*u**.72; W0=W0*(1+.10*u*np.sin(th*11+s.fro+np.sin(u*4+th)*.6)+.035*u*np.sin(th*23+2)); rr=np.hypot(r3[:,0]/1.06,r3[:,1]/.96); return np.maximum((rr-W0)*.72,np.maximum(-h,h-(L-fall)))
                kj.bb=(np.minimum(topp,bot)-vid*1.25,np.maximum(topp,bot)+vid*1.25); benf=union([kon(s.hV,s.kV,.10,.085),kon(s.hH,s.kH,.10,.085),kon(s.kV,s.kV+(s.foV-s.kV)*.55,.085,.08),kon(s.kH,s.kH+(s.foH-s.kH)*.55,.085,.08)],.06); kjol=union([kj,benf],.07); kjol=bort(kjol,lambda P:-((P-topp)@ax-(L-fall)),.002) if False else snitt(kjol,lambda P:(P-topp)@ax-(L-fall),.008); band=lambda P:np.abs((P-topp)@ax-(L-fall-.085))-.022
            s.lagg('kjol',kjol,o.get('kjol','vit'),.012)
            if band is not None: s.lagg('band',snitt(veck(kjol,.005,lambda P:np.ones(len(P))),band,.003),'svart',.011)
            s.lagg('skarp',veck(union([cyl(H+up*.075,H+up*.135,.158,.150)],.01),.004,lambda P:np.sin(P[:,2]*400)),'rod')
            for f in s.ben(): s.lagg('ben',f,s.hudm)
            s.lagg('har',s.har(o.get('har','flator' if t=='flicka' else 'knut')),o.get('harmat','svart'),.007)
            if o.get('sjal'):
                sj=union([veck(ell(s.hc+s.Rh@V(0,.02,.03),V(.10,.118,.118)*s.hs,s.Rh),.0,lambda P:np.zeros(len(P))),kon(s.hals+up*.02,s.brost+up*.10,.13,.19),kon(s.aV-up*.02,s.eV*.55+s.aV*.45,.10,.12),kon(s.aH-up*.02,s.eH*.55+s.aH*.45,.10,.12)],.07); sj=bort(sj,ell(s.h(0,-.095,-.015),V(.068,.10,.088)*s.hs,s.Rh),.012); sj=bort(sj,kon(s.hals+fr*.16-up*.02,s.brost+fr*.22-up*.15,.030,.075),.03); s.lagg('sjal',tygb(sj,.009,20),o.get('sjalmat','svart'))
        else:
            ut=s.ben()
            for f in ut: s.lagg('ben',f,s.hudm)
            tr=o.get('byxa',{'soldat':'vit','allierad':'bla','eldare':'mork','bonde':'vit','pojke':'vit','lakare':'mork'}.get(t,'vit')); slut=o.get('byxlangd',.80 if t!='allierad' else .95); vid=1.25 if t in('bonde','pojke','soldat') else 1.1
            by=[ell(H-up*.01,(.145,.118,.12),s.Rb)]+[g for h,k,f in((s.hV,s.kV,s.foV),(s.hH,s.kH,s.foH)) for g in(kon(h,k,.094*vid,.072*vid),kon(k,k+(f-k)*slut,.072*vid,.066*vid))]; s.lagg('byxa',tygb(union(by,.04),.008),tr)
            sk=o.get('skjorta',{'soldat':'rod','allierad':'bla','eldare':None,'bonde':'vit','pojke':'vit','lakare':'vit'}.get(t,'vit'))
            if sk:
                lang=.10 if t in('soldat','allierad','bonde','pojke') else .0
                bl=union([veck(balV,.016,lambda P:np.ones(len(P))),cyl(H+up*.10,H-up*lang,.140,.158,.02),arm(s.aV,s.eV,s.haV,.054,o.get('arm',1.85)),arm(s.aH,s.eH,s.haH,.054,o.get('arm',1.85))],.030); s.lagg('skjorta',tygb(bl,.007),sk)
                if t=='soldat': s.lagg('krage',cyl(s.hals-up*.012,s.hals+up*.028,.066,.060),'svart'); s.lagg('slag',snitt(veck(bl,.005,lambda P:np.ones(len(P))),union([lada(s.brost+fr*.15-up*.02,(.022,.12,.20),.004,s.Rb)],0),.003),'svart',.009)
                if t=='allierad': s.lagg('krage',cyl(s.hals-up*.012,s.hals+up*.03,.066,.060),o.get('slag','rod')); [s.lagg('knapp',ell(s.brost+up*z+fr*.137,(.011,.011,.011)),'ljus',.005) for z in(-.10,-.03,.04,.11)]
            else: s.lagg('bal',balV,s.hudm)
            if t in('soldat','allierad') or o.get('balte'): s.lagg('balte',cyl(H+up*.060,H+up*.100,.157,.155),'svart'); 
            if t in('soldat','allierad') and o.get('rem',1): s.lagg('rem',snitt(veck(balV,.030,lambda P:np.ones(len(P))),lambda P:np.abs((P-s.brost)@nrm(s.va*.75+s.up*.66))-.021,.003),'vit' if t=='allierad' else 'svart')
            if t=='allierad': s.stovlar()
            if t=='allierad' and o.get('sack',1): s.lagg('sack',lada(s.brost-fr*.20+up*.02,(.145,.065,.15),.03,s.Rb),'mork')
            if not o.get('hatt'): s.lagg('har',s.har('kort'),o.get('harmat','svart'),.007)
            if o.get('skagg'): s.lagg('skagg',bort(union([ell(s.h(0,-.045,-.085),V(.050,.050,.050)*s.hs,s.Rh),kon(s.h(-.05,-.02,-.03),s.h(0,-.06,-.095),.018,.03),kon(s.h(.05,-.02,-.03),s.h(0,-.06,-.095),.018,.03)],.02),ell(s.h(0,-.095,-.052),V(.026,.02,.016)*s.hs,s.Rh),.008),o.get('harmat','svart'),.007)
            if o.get('mustasch'): s.lagg('mustasch',union([kon(s.h(0,-.097,-.040),s.h(x*.036,-.083,-.049),.008,.004) for x in(-1,1)],.006),o.get('harmat','svart'),.005)
        s.hatt(o.get('hatt') or '')
    def hatt(s,sort):
        h,R,k=s.h,s.Rh,s.hs*s.o.get('hattskala',1); E=lambda c,r:ell(h(*c),V(*r)*k,R); up=R@V(0,0,1); fr=R@V(0,-1,0)
        if sort=='kepi':       # läderkask i kepimodell med skärm
            a=h(0,.008,.055+s.o.get('hatthojd',0)); s.lagg('kepi',union([cyl(a,a+up*.105*k+fr*-.006,.092*k,.084*k,.008)],0),s.o.get('hattmat','svart'),.008); s.lagg('skarm',snitt(E((0,-.075,.058+s.o.get('hatthojd',0)),(.085,.075,.012)),plan(h(0,-.045,0),-fr),.004),'svart',.007); s.lagg('hattband',cyl(a+up*.004,a+up*.028*k,.0945*k,.093*k,.002),s.o.get('bandmat','rod'),.007)
            s.lagg('nacke',s.har('kort'),s.o.get('harmat','svart'),.008)
        if sort in('hog','halm'):
            a=h(0,.008,.060); hj=.145 if sort=='hog' else .085; s.lagg('hatt',union([cyl(a,a+up*hj*k,.090*k,(.098 if sort=='hog' else .078)*k,.014),veck(ell(a,V(.185 if sort=='halm' else .140,.185 if sort=='halm' else .140,.012)*k,R),.004,lambda P:np.sin(np.arctan2((P-a)@(R@V(0,1,0)),(P-a)@(R@V(1,0,0)))*5))],.012),'svart' if sort=='hog' else 'ljus',.009); s.lagg('hattband',cyl(a+up*.010,a+up*.034*k,.094*k,.0945*k,.002),'svart' if sort=='halm' else 'mork',.008); s.lagg('nacke',s.har('kort'),s.o.get('harmat','svart'),.008)
        if sort=='duk': s.lagg('duk',veck(bort(E((0,.016,.046),(.090,.103,.096)),E((0,-.085,-.020),(.075,.085,.082)),.012),.004,lambda P:brus(P,60)),s.o.get('hattmat','vit'),.008)
def _bas(d):
    d=nrm(d); a=V(1,0,0) if abs(d[0])<.9 else V(0,1,0); x=nrm(np.cross(a,d)); return np.stack([x,np.cross(d,x),d],1)
