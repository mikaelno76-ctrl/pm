/* Bokens småspel, del 1: ramen runt dem, och Rälsen, Maskinen och Bandaget.
   Reglerna för alla sju:
   - Bilden är 900 × 1300 enheter. Spelet ritar och räknar i dem, ramen sköter skalan.
   - Först visar handen rörelsen på den riktiga bilden. Tiden går inte förrän spelaren har gjort den själv.
   - Ingen kan förlora eller fastna. Hjälpen växer när det dröjer, och ”Hoppa över” finns hela tiden.
   - Allt som hörs syns också. Mål är minst 48 bildpunkter.
   - Spelet lämnar 'ja' eller 'nej' efter sig, och det väljer en av två meningar på nästa sida. Inga poäng.
   Ett spel: { bilder, gor, start(S), steg(S,dt), rita(S,g), ner(S,x,y), dra(S,x,y), upp(S), visa(S) }
     visa(S) ger { typ: 'dra'|'tryck'|'hall', p: [[x,y], …], varv } som handen följer, eller null */
(function () {
'use strict';
var W = 900, H = 1300, SV = '#1c1714', PA = '#efe5cf', TE = '#9c3526', OC = '#c98f3c', BL = '#3f6273', SPEL = {}, bilder = {}, nu = null;
var PI2 = Math.PI * 2;
function slump(n) { var s = n >>> 0; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function avst(a, b, c, d) { return Math.hypot(a - c, b - d); }
function klam(x, a, b) { return x < a ? a : x > b ? b : x; }
function mjukt(u) { u = klam(u, 0, 1); return u * u * (3 - 2 * u); }
function bild(n) { var b = bilder[n]; if (!b) { b = bilder[n] = new Image(); b.decoding = 'async'; b.src = 'bok/spel/' + n + '.webp'; } return b; }
function klar(b) { return b.complete && b.naturalWidth > 0; }
function el(t, k, x) { var e = document.createElement(t); if (k) e.className = k; if (x) e.textContent = x; return e; }

// ── det som ritas likadant i flera spel ──
var rit = {
  // En bild som är beskuren till sin egen kant; BOK.DEL säger var i 900 × 1300 den satt
  del: function (g, n, dx, dy) { var b = bild(n), d = BOK.DEL[n]; if (klar(b)) g.drawImage(b, d[0] + (dx || 0), d[1] + (dy || 0), d[2], d[3]); },
  // En lös bild med mitten i (x, y) och bredden w
  bit: function (g, n, x, y, w, o) { var b = bild(n); if (!klar(b)) return; o = o || {}; var h = w * b.naturalHeight / b.naturalWidth; g.save(); g.translate(x, y); if (o.v) g.rotate(o.v); if (o.sp) g.scale(-1, 1); if (o.a !== undefined) g.globalAlpha *= o.a; g.drawImage(b, -w * (o.ax === undefined ? .5 : o.ax), -h * (o.ay === undefined ? .5 : o.ay), w, h); g.restore(); },
  ring: function (S, g, x, y, r, t, farg) { var p = .5 + .5 * Math.sin(t * 5.2), R = r * (1 + .16 * p), px = 1 / S.k; g.save(); g.lineWidth = 9 * px; g.strokeStyle = PA; g.beginPath(); g.arc(x, y, R, 0, PI2); g.stroke(); g.lineWidth = 5 * px; g.strokeStyle = farg || TE; g.stroke(); g.restore(); },
  bage: function (S, g, x, y, r, u) { var px = 1 / S.k; g.save(); g.lineCap = 'butt'; g.lineWidth = 13 * px; g.strokeStyle = SV; g.beginPath(); g.arc(x, y, r, 0, PI2); g.stroke(); g.lineWidth = 9 * px; g.strokeStyle = PA; g.stroke(); g.strokeStyle = TE; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + PI2 * u); g.stroke(); g.restore(); },
  // Snidade streck som strålar ut: ljud, gnistor, stötar
  streck: function (g, x, y, r0, r1, n, fro, farg, b) { var r = slump(fro | 0); g.save(); g.fillStyle = farg || SV; for (var i = 0; i < n; i++) { var a = (i + r() * .7) / n * PI2, l = r0 + (r1 - r0) * (.55 + .45 * r()), c = Math.cos(a), s = Math.sin(a), w = (b || 6) * (.6 + r() * .6); g.beginPath(); g.moveTo(x + c * r0, y + s * r0); g.lineTo(x + c * (r0 + l) / 2 - s * w / 2, y + s * (r0 + l) / 2 + c * w / 2); g.lineTo(x + c * l, y + s * l); g.lineTo(x + c * (r0 + l) / 2 + s * w / 2, y + s * (r0 + l) / 2 - c * w / 2); g.fill(); } g.restore(); },
  moln: function (g, x, y, r, a, farg) { g.save(); g.globalAlpha *= a; g.fillStyle = farg || PA; g.strokeStyle = SV; g.lineWidth = Math.max(2, r * .09); g.beginPath(); for (var i = 0; i < 7; i++) { var v = i / 7 * PI2 + x, c = x + Math.cos(v) * r * .48, d = y + Math.sin(v) * r * .42; g.moveTo(c + r * .62, d); g.arc(c, d, r * .62, 0, PI2); } g.stroke(); g.fill(); g.restore(); },
  namn: function (g, s, x, y, st, farg) { g.save(); g.font = '800 ' + (st || 34) + 'px Vollkorn, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = (st || 34) * .34; g.strokeStyle = PA; g.strokeText(s, x, y); g.fillStyle = farg || SV; g.fillText(s, x, y); g.restore(); },
  prickar: function (S, g, P, t, farg) { var px = 1 / S.k; g.save(); g.setLineDash([9 * px, 9 * px]); g.lineDashOffset = -t * 26 * px; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineWidth = 8 * px; g.strokeStyle = PA; g.stroke(); g.lineWidth = 4 * px; g.strokeStyle = farg || TE; g.stroke(); g.restore(); },
  hand: function (S, g, x, y, tryck) { var b = bild('g_hand'); if (!klar(b)) return; var h = 118 / S.k, w = h * b.naturalWidth / b.naturalHeight, t = BOK.HANDTIPP; g.save(); g.translate(x, y); g.scale(tryck ? .94 : 1, tryck ? .94 : 1); g.rotate(-.16); g.drawImage(b, -w * t[0], -h * t[1] + (tryck ? 0 : -6 / S.k), w, h); g.restore(); }
};
// Punkten en bit u (0–1) längs en linje
function langs(P, u) { var L = 0, d = [], i; for (i = 1; i < P.length; i++) { d[i] = avst(P[i][0], P[i][1], P[i - 1][0], P[i - 1][1]); L += d[i]; } var s = klam(u, 0, 1) * L; for (i = 1; i < P.length; i++) { if (s <= d[i] || i === P.length - 1) { var k = d[i] ? klam(s / d[i], 0, 1) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; } s -= d[i]; } return P[0]; }

// ── ramen ──
function starta(id, fardig) {
  var D = SPEL[id], S = { id: id, D: D, t: 0, T: 0, ova: true, slut: false, ner: false, x: 0, y: 0, still: 0, k: .4, ko: [], res: 'ja' }, rot = el('div', 'in oppet'), duk = el('canvas'), under = el('div'), text = el('p'), kn = el('div'), ram = 0, sist = 0, av = false, pekare = null, upptid = 0, laddat = false, t00 = performance.now();
  rot.id = 'spel'; duk.id = 'sp-duk'; under.id = 'sp-under'; text.id = 'sp-text'; text.setAttribute('role', 'status'); kn.id = 'sp-knappar';
  var hoppa = el('button', 'lank', BOK.U.hoppa); hoppa.type = 'button'; hoppa.id = 'sp-hoppa'; kn.appendChild(hoppa); under.appendChild(text); under.appendChild(kn); rot.appendChild(duk); rot.appendChild(under);
  document.getElementById('bok').insertBefore(rot, document.getElementById('vrid'));
  var g = duk.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  S.px = function (n) { return n / S.k; };
  S.sag = function (k, o) { o = o || {}; text.textContent = BOK.T[k]; text.classList.remove('ny'); void text.offsetWidth; text.classList.add('ny'); S.sagt = k; S.still = 0; if (!o.tyst && window.Rost) Rost.las(k); };
  S.vanta = function (s, f) { S.ko.push([S.T + s, f]); };
  S.saja = function (k) { if (!S.ova) return; S.ova = false; S.still = 0; Ljud.en('sliper', .35, { takt: 1.5 }); if (k) S.sag(k); };
  S.klart = function (res, k) { if (S.slut) return; S.slut = true; S.res = res; if (k) S.sag(k); hoppa.remove(); var v = el('button', 'knapp', BOK.U.vidare); v.type = 'button'; v.id = 'sp-vidare'; kn.appendChild(v); var t0 = performance.now(); v.addEventListener('click', function () { if (performance.now() - t0 > 350) ut(S.res); }); };
  function ut(res) { if (av) return; av = true; cancelAnimationFrame(ram); removeEventListener('resize', matt); Ljud.musik(null); nu = null; fardig(res, S.data); setTimeout(function () { rot.remove(); }, 30); }
  var fodd = performance.now(); hoppa.addEventListener('click', function () { if (performance.now() - fodd > 700) ut(null); });      // ett dubbeltryck på ”Din tur” får inte hoppa över spelet
  function matt() {
    var b = rot.clientWidth, h = rot.clientHeight, cs = getComputedStyle(duk), m = parseFloat(cs.marginTop) || 0, k = Math.min((b - 4) / W, (h - m - (h < 560 ? 112 : 126)) / H); k = Math.max(.2, k); S.k = k;
    duk.style.width = Math.round(W * k) + 'px'; duk.style.height = Math.round(H * k) + 'px'; duk.width = Math.round(W * k * dpr); duk.height = Math.round(H * k * dpr);
  }
  function ligg() { return innerWidth > innerHeight && innerHeight <= 480; }
  function punkt(e) { var r = duk.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  duk.addEventListener('pointerdown', function (e) { if (!laddat) return; if (pekare !== null && pekare !== e.pointerId && S.ner && !upptid) return; e.preventDefault(); pekare = e.pointerId; try { duk.setPointerCapture(pekare); } catch (x) {} Ljud.start(); var p = punkt(e); S.x = p[0]; S.y = p[1]; S.still = 0; var igen = upptid > 0; upptid = 0; if (S.ner && !igen) return; if (igen && !S.slut && D.upp) D.upp(S, S.x, S.y); S.ner = true; if (!S.slut && D.ner) D.ner(S, p[0], p[1]); });
  duk.addEventListener('pointermove', function (e) { if (e.pointerId !== pekare || !S.ner) return; var L = e.getCoalescedEvents && D.fin ? e.getCoalescedEvents() : null; (L && L.length ? L : [e]).forEach(function (q) { var p = punkt(q); S.x = p[0]; S.y = p[1]; if (!S.slut && D.dra) D.dra(S, p[0], p[1]); }); S.still = 0; });
  // Lyfter fingret ett ögonblick i en skakig bil räknas det som kvar
  function slapp(e) { if (e.pointerId !== pekare) return; if (D.gripe) upptid = .25; else upp(); }
  function upp() { upptid = 0; pekare = null; if (!S.ner) return; S.ner = false; if (!S.slut && D.upp) D.upp(S, S.x, S.y); }
  duk.addEventListener('pointerup', slapp); duk.addEventListener('pointercancel', slapp);
  duk.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false }); rot.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function steg(dt) {
    S.T += dt; if (!S.ner) S.still += dt; if (upptid) { upptid -= dt; if (upptid <= 0) upp(); }
    for (var i = S.ko.length - 1; i >= 0; i--) if (S.ko[i][0] <= S.T) { var f = S.ko.splice(i, 1)[0][1]; f(); }
    if (!S.slut) { if (!S.ova) S.t += dt; D.steg(S, dt); if (S.ova && S.still > 8 && !S.om) { S.om = true; S.sag(S.sagt); S.still = 0; } } else if (D.efter) D.efter(S, dt);
  }
  function rita() {
    g.setTransform(duk.width / W, 0, 0, duk.height / H, 0, 0); g.clearRect(0, 0, W, H); g.save(); D.rita(S, g); g.restore();
    if (!S.slut && !S.ner && (S.ova ? S.T > .7 && S.still > .5 : S.still > (D.hjalp || 7))) {
      var v = D.visa && D.visa(S);
      if (v) { var tid = v.varv || 2.6, u = ((S.ova ? S.T - .7 : S.still) % tid) / tid, q;
        if (v.typ === 'dra') { q = langs(v.p, mjukt((u - .12) / .7)); g.globalAlpha = u < .08 ? u / .08 : u > .9 ? (1 - u) / .1 : 1; rit.hand(S, g, q[0], q[1], u > .1 && u < .84); }
        else if (v.typ === 'tryck') { q = v.p[0]; var ne = u > .45 && u < .62; rit.hand(S, g, q[0], q[1] + (ne ? 0 : S.px(14) * Math.abs(Math.cos(u * Math.PI))), ne); if (ne) rit.streck(g, q[0], q[1], S.px(14), S.px(30), 9, 3, SV, S.px(3)); }
        else { q = v.p[0]; var hal = u > .22 && u < .86; rit.hand(S, g, q[0], q[1] + (hal ? 0 : S.px(14)), hal); if (hal) rit.bage(S, g, q[0], q[1], S.px(30), (u - .22) / .64); }
        g.globalAlpha = 1; }
    }
  }
  function varv(nu_) { if (av) return; ram = requestAnimationFrame(varv); var dt = Math.min(.05, (nu_ - sist) / 1000 || 0); sist = nu_; if (ligg() || document.hidden || S.frys) return;
    // På ett långsamt nät väntar spelet in sina bilder, men aldrig mer än åtta sekunder
    if (!laddat) { laddat = D.bilder.every(function (n) { return klar(bild(n)); }) || performance.now() - t00 > 8000; if (!laddat) { rot.style.opacity = .35; return; } rot.style.opacity = ''; }
    steg(dt); rita(); }
  matt(); addEventListener('resize', matt); nu = { S: S, ut: ut, steg: steg, rita: rita, duk: duk };
  D.start(S); S.sag(D.gor); hoppa.focus({ preventScroll: true }); hoppa.blur(); ram = requestAnimationFrame(varv);
  return nu;
}
window.BokSpel = { SPEL: SPEL, rit: rit, bild: bild, klar: klar, slump: slump, avst: avst, klam: klam, mjukt: mjukt, langs: langs, starta: starta, nu: function () { return nu; }, ladda: function (id) { SPEL[id].bilder.concat('g_hand').forEach(bild); } };

// ═════════ 1. Rälsen ═════════
var R = { asu: [205, 1113], luq: [704, 692], leo: [235, 218], hinder: [['sjo', 434, 902, 128, 92], ['kulle', 486, 413, 156, 98], ['lund', 150, 590, 122, 128]], led: [[[205, 1113], [420, 1070], [600, 925], [704, 692]], [[704, 692], [560, 590], [385, 548], [298, 400], [235, 218]]] };
var ST = 26;
// Rälsen som ritad: slipers och två skenor. lucka = uppriven (kapitel 9)
rit.rals = function (g, P, lucka) {
  if (P.length < 2) return; var n = P.length, r = slump(77), i, T = [], borta = [];
  for (i = 0; i < n; i++) { var a = P[Math.max(0, i - 2)], b = P[Math.min(n - 1, i + 2)], l = avst(a[0], a[1], b[0], b[1]) || 1; T.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]); borta.push(false); }
  if (lucka) for (i = 5; i < n - 4;) { var k = 3 + Math.floor(r() * 6); for (var j = 0; j < k && i + j < n - 3; j++) borta[i + j] = true; i += k + 3 + Math.floor(r() * 5); }
  g.save(); g.lineCap = 'butt';
  for (i = 0; i < n; i++) { var t = T[i], v = Math.atan2(t[1], t[0]) + (r() - .5) * .14, bo = borta[i], x = P[i][0], y = P[i][1], hl = 19 + r() * 4, br = 4.6 + r() * 1.6; if (bo) { if (r() < .55) continue; v += (r() - .5) * 2.4; x += (r() - .5) * 60; y += (r() - .5) * 60; }
    g.save(); g.translate(x, y); g.rotate(v); g.fillStyle = bo ? '#4a3826' : SV; g.beginPath(); g.moveTo(-br, -hl); g.lineTo(br * .8, -hl + 1.5); g.lineTo(br, hl); g.lineTo(-br * .8, hl - 1.5); g.fill(); g.restore(); }
  [-1, 1].forEach(function (s) { [[7.5, SV], [3, PA]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0]; g.beginPath(); var pa = false; for (i = 0; i < n; i++) { var x = P[i][0] - T[i][1] * 10 * s, y = P[i][1] + T[i][0] * 10 * s; if (borta[i]) { if (pa && s > 0 === (i % 2 > 0)) g.quadraticCurveTo(x, y, x - T[i][1] * 34 * s, y + T[i][0] * 34 * s); pa = false; } else if (pa) g.lineTo(x, y); else { g.moveTo(x, y); pa = true; } } g.stroke(); }); });
  g.restore();
};
rit.tag = function (g, P, s, t) {      // tåget s punkter in på banan, sett från sidan
  var vis = function (n, namn, w) { n = klam(n, 0, P.length - 1.01); var i = Math.floor(n), a = P[i], b = P[i + 1], k = n - i, c = P[Math.min(P.length - 1, i + 4)], d = P[Math.max(0, i - 4)], sp = c[0] > d[0], v = klam(Math.atan2(c[1] - d[1], Math.abs(c[0] - d[0])), -.5, .5); var x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; rit.bit(g, namn, x, y - 24 + Math.sin(t * 22 + n) * 1.6, w, { sp: sp, v: sp ? v : -v }); return [x + (sp ? 34 : -34), y - 70]; };
  vis(s - 4.9, 'g_vagn', 112); return vis(s, 'g_lok', 138);
};
rit.orter = function (g, ar) { rit.namn(g, 'Asunción', 236, 1202, 40); rit.namn(g, 'Luque' + (ar ? ' 1861' : ''), 716, 806, 40); rit.namn(g, 'Cerro León' + (ar > 1 ? ' 1864' : ''), 300, 306, 40); };
BOK.RALS = function () { var P = []; R.led.forEach(function (L) { var n = Math.round(1100 / ST / 1.55), i; for (i = 0; i <= n; i++) { var u = i / n * (L.length - 1), k = Math.min(L.length - 2, Math.floor(u)), f = u - k, p = [L[Math.max(0, k - 1)], L[k], L[k + 1], L[Math.min(L.length - 1, k + 2)]]; P.push([0, 1].map(function (q) { var a = p[0][q], b = p[1][q], c = p[2][q], d = p[3][q]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); })); } }); return P; };
SPEL.rals = {
  gor: 'rals.gor', bilder: ['g_rals', 'g_lok', 'g_vagn'], fin: true, hjalp: 6,
  start: function (S) { S.P = [R.asu.slice()]; S.led = 0; S.fas = 'dra'; S.v = -.3; S.grepp = false; S.sagtH = {}; S.ljudT = 0; S.stot = 0; S.bruten = 0; S.rok = []; S.klar = []; },
  mal: function (S) { return S.led ? R.leo : R.luq; },
  ner: function (S, x, y) { if (S.fas !== 'dra') return; var p = S.P[S.P.length - 1]; S.grepp = avst(x, y, p[0], p[1]) < Math.max(150, S.px(62)); if (!S.grepp && S.ova) S.still = 99; },
  dra: function (S) { if (S.fas !== 'dra' || S.grepp) return; var p = S.P[S.P.length - 1]; if (avst(S.x, S.y, p[0], p[1]) < S.px(48)) S.grepp = true; },
  upp: function (S) { S.grepp = false; },
  lagg: function (S, x, y) {      // en sliper till, åt fingret till men runt det som är i vägen
    var p = S.P[S.P.length - 1], m = this.mal(S), vill = Math.atan2(y - p[1], x - p[0]), d = avst(x, y, p[0], p[1]), dv = Math.atan2(Math.sin(vill - S.v), Math.cos(vill - S.v)), mx = S.P.length < 3 ? 4 : d < 90 ? 1.3 : .62; S.v += klam(dv, -mx, mx);
    var q = [klam(p[0] + Math.cos(S.v) * ST, 128, 862), klam(p[1] + Math.sin(S.v) * ST, 70, 1240)];
    for (var i = 0; i < R.hinder.length; i++) { var h = R.hinder[i], a = (q[0] - h[1]) / h[3], b = (q[1] - h[2]) / h[4], l = Math.hypot(a, b); if (l >= 1) continue;
      var v0 = Math.atan2((p[1] - h[2]) / h[4], (p[0] - h[1]) / h[3]), vm = Math.atan2((y - h[2]) / h[4], (x - h[1]) / h[3]), vs = Math.atan2((m[1] - h[2]) / h[4], (m[0] - h[1]) / h[3]), inne = Math.hypot((x - h[1]) / h[3], (y - h[2]) / h[4]) < 1.05, df = Math.atan2(Math.sin((inne ? vs : vm) - v0), Math.cos((inne ? vs : vm) - v0)), v1 = v0 + (df < 0 ? -1 : 1) * ST / Math.max(40, Math.hypot(Math.sin(v0) * h[3], Math.cos(v0) * h[4]));
      q = [h[1] + Math.cos(v1) * h[3] * 1.01, h[2] + Math.sin(v1) * h[4] * 1.01]; S.v = Math.atan2(q[1] - p[1], q[0] - p[0]); if (!S.sagtH[h[0]]) { S.sagtH[h[0]] = true; S.sag('rals.' + h[0]); S.stot = .4; } }
    if (avst(q[0], q[1], p[0], p[1]) < 3) return false; S.P.push(q); if (S.T - S.ljudT > .07) { S.ljudT = S.T; Ljud.en('sliper', .28); if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) {} } return true;
  },
  steg: function (S, dt) {
    var m = this.mal(S), n, p; S.stot = Math.max(0, S.stot - dt);
    if (S.fas === 'dra') {
      // Dröjer det länge, eller ringlar den runt för mycket, lägger laget resten själva
      var sjalv = (!S.ova && S.still > 14) || S.P.length > (S.led ? 230 : 130); if (sjalv && !S.sjalv) { S.sjalv = 1; }
      if (S.sjalv) { S.takt = (S.takt || 0) + dt; if (S.takt > .045) { S.takt = 0; var L = R.led[S.led], b = null, bd = 1e9; p = S.P[S.P.length - 1]; for (n = 1; n < L.length; n++) if (avst(L[n][0], L[n][1], m[0], m[1]) < avst(p[0], p[1], m[0], m[1]) - 20 && avst(L[n][0], L[n][1], p[0], p[1]) < bd) { bd = avst(L[n][0], L[n][1], p[0], p[1]); b = L[n]; } b = b || m; this.lagg(S, b[0], b[1]); } }
      else if (S.ner && S.grepp) for (n = 0; n < 4; n++) { p = S.P[S.P.length - 1]; if (avst(S.x, S.y, p[0], p[1]) < ST * 1.35) break; if (!this.lagg(S, S.x, S.y)) break; if (this.framme(S, m)) break; }
      if (S.ova && S.P.length > 6) { S.ova = false; }
      if (S.fas === 'dra') this.framme(S, m);
    } else if (S.fas === 'tag') {
      S.s += dt * S.fart; if (Math.random() < dt * 9 && S.rokP) S.rok.push([S.rokP[0], S.rokP[1], 0]); S.tuff = (S.tuff || 0) - dt; if (S.tuff < 0) { S.tuff = .23; Ljud.en('tuff', .34); }
      if (S.s >= S.P.length - 1) { S.led++; S.klar.push(1); if (S.led < 2) { S.fas = 'dra'; S.sjalv = 0; S.v = Math.PI; S.grepp = false; S.sag('rals.mitt'); } else this.fardig(S); }
    }
    S.rok.forEach(function (r) { r[2] += dt; r[1] -= dt * 30; r[0] += dt * 12; }); S.rok = S.rok.filter(function (r) { return r[2] < 1.4; });
  },
  efter: function (S, dt) { S.rok.forEach(function (r) { r[2] += dt; r[1] -= dt * 30; }); S.rok = S.rok.filter(function (r) { return r[2] < 1.4; }); },
  framme: function (S, m) { var p = S.P[S.P.length - 1]; if (avst(p[0], p[1], m[0], m[1]) > 66) return false; var n = Math.max(1, Math.round(avst(p[0], p[1], m[0], m[1]) / ST)), i; for (i = 1; i <= n; i++) S.P.push([p[0] + (m[0] - p[0]) * i / n, p[1] + (m[1] - p[1]) * i / n]); this.jamna(S, S.led ? S.fran : 0); S.fas = 'tag'; S.grepp = false; S.s = S.led ? S.fran : 0; S.fran = S.P.length - 1; S.fart = (S.P.length - 1 - S.s) / 2.6; Ljud.en('vissla', .3); return true; },
  // Handens skak slätas ut, sedan läggs slipersen jämnt igen. Rälsen hålls utanför sjön, kullen och träden.
  jamna: function (S, fr) {
    var P = S.P.slice(fr).map(function (p) { return p.slice(); }), v, i, n = P.length; if (n < 6) return;
    for (v = 0; v < 14; v++) { var Q = P.map(function (p) { return p.slice(); }); for (i = 1; i < n - 1; i++) { Q[i] = [(P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4]; R.hinder.forEach(function (h) { var a = (Q[i][0] - h[1]) / h[3], b = (Q[i][1] - h[2]) / h[4], l = Math.hypot(a, b); if (l < 1 && l > .01) Q[i] = [h[1] + a / l * h[3], h[2] + b / l * h[4]]; }); } P = Q; }
    var L = 0; for (i = 1; i < n; i++) L += avst(P[i][0], P[i][1], P[i - 1][0], P[i - 1][1]); var m = Math.max(4, Math.round(L / ST)); S.P.length = fr; for (i = fr ? 0 : 0; i <= m; i++) S.P.push(langs(P, i / m));
  },
  fardig: function (S) { var L = 0, i; for (i = 1; i < S.P.length; i++) L += avst(S.P[i][0], S.P[i][1], S.P[i - 1][0], S.P[i - 1][1]); var rak = L < 1.42 * (avst(205, 1113, 704, 692) + avst(704, 692, 235, 218)); S.data = S.P.map(function (p) { return [Math.round(p[0]), Math.round(p[1])]; }); S.klart(rak ? 'ja' : 'nej', rak ? 'rals.ja' : 'rals.nej'); },
  visa: function (S) { if (S.fas !== 'dra' || S.sjalv) return null; var L = R.led[S.led].slice(1), p = S.P[S.P.length - 1], m = this.mal(S); L = L.filter(function (q) { return avst(q[0], q[1], m[0], m[1]) < avst(p[0], p[1], m[0], m[1]) - 10; }); return { typ: 'dra', p: [p].concat(L.length ? L : [m]), varv: 3 }; },
  rita: function (S, g) {
    var b = bild('g_rals'); if (klar(b)) g.drawImage(b, S.stot ? Math.sin(S.stot * 60) * 4 : 0, 0, W, H); var v = S.fas === 'dra' && (S.ova || S.still > 5) && !S.ner ? this.visa(S) : null; if (v) rit.prickar(S, g, v.p, S.T);
    rit.rals(g, S.P); rit.orter(g, S.klar.length); var m = this.mal(S);
    if (S.fas === 'tag' || S.led) { S.rokP = rit.tag(g, S.P, S.fas === 'tag' ? S.s : S.fran, S.fas === 'tag' ? S.T : 0); }
    S.rok.forEach(function (r) { rit.moln(g, r[0], r[1], 9 + r[2] * 15, 1 - r[2] / 1.4); });
    if (S.fas === 'dra' && !S.slut && !S.sjalv) { var p = S.P[S.P.length - 1]; rit.ring(S, g, p[0], p[1], S.px(S.grepp ? 30 : 23), S.T); rit.ring(S, g, m[0], m[1], S.px(15), S.T + 1, SV); }
  }
};

