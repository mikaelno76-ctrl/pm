#!/usr/bin/env python3
"""Bläddrar igenom bilderboken och spelar alla småspel med ett provfinger.
   python3 test/bok.py                    alla fem språken i flera storlekar (bara bladen), och spelen på svenska
   python3 test/bok.py --blad fr          bara bladen på ett språk
   python3 test/bok.py --spel 375x553     bara spelen, i en annan storlek
Kollar att inget går sönder, att all text ryms på sitt blad, att sidorna går att nå med tryck, svep och bakåtknapp,
och att varje spel går att spela klart. Kräver playwright och Chrome (CHROME=/sökväg om den ligger på annat ställe)."""
import functools, http.server, json, math, os, sys, threading, time
from playwright.sync_api import sync_playwright
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fel = []

class Tyst(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Tyst, directory=ROT)); threading.Thread(target=srv.serve_forever, daemon=True).start()

def sida(b, storlek, lang, q=''):
    w, h = (int(x) for x in storlek.split('x')); c = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=1.5, has_touch=True, is_mobile=True, locale='sv-SE'); s = c.new_page(); s.namn = f'{lang} {storlek}'
    s.on('pageerror', lambda e: fel.append(f'{s.namn}: {e}')); s.on('response', lambda r: fel.append(f'{s.namn}: {r.status} {r.url}') if r.status >= 400 and '127.0.0.1' in r.url else None)
    s.goto(f'http://127.0.0.1:{srv.server_port}/index.html?test=1&lang={lang}{q}'); s.wait_for_timeout(400); return s

def blad(b, lang, storlek):
    s = sida(b, storlek, lang); n = s.evaluate('BOKTEST.antal'); minst = 99
    for i in range(n):
        s.evaluate(f'BOKTEST.visa({i},0)'); s.wait_for_timeout(60)
        o = s.evaluate("""(()=>{const b=BOKTEST.blad(),u=b.querySelector('.under');if(!u)return null;const p=u.querySelector('.txt'),r=b.querySelector('.bild').getBoundingClientRect(),B=b.getBoundingClientRect(),k=[...b.querySelectorAll('button')].map(x=>x.getBoundingClientRect());
          return {id:b.dataset.id,over:p?u.scrollHeight-u.clientHeight:0,st:p?parseFloat(getComputedStyle(p).fontSize):99,bild:r.width/B.width,ut:r.right>B.right+1||r.left<B.left-1,kn:k.some(r=>r.height<47.5||r.right>B.right+1),tom:!!p&&!p.textContent.trim()}})()""")
        if not o: continue
        minst = min(minst, o['st'])
        if o['over'] > 2: fel.append(f"{s.namn}: texten ryms inte på {o['id']} ({o['over']} bildpunkter för mycket)")
        if o['ut'] or o['tom'] or o['kn']: fel.append(f"{s.namn}: {o}")
        if o['bild'] < (.2 if innerland(storlek) else .5): fel.append(f"{s.namn}: bilden blir för liten på {o['id']} ({o['bild']:.2f})")
    print(f'  {s.namn}: {n} blad, minsta text {minst:.0f}'); s.context.close()
def innerland(st): w, h = (int(x) for x in st.split('x')); return w > h