// ═════════ 2. Maskinen ═════════
var M = { vev: [519, 891], rr: 71, kors: [519, 592], ror: [368, 372], ventil: [718, 493], vr: 50, l: 228 };
SPEL.maskin = {
  gor: 'maskin.gor', bilder: ['g_maskin', 'g_vevskiva', 'g_stang', 'g_kors', 'g_hammare', 'g_kanna'], gripe: true, hjalp: 4,
  start: function (S) { S.v = .6; S.fart = 2.1; S.fel = 0; S.hall = 0; S.slag = 0; S.hamm = 0; S.ljus = 0; S.fas = 'fel'; S.synk = 0; S.anga = []; S.ljudT = .8; S.dunk = 0; Ljud.scen('rum:.6 eld:.25'); },
  plats: function (S) { return S.fel === 0 ? [M.kors[0], M.kors[1] - 14] : S.fel === 1 ? M.ror : M.vev; },
  traff: function (S, x, y) { var p = this.plats(S); return avst(x, y, p[0], p[1]) < Math.max(105, S.px(58)); },
  ner: function (S, x, y) {
    if (S.fas === 'kil' && this.traff(S, x, y) && S.hamm <= .12) { S.ova = false; S.hamm = .26; S.slag++; Ljud.en('klang', .5, { t0: .07, takt: .8 + S.slag * .06 }); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {} if (S.slag >= 5) { S.fas = 'gang'; S.synk = 0; S.vanta(.5, function () { S.sag('maskin.slut'); Ljud.en('tuff', .5); }); } }
  },
  steg: function (S, dt) {
    var self = this, mal = S.fas === 'kil' ? 0 : 2.1, f0 = S.v; S.fart += (mal - S.fart) * Math.min(1, dt * (mal ? 1.2 : 5)); S.v += S.fart * dt; S.hamm = Math.max(0, S.hamm - dt); S.ljudT -= dt;
    if (Math.floor(f0 / Math.PI) !== Math.floor(S.v / Math.PI) && S.fart > .6) Ljud.en('tuff', .26, { takt: .7 });
    if (S.fas === 'fel') {
      if (S.ljudT < 0) { S.ljudT = S.fel ? .62 : 1.05; Ljud.en(S.fel ? 'pys' : 'gnissel', S.fel ? .22 : .16); }
      var pa = S.ner && this.traff(S, S.x, S.y); S.hall = klam(S.hall + (pa || S.still > 14 ? dt / 1.15 : -dt * .6), 0, 1);      // dröjer det länge tar Julián det själv
      if (S.fel === 1 && Math.random() < dt * 14 * (1 - S.hall)) S.anga.push([M.ror[0], M.ror[1], 0, (Math.random() - .5) * 60, -60 - Math.random() * 60]);
      if (S.hall >= 1) { S.hall = 0; S.fel++; S.fas = 'mellan'; Ljud.en('sliper', .4, { takt: 1.4 }); if (S.fel === 1) { S.ova = false; S.vanta(.5, function () { S.sag('maskin.olja'); S.fas = 'fel'; S.ljudT = 0; S.still = 0; }); } else S.vanta(.9, function () { Ljud.en('klang', .6, { takt: .6 }); S.fas = 'kil'; S.stot = .5; S.sag('maskin.kil'); }); }
    }
    if (S.fas === 'kil' && S.still > 14 && S.hamm <= 0) { S.sjalv = (S.sjalv || 0) + dt; if (S.sjalv > .5) { S.sjalv = 0; var st = S.still; this.ner(S, M.vev[0], M.vev[1]); S.still = st; } }
    if (S.fas === 'gang') { S.synk += dt; S.ljus = mjukt((S.synk - .8) / 3.4); if (S.synk > 4.2 && !S.slut) S.klart('ja'); }
    S.stot = Math.max(0, (S.stot || 0) - dt); S.anga.forEach(function (a) { a[2] += dt; a[0] += a[3] * dt; a[1] += a[4] * dt; }); S.anga = S.anga.filter(function (a) { return a[2] < 1; });
  },
  efter: function (S, dt) { S.v += S.fart * dt; S.fart += (2.1 - S.fart) * dt; S.ljus = Math.min(1, S.ljus + dt * .3); },
  visa: function (S) { return S.fas === 'kil' ? { typ: 'tryck', p: [M.vev], varv: 1.3 } : S.fas === 'fel' ? { typ: 'hall', p: [this.plats(S)], varv: 2.4 } : null; },
  rita: function (S, g) {
    var sk = S.stot ? Math.sin(S.stot * 90) * 7 * S.stot : 0; g.translate(sk, 0); var b = bild('g_maskin'); if (klar(b)) g.drawImage(b, 0, 0, W, H);
    // ventilen: natt, sedan gryning
    var u = S.ljus, x = M.ventil[0], y = M.ventil[1], r = M.vr; if (u > 0) { g.save(); g.beginPath(); g.arc(x, y, r, 0, PI2); g.clip(); g.fillStyle = BL; g.globalAlpha = Math.min(1, u * 2); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = klam(u * 2 - .6, 0, 1); g.fillStyle = PA; g.fillRect(x - r, y - r, 2 * r, r * 1.35); g.fillStyle = '#d9662b'; g.beginPath(); g.arc(x - 8, y + r * .62 - u * r * .62, r * .36, 0, PI2); g.fill(); g.restore(); g.save(); g.globalAlpha = .28 * klam(u * 2 - .7, 0, 1); g.fillStyle = PA; g.beginPath(); g.moveTo(x - r * .8, y - r * .5); g.lineTo(x + r * .5, y + r * .8); g.lineTo(560, 1210); g.lineTo(130, 1210); g.fill(); g.restore(); }
    // de rörliga delarna
    var px = M.vev[0] + Math.sin(S.v) * M.rr, py = M.vev[1] - Math.cos(S.v) * M.rr, dx = px - M.kors[0], ky = py - Math.sqrt(M.l * M.l - dx * dx);
    rit.del(g, 'g_kors', 0, ky - M.kors[1]); g.save(); g.translate(M.vev[0], M.vev[1]); g.rotate(S.v); g.translate(-M.vev[0], -M.vev[1]); rit.del(g, 'g_vevskiva'); g.restore();
    g.save(); g.translate(px, py); g.rotate(Math.atan2(M.kors[0] - px, py - ky)); g.translate(-M.kors[0], -(M.kors[1] + M.l)); rit.del(g, 'g_stang'); g.restore();
    if (S.fas === 'kil' || S.fas === 'gang') { var sl = Math.min(5, S.slag), ut = 46 - sl * 8; g.save(); g.translate(M.vev[0], M.vev[1]); g.rotate(.5); g.fillStyle = OC; g.strokeStyle = SV; g.lineWidth = 4; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-13, -ut - 8); g.lineTo(13, -ut - 8); g.lineTo(9, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    var p = this.plats(S), t = S.T;
    if (S.fas === 'fel') {
      if (S.fel === 0) rit.streck(g, p[0], p[1], S.px(26), S.px(26 + 20 * (1 - S.hall)), 14, Math.floor(t * 9), PA, S.px(4));
      S.anga.forEach(function (a) { rit.moln(g, a[0], a[1], 16 + a[2] * 34, 1 - a[2]); });
      if (S.ova || S.still > 2.5 || S.hall > 0 || S.fel === 1) rit.ring(S, g, p[0], p[1], S.px(36), t);
      if (S.hall > .02) rit.bage(S, g, p[0], p[1], S.px(38), S.hall);
      if (S.ner && S.fel === 0 && this.traff(S, S.x, S.y)) rit.bit(g, 'g_kanna', p[0] + 20, p[1] - 30, 250, { ax: .07, ay: .5, v: .12 * Math.sin(t * 6) });
    } else S.anga.forEach(function (a) { rit.moln(g, a[0], a[1], 16 + a[2] * 34, 1 - a[2]); });
    if (S.fas === 'kil') { rit.ring(S, g, p[0], p[1], S.px(40), t); }
    if (S.fas === 'kil' || S.hamm > 0) { var h = S.hamm > 0 ? Math.sin((1 - S.hamm / .26) * Math.PI) : 0; rit.bit(g, 'g_hammare', M.vev[0] + 62, M.vev[1] - 92, 270, { ax: .25, ay: .25, v: .55 - h * 1.05 }); if (S.hamm > .04 && S.hamm < .2) rit.streck(g, M.vev[0] + 24, M.vev[1] - 46, 20, 110, 11, S.slag * 7, PA, 11); }
  }
};

// ═════════ 3. Bandaget ═════════
var B = { mitt: [408, 768], band: [[267, 769], [337, 768], [408, 768], [479, 768], [550, 767]] };
SPEL.band = {
  gor: 'band.gor', bilder: ['g_band', 'g_band0', 'g_band1', 'g_band2', 'g_band3', 'g_band4', 'g_ramon0', 'g_ramon1'], fin: true, hjalp: 5,
  start: function (S) { S.varv = 0; S.v = null; S.rikt = 0; S.hast = 0; S.varvT = 0; S.rulle = [275, 995]; S.knarr = 0; S.lugn = 0; Ljud.scen('rum:.6'); },
  ner: function (S, x, y) { S.v = Math.atan2(y - B.mitt[1], x - this.cx(S)); S.rulle = [x, y]; },
  cx: function (S) { return B.band[Math.min(4, Math.floor(S.varv))][0]; },
  dra: function (S, x, y) {
    S.rulle = [x, y]; if (S.varv >= 5) return; var cx = this.cx(S), cy = B.mitt[1]; if (avst(x, y, cx, cy) < S.px(18)) { S.v = null; return; } var v = Math.atan2(y - cy, x - cx); if (S.v === null) { S.v = v; return; }
    var d = Math.atan2(Math.sin(v - S.v), Math.cos(v - S.v)); S.v = v; if (Math.abs(d) > 1.6) return; if (!S.rikt) { S.sum = (S.sum || 0) + d; if (Math.abs(S.sum) > .5) S.rikt = S.sum < 0 ? -1 : 1; }
    var f = Math.floor(S.varv), n = S.varv + d * (S.rikt || (d < 0 ? -1 : 1)) / PI2; S.varv = Math.max(f, n); S.knarr += Math.abs(d); if (S.knarr > 2.2) { S.knarr = 0; Ljud.en('gnid', .13); }
    if (Math.floor(S.varv) > f) { S.v = Math.atan2(y - cy, x - this.cx(S)); if (S.varvT < .55) S.hast++; S.varvT = 0; Ljud.en('svamp', .2); if (f === 0) { S.ova = false; S.sag('saja'); } if (S.varv >= 5) { S.varv = 5; var self = S; S.vanta(.7, function () { var nej = self.hast >= 3; self.klart(nej ? 'nej' : 'ja', nej ? 'band.nej' : 'band.ja'); }); } }
  },
  steg: function (S, dt) { S.varvT += dt; if (S.ner) S.hjalpT = 0; else S.hjalpT = (S.hjalpT || 0) + dt; if (!S.ova && S.hjalpT > 11 && S.varv < 5) { S.varv = Math.min(5, S.varv + dt * .5); if (S.varv >= 5) S.klart('ja', 'band.ja'); } S.lugn = Math.max(S.lugn, S.varv / 5); },
  efter: function (S, dt) { S.lugn = Math.min(1, S.lugn + dt); },
  visa: function (S) { if (S.varv >= 5) return null; var c = this.cx(S), P = [], i; for (i = 0; i <= 28; i++) { var a = Math.PI * .5 - i / 28 * PI2 * .97; P.push([c + Math.cos(a) * 200, B.mitt[1] + Math.sin(a) * 230]); } return { typ: 'dra', p: P, varv: 3 }; },
  rita: function (S, g) {
    var b = bild('g_band'), i, n = Math.floor(S.varv), u = S.varv - n; if (klar(b)) g.drawImage(b, 0, 0, W, H);
    // Ramón, i en egen ruta
    g.save(); g.fillStyle = PA; g.strokeStyle = SV; g.lineWidth = 7; g.beginPath(); g.ellipse(232, 268, 176, 196, 0, 0, PI2); g.fill(); g.save(); g.clip(); g.fillStyle = '#b9853a'; g.fillRect(0, 0, 460, 560); rit.bit(g, S.slut || S.varv >= 5 ? 'g_ramon1' : 'g_ramon0', 232, 330, 640); g.restore(); g.stroke(); g.restore();
    for (i = 0; i < Math.min(5, n); i++) rit.del(g, 'g_band' + i);
    if (n < 5 && u > .02) { var d = BOK.DEL['g_band' + n]; g.save(); g.beginPath(); g.rect(d[0], d[1], d[2], d[3] * u); g.clip(); rit.del(g, 'g_band' + n); g.restore(); }
    if (S.varv < 5) {
      var c = this.cx(S), R_ = S.rulle, a = Math.atan2(R_[1] - B.mitt[1], R_[0] - c), x0 = c + 6, y0 = B.mitt[1] + Math.sin(a) * 74, x1 = R_[0], y1 = R_[1], L = avst(x0, y0, x1, y1) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, w0 = 33, w1 = 27;
      if (S.ova && !S.ner) { rit.prickar(S, g, this.visa(S).p, S.T); }
      if (S.ner || S.varv > 0 || true) { g.save(); g.fillStyle = PA; g.strokeStyle = SV; g.lineWidth = 5; g.lineJoin = 'round'; var s = Math.sin(S.T * 2) * 10, mx = (x0 + x1) / 2 + nx * s, my = (y0 + y1) / 2 + ny * s; g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.quadraticCurveTo(mx + nx * 30, my + ny * 30, x1 + nx * w1, y1 + ny * w1); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.quadraticCurveTo(mx - nx * 30, my - ny * 30, x0 - nx * w0, y0 - ny * w0); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2; for (i = -1; i < 2; i++) { g.beginPath(); g.moveTo(x0 + nx * i * 15, y0 + ny * i * 15); g.quadraticCurveTo(mx + nx * i * 14, my + ny * i * 14, x1 + nx * i * 12, y1 + ny * i * 12); g.stroke(); }
        var rr = 54 - S.varv * 4; g.lineWidth = 5; g.fillStyle = PA; g.beginPath(); g.arc(x1, y1, rr, 0, PI2); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); for (i = 0; i < 44; i++) { var q = i / 44, vv = q * 3.2 * PI2 + S.varv * PI2, r = rr * .8 * (1 - q); g[i ? 'lineTo' : 'moveTo'](x1 + Math.cos(vv) * r, y1 + Math.sin(vv) * r); } g.stroke(); g.restore(); }
      if (S.ova && !S.ner) rit.ring(S, g, x1, y1, S.px(34), S.T);
    }
  }
};
})();