def finger(s):
    """Riktiga pekhändelser: varje gång fingret sätts ner får det ett nytt nummer, som på en telefon."""
    c = s.context.new_cdp_session(s); nr = [0]
    def till(x, y): r = s.evaluate("(()=>{const r=document.getElementById('sp-duk').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); return r[0] + x / 900 * r[2], r[1] + y / 1300 * r[3]
    def sk(t, P): c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': p[0], 'y': p[1], 'id': nr[0]} for p in P]})
    def dra(P, n=12, v=14, skarm=False):
        T = (lambda *p: p) if skarm else till; nr[0] += 1; sk('touchStart', [T(*P[0])])
        for a, b in zip(P, P[1:]):
            for i in range(1, n + 1): sk('touchMove', [T(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)]); s.wait_for_timeout(v)
        sk('touchEnd', [])
    def hall(p, ms): nr[0] += 1; sk('touchStart', [till(*p)]); s.wait_for_timeout(ms); sk('touchEnd', [])
    return dra, hall

def spel(b, storlek, lang='sv'):
    s = sida(b, storlek, lang); dra, hall = finger(s); S = lambda k: s.evaluate(f'(()=>{{const n=BokSpel.nu();return n?n.S.{k}:null}})()')
    def borja(id): s.evaluate(f"BOKTEST.visa('{id}.in',0)"); s.wait_for_timeout(900); s.click('.spelknappar .knapp'); s.wait_for_timeout(1500)
    def sluta(id, vill):
        t = time.time()
        while S('slut') is not True and time.time() - t < 15: s.wait_for_timeout(200)
        if S('slut') is not True: fel.append(f'{s.namn}: {id} blev inte klart'); s.evaluate("BokSpel.nu()&&BokSpel.nu().ut('bak')"); return
        s.wait_for_timeout(450); s.click('#sp-vidare'); s.wait_for_timeout(300); r = s.evaluate('BOKTEST.L.res')[id]; print(f'  {id}: {r}')
        if r != vill: fel.append(f'{s.namn}: {id} gav {r}, väntade {vill}')
    borja('rals'); dra([(205, 1113), (430, 1050), (600, 925), (704, 692)], 18)
    while S('fas') != 'dra' or S('led') != 1: s.wait_for_timeout(150)
    dra([(704, 692), (470, 430), (235, 218)], 26); sluta('rals', 'ja')         # rakt genom kullen: rälsen ska gå runt
    borja('maskin'); hall((519, 580), 1700); s.wait_for_timeout(900); hall((368, 372), 1700)
    while S('fas') != 'kil': s.wait_for_timeout(150)
    for i in range(5): hall((519, 891), 60); s.wait_for_timeout(190)      # snabba slag ska räknas allihop
    if S('slag') != 5: fel.append(f"{s.namn}: fem snabba hammarslag räknades som {S('slag')}")
    sluta('maskin', 'ja')
    borja('band'); dra([(408 + 190 * math.cos(a / 16 * 2 * math.pi + 1.5), 768 + 220 * math.sin(a / 16 * 2 * math.pi + 1.5)) for a in range(16 * 5 + 16)], 1, 48); sluta('band', 'ja')
    borja('vatten'); J = s.evaluate('BOK.LAGER.stig'); [dra(J[k], 3) for k in ('s1', 's3', 's2')]
    while S('fas') != 'lock': s.wait_for_timeout(150)
    dra([(450, 1130), (768, 450)]); s.wait_for_timeout(1000); dra([(450, 1130), (396, 719)]); sluta('vatten', 'ja')      # ett fel vatten är tillåtet
    borja('tross')
    for i in range(4): s.wait_for_timeout(1400); hall(s.evaluate('(()=>{const S=BokSpel.nu().S;return S.D.mal(S)})()'), 60)
    sluta('tross', 'ja')
    borja('fest'); E = [(186, 950), (597, 981), (753, 772), (157, 688), (460, 749), (665, 533)]; hall(E[1], 1300)
    while S('slut') is False: e = S('e') or [1]; hall(E[e.index(min(e))], 650)
    sluta('fest', 'ja')
    borja('torg'); dra([(100, 380), (800, 400), (100, 500), (800, 520), (800, 620), (90, 640), (100, 740), (820, 760), (820, 860), (90, 880), (820, 1000), (90, 1020), (820, 1130), (90, 1160), (820, 1230)], 16, 10); sluta('torg', 'ja')
    # trycket, och den som gnider vidare när bilden är klar får inte bläddra bort den
    s.evaluate("BOKTEST.visa('tryck.in',0)"); s.wait_for_timeout(900); x, y, w, h = s.evaluate("(()=>{const r=document.querySelector('.bild canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    for i in range(11): dra([(x + 30, y + h * (.06 + i % 9 * .11)), (x + w - 30, y + h * (.09 + i % 9 * .11))][::1 if i % 2 else -1], 10, 12, True)
    s.wait_for_timeout(1600)
    if s.evaluate("document.querySelector('.txt').textContent") != s.evaluate("BOK.T.s22"): fel.append(f'{s.namn}: trycket kom inte fram, eller bläddrades bort')
    # svep på en spelsida startar spelet, och dubbeltryck på Din tur hoppar inte över det
    s.evaluate("BOKTEST.visa('fest.in',0)"); s.wait_for_timeout(900); dra([(300, 200), (120, 205)], 6, 12, True); s.wait_for_timeout(300)
    if not s.evaluate('!!BokSpel.nu()'): fel.append(f'{s.namn}: svep hoppade över spelet')
    s.evaluate("BokSpel.nu()&&BokSpel.nu().ut('bak')"); s.wait_for_timeout(200); r = s.evaluate("(()=>{const r=document.querySelector('.spelknappar .knapp').getBoundingClientRect();return [r.left+r.width*.8,r.top+r.height*.8]})()")
    for i in range(2): s.touchscreen.tap(*r); s.wait_for_timeout(120)
    if not s.evaluate('!!BokSpel.nu()'): fel.append(f'{s.namn}: dubbeltryck hoppade över spelet')
    s.context.close()

def bladdra(b):
    """Från omslaget med riktiga tryck: öppna, fram, bakåt, svep, bakåtknapp, innehåll, och fortsätt efter omladdning."""
    s = sida(b, '360x640', 'sv'); i = lambda: s.evaluate('BOKTEST.sida()'); s.tap('#omslag .knapp'); s.wait_for_timeout(1100)
    def ska(n, vad): 
        if i() != n: fel.append(f'bläddra: {vad} gav sida {i()}, väntade {n}')
    ska(0, 'öppna'); s.touchscreen.tap(300, 300); s.wait_for_timeout(900); ska(1, 'tryck till höger'); s.touchscreen.tap(300, 500); s.wait_for_timeout(900); ska(2, 'tryck på texten'); s.touchscreen.tap(40, 300); s.wait_for_timeout(900); ska(1, 'tryck till vänster')
    s.tap('#b-fram'); s.wait_for_timeout(900); ska(2, 'pilen'); s.mouse.move(300, 300); s.mouse.down(); s.mouse.move(120, 305, steps=6); s.mouse.up(); s.wait_for_timeout(900); ska(3, 'svep'); s.evaluate('history.back()'); s.wait_for_timeout(1000); ska(2, 'bakåtknappen')
    s.tap('#b-inne'); s.wait_for_timeout(400); s.locator('.kap').nth(7).tap(); s.wait_for_timeout(900)
    if s.evaluate("BOK.SIDOR[BOKTEST.sida()].id") != 's23': fel.append('bläddra: innehållet, kapitel 7')
    s.reload(); s.wait_for_timeout(600)
    if s.locator('#omslag .knapp').count() != 2: fel.append('bläddra: ”Fortsätt läsa” saknas efter omladdning')
    s.locator('#omslag .knapp').first.tap(); s.wait_for_timeout(1000)
    if s.evaluate("BOK.SIDOR[BOKTEST.sida()].id") != 's23': fel.append('bläddra: fortsätter på fel sida')
    print('  bläddra: klart'); s.context.close()

if __name__ == '__main__':
    a = sys.argv[1:]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        if a[:1] == ['--blad']: [blad(b, a[1], st) for st in ('360x640', '375x553', '412x820', '667x331')]
        elif a[:1] == ['--spel']: spel(b, a[1] if len(a) > 1 else '360x640')
        else:
            bladdra(b); [blad(b, l, st) for l in ('sv', 'en', 'fr', 'es', 'it') for st in ('360x640', '375x553', '412x820', '667x331')]; spel(b, '360x640')
        b.close()
    print('\n'.join(fel) if fel else 'Inga fel.'); sys.exit(1 if fel else 0)
