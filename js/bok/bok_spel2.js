/* Bokens småspel, del 2: Vattnet, Trossen, Festen och Torget. Ramen och reglerna står i bok_spel.js. */
(function () {
'use strict';
var K = window.BokSpel, SPEL = K.SPEL, rit = K.rit, bild = K.bild, klar = K.klar, avst = K.avst, klam = K.klam, mjukt = K.mjukt, langs = K.langs, slump = K.slump;
var W = 900, H = 1300, SV = '#1c1714', PA = '#efe5cf', TE = '#9c3526', OC = '#c98f3c', BL = '#3f6273', EL = '#d9662b', PI2 = Math.PI * 2;

// ═════════ 4. Vattnet ═════════
// Tre sjuka hyddor (s1–s3) dricker ur brunnen. De friska dricker ur ån och lagunen.
var V = BOK.LAGER = { punkt: { brunn: [396, 719], vad: [166, 265], lagun: [768, 450], s1: [695, 881], s2: [166, 958], s3: [147, 550], f1: [479, 241], f2: [714, 195], f3: [607, 581] },
  stig: { s1: [[695, 879], [668, 895], [642, 912], [616, 917], [589, 903], [563, 878], [538, 856], [517, 842], [497, 830], [479, 817], [462, 800], [445, 781], [430, 763], [418, 747], [407, 732], [396, 717]], s2: [[166, 956], [200, 970], [234, 984], [264, 987], [289, 972], [311, 945], [323, 917], [320, 889], [308, 860], [303, 833], [315, 810], [334, 790], [352, 771], [367, 752], [382, 735], [396, 717]], s3: [[147, 547], [173, 567], [199, 587], [215, 609], [211, 636], [197, 666], [196, 686], [219, 691], [256, 687], [293, 686], [327, 694], [362, 706], [396, 717]] } };
SPEL.vatten = {
  gor: 'vatten.gor', bilder: ['g_lager', 'g_lock'], gripe: true, hjalp: 5,
  start: function (S) { S.u = { s1: 0, s2: 0, s3: 0 }; S.nu = null; S.fas = 'stig'; S.lock = [450, 1130]; S.grepp = false; S.fel = 0; S.natt = 0; S.prov = {}; S.ord = ['s1', 's2', 's3']; S.plask = 0; Ljud.scen('vind:.25 syrsor:.12 back:.08'); },
  kvar: function (S) { return S.ord.filter(function (k) { return S.u[k] < 1; }); },
  ner: function (S, x, y) {
    if (S.fas === 'lock') { S.grepp = avst(x, y, S.lock[0], S.lock[1]) < Math.max(150, S.px(64)); if (S.grepp) S.dx = 0; return; }
    var b = null, bd = S.px(52) + 40; this.kvar(S).forEach(function (k) { var p = langs(V.stig[k], S.u[k]), h = V.punkt[k], d = Math.min(avst(x, y, p[0], p[1]), avst(x, y, h[0], h[1] - 45)); if (d < bd) { bd = d; b = k; } }); S.nu = b;
  },
  dra: function (S, x, y) {
    if (S.fas === 'lock') { if (S.grepp) S.lock = [x, y - S.px(10)]; return; } if (!S.nu) { this.ner(S, x, y); return; }
    var k = S.nu, P = V.stig[k], n = P.length - 1, u, b = S.u[k], tol = S.px(46) + 20, d; for (u = S.u[k]; u <= Math.min(1, S.u[k] + .34); u += .02) { var p = langs(P, u); d = avst(x, y, p[0], p[1]); if (d < tol) b = u; } if (b > S.u[k]) { S.plask += b - S.u[k]; S.u[k] = b > .965 ? 1 : b; if (S.plask > .2) { S.plask = 0; Ljud.en('sliper', .2, { takt: 1.7 }); } } if (S.u[k] >= 1) this.framme(S);
  },
  upp: function (S) {
    S.nu = null; if (S.fas !== 'lock' || !S.grepp) return; S.grepp = false; var l = S.lock, t = null, td = 150; ['brunn', 'vad', 'lagun'].forEach(function (k) { var p = V.punkt[k], d = avst(l[0], l[1], p[0], p[1]); if (d < td) { td = d; t = k; } });
    if (t === 'brunn') { S.fas = 'natt'; S.natt = 0; S.lock = V.punkt.brunn.slice(); S.lock[1] -= 36; Ljud.en('sliper', .6, { takt: .6 }); Ljud.scen('natt:.4'); S.sag('vatten.slut'); }
    else if (t) { if (!S.prov[t]) S.fel++; S.prov[t] = 1; S.sag('vatten.fel'); Ljud.en('plask', .3); S.hem = .6; } else if (avst(l[0], l[1], 450, 1130) > 90) S.hem = .6;
  },
  framme: function (S) { var self = this; S.nu = null; Ljud.en('plask', .35); S.ova = false; var n = this.kvar(S).length; if (n === 2) S.sag('vatten.en'); else if (n === 1) S.sag('vatten.tva'); else { S.fas = 'vanta'; S.vanta(.7, function () { S.fas = 'lock'; S.still = 0; S.sag('vatten.lock'); }); } },
  steg: function (S, dt) {
    if (S.fas === 'stig' && S.still > 13) { var k = S.ord.filter(function (k) { return S.u[k] < 1; })[0]; S.ova = false; S.u[k] = Math.min(1, S.u[k] + dt * .5); if (S.u[k] >= 1) { this.framme(S); S.still = 7; } }
    if (S.fas === 'lock' && S.still > 14 && !S.grepp) { var q = V.punkt.brunn; S.lock[0] += (q[0] - S.lock[0]) * dt * 2.2; S.lock[1] += (q[1] - S.lock[1]) * dt * 2.2; if (avst(S.lock[0], S.lock[1], q[0], q[1]) < 14) { S.grepp = true; this.upp(S); } }
    if (S.hem > 0) { S.hem -= dt; S.lock[0] += (450 - S.lock[0]) * dt * 7; S.lock[1] += (1130 - S.lock[1]) * dt * 7; if (S.hem <= 0) S.lock = [450, 1130]; }
    if (S.fas === 'natt') { S.natt += dt; if (S.natt > 3.3) S.klart(S.fel > 1 ? 'nej' : 'ja'); }
  },
  efter: function (S, dt) { S.natt += dt; },
  visa: function (S) { if (S.fas === 'lock') return S.hem > 0 ? null : { typ: 'dra', p: [[450, 1130], [440, 940], [396, 719]], varv: 2.4 }; if (S.fas !== 'stig') return null; var k = this.kvar(S)[0], P = V.stig[k], i = Math.floor(S.u[k] * (P.length - 1)); return { typ: 'dra', p: P.slice(i), varv: 3 }; },
  rita: function (S, g) {
    var b = bild('g_lager'), self = this, px = 1 / S.k; if (klar(b)) g.drawImage(b, 0, 0, W, H);
    S.ord.forEach(function (k) {
      var P = V.stig[k], u = S.u[k], i, L = []; for (i = 0; i <= 40; i++) if (i / 40 <= u + .001) L.push(langs(P, i / 40)); if (u > 0) L.push(langs(P, u));
      if (L.length > 1) { g.save(); g.lineJoin = g.lineCap = 'round'; [[24, SV], [15, '#5f8ea3']].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0]; g.beginPath(); L.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); }); g.restore(); }
    });
    S.ord.forEach(function (k, i) {      // den svarta trasan på stången
      var p = V.punkt[k], x = p[0] + 5, y = p[1] - 118, f = Math.sin(S.T * 3 + i * 2) * 7; if (S.fas === 'natt' && S.natt > 1.3 && S.fel < 2) return;
      g.save(); g.strokeStyle = PA; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, p[1] - 30); g.lineTo(x, y); g.stroke(); g.strokeStyle = SV; g.lineWidth = 7; g.stroke(); g.fillStyle = SV; g.strokeStyle = PA; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + 36, y - 16 + f, x + 74, y + 2 - f); g.lineTo(x + 58, y + 20); g.lineTo(x + 76, y + 42 - f); g.quadraticCurveTo(x + 36, y + 34 + f, x, y + 44); g.closePath(); g.stroke(); g.fill(); g.restore();
    });
    if (S.fas === 'stig') { var K2 = this.kvar(S); K2.forEach(function (k, i) { if (S.ova && i) return; var p = langs(V.stig[k], S.u[k]), h = V.punkt[k]; if (S.nu === k) rit.ring(S, g, p[0], p[1], S.px(24), S.T, BL); else if (S.u[k] > .02) rit.ring(S, g, p[0], p[1], S.px(22), S.T); else rit.ring(S, g, h[0], h[1] - 20, S.px(34), S.T + i); }); }
    if (S.fas === 'lock') ['brunn', 'vad', 'lagun'].forEach(function (k, i) { var p = V.punkt[k]; if (k === 'brunn' && (S.fel || S.still > 6)) rit.ring(S, g, p[0], p[1] - 20, S.px(34), S.T); });
    if (S.fas === 'lock' || S.fas === 'natt' || S.slut) { var l = S.lock; if (S.fas === 'lock') { g.save(); g.fillStyle = PA; g.strokeStyle = SV; g.lineWidth = 5; g.beginPath(); g.ellipse(450, 1136, 150, 96, 0, 0, PI2); g.fill(); g.stroke(); g.restore(); } rit.bit(g, 'g_lock', l[0], l[1], S.fas === 'lock' ? 215 : 128); if (S.fas === 'lock' && !S.grepp) rit.ring(S, g, l[0], l[1], S.px(40), S.T); }
    if (S.natt > 0) { var n = S.natt < 1.6 ? mjukt(S.natt / 1.1) : 1 - mjukt((S.natt - 2.2) / 1.1); g.save(); g.beginPath(); g.rect(20, 20, W - 40, H - 40); g.clip(); g.globalAlpha = .84 * n; g.fillStyle = '#14202a'; g.fillRect(0, 0, W, H); g.globalAlpha = n; g.fillStyle = PA; var r = slump(5); for (var i = 0; i < 34; i++) { g.beginPath(); g.arc(r() * W, r() * 520, 1.5 + r() * 3, 0, PI2); g.fill(); } g.beginPath(); g.arc(700, 150, 40, 0, PI2); g.fill(); g.fillStyle = '#14202a'; g.beginPath(); g.arc(716, 140, 36, 0, PI2); g.fill(); g.restore(); }
  }
};

// ═════════ 5. Trossen ═════════
// Ett par: pansarskeppet närmast fästningen, den låga monitorn bakom, hopbundna. Skeppen går åt höger, uppströms.
var KAN = [[150, 905], [742, 905]], SK = 1.12;
SPEL.tross = {
  gor: 'tross.gor', bilder: ['g_natt', 'g_pansar', 'g_monitor'], hjalp: 3.5,
  start: function (S) { S.x0 = 590; S.y0 = 782; S.fas = 'jarn'; S.traff = 0; S.skott = []; S.blixt = [0, 0]; S.plask = []; S.gnist = []; S.mon = [0, 0]; S.av = 0; S.narv = 2.2; S.ladd = 0; S.rok = []; S.driv = 0; Ljud.scen('flod:.5 natt:.16'); LJUD && Ljud.ctx() && LJUD.varm(Ljud.ctx(), ['kanon', 'klang0', 'klang1', 'plask0', 'plask1', 'fjarran']); },
  mal: function (S) { return S.fas === 'jarn' ? [S.x0 + 30, S.y0 - 34] : [S.x0 - 318 * SK, S.y0 - 36 + Math.sin(S.T * 1.7) * 3]; },
  ner: function (S, x, y) {
    if (S.ladd > 0 || S.fas === 'av') return; var m = this.mal(S), nara = avst(x, y, m[0], m[1]) < Math.max(120, S.px(56)); if (nara) { x = m[0]; y = m[1]; } else if (y > 850) return;
    var k = x < 450 ? 0 : 1; S.ladd = .62; S.skott.push({ k: k, x: x, y: y, t: 0, r: nara, mitt: true }); S.blixt[k] = .22; Ljud.en('kanon', .55); S.rok.push([KAN[k][0] + (k ? -40 : 50), KAN[k][1] - 70, 0]); if (navigator.vibrate) try { navigator.vibrate(22); } catch (e) {}
  },
  steg: function (S, dt) { this.allt(S, dt); if (S.fas === 'rep' && S.t > 28) this.bryt(S, false); },
  efter: function (S, dt) { this.allt(S, dt); },
  bryt: function (S, sjalv) { if (S.fas === 'av') return; S.fas = 'av'; S.av = .001; Ljud.en('knarr', .5); S.res = sjalv ? 'ja' : 'nej'; if (!sjalv) { S.blixt[0] = .2; Ljud.en('kanon', .45); } S.sag(sjalv ? 'tross.ja' : 'tross.nej'); S.vanta(3.4, function () { S.klart(S.res); }); },
  allt: function (S, dt) {
    var self = this, i; S.ladd = Math.max(0, S.ladd - dt); S.blixt = S.blixt.map(function (b) { return Math.max(0, b - dt); });
    if (S.fas === 'rep' || S.fas === 'av') S.x0 = Math.min(S.fas === 'av' ? 1500 : 690, S.x0 + dt * (S.fas === 'av' ? 22 + S.av * 16 : 4));
    if (S.fas !== 'jarn' && !S.slut) { S.narv -= dt; if (S.narv < 0) { S.narv = 1.9 + Math.random() * 1.5; Ljud.en('fjarran', .3); var px = 120 + Math.random() * 660, py = 660 + Math.random() * 180; if (avst(px, py, self.mal(S)[0], self.mal(S)[1]) > 110) S.plask.push([px, py, 0]); } }
    if (S.av) { S.av += dt; var a = S.av; S.driv = Math.min(1, a / 3.2); S.mon = a < 4.2 ? [-S.driv * 120 - a * 16, mjukt(a / 3.2) * 34] : S.mon; if (a >= 4.2) { S.mon[0] += dt * (30 + (a - 4.2) * 26); S.mon[1] = 34 - Math.min(20, (a - 4.2) * 8); } }
    S.skott = S.skott.filter(function (s) { s.t += dt / .42; if (s.t < 1) return true;
      if (s.r && S.fas === 'jarn') { Ljud.en('klang', .6); S.gnist.push([s.x, s.y, 0]); S.studs = [s.x, s.y, 0]; S.ova = false; S.vanta(.35, function () { S.fas = 'rep'; S.still = 0; S.sag('tross.jarn'); }); }
      else if (s.r) { S.traff++; S.gnist.push([s.x, s.y, 0]); Ljud.en('sliper', .6, { takt: .7 }); if (S.traff >= 3) self.bryt(S, true); else S.sag('tross.en', { tyst: S.traff > 1 }); }
      else { var ja = s.y > S.y0 - 130 && s.y < S.y0 + 30 && Math.abs(s.x - S.x0) < 270; if (ja) { Ljud.en('klang', .5); S.gnist.push([s.x, s.y, 0]); S.studs = [s.x, s.y, 0]; } else { Ljud.en('plask', .5); S.plask.push([s.x, Math.max(645, s.y), 0]); } } return false; });
    S.plask.forEach(function (p) { p[2] += dt; }); S.plask = S.plask.filter(function (p) { return p[2] < .9; }); S.gnist.forEach(function (p) { p[2] += dt; }); S.gnist = S.gnist.filter(function (p) { return p[2] < .3; }); S.rok.forEach(function (p) { p[2] += dt; p[1] -= dt * 40; }); S.rok = S.rok.filter(function (p) { return p[2] < 1.3; }); if (S.studs) { S.studs[2] += dt * 1.7; if (S.studs[2] > 1) S.studs = null; }
  },
  visa: function (S) { return S.fas === 'av' || S.skott.length ? null : { typ: 'tryck', p: [this.mal(S)], varv: 1.7 }; },
  himmel: function (S, g) {
    g.setTransform(.5, 0, 0, .5, 0, 0); g.clearRect(0, 0, W, 920); var i, ru = (S.T * .05) % 1, rx = 700 - ru * 60, ry = 190 + ru * 230, rl = slump(31), li = .75 + .25 * Math.sin(S.T * 23) * Math.sin(S.T * 7); g.fillStyle = PA; for (i = 0; i < 26; i++) { g.globalAlpha = .3 + rl() * .5; g.beginPath(); g.arc(40 + rl() * 820, 40 + rl() * 480, 1.5 + rl() * 2.5, 0, PI2); g.fill(); } g.globalAlpha = 1; rit.streck(g, rx, ry, 12, 74 * li, 15, Math.floor(S.T * 8), PA, 9); g.fillStyle = '#f0b429'; g.beginPath(); g.arc(rx, ry, 12, 0, PI2); g.fill();
    for (i = 0; i < 150; i++) { var lx = 30 + rl() * 840, ly = 640 + Math.pow(rl(), .8) * 230, ll = (16 + rl() * 64) * li, lh = 2 + rl() * 3.4, na = 1 - Math.abs(lx - 560) / 680; g.globalAlpha = na * (.35 + rl() * .45); g.fillStyle = rl() < .7 ? PA : '#9dbac2'; lx += Math.sin(S.T * .9 + i) * 7; g.beginPath(); g.moveTo(lx - ll, ly); g.quadraticCurveTo(lx, ly - lh, lx + ll, ly); g.quadraticCurveTo(lx, ly + lh, lx - ll, ly); g.fill(); }
    g.globalAlpha = 1;
  },
  rita: function (S, g) {
    var b = bild('g_natt'), i, guppa = Math.sin(S.T * 1.3) * 4, x = S.x0, y = S.y0 + guppa, mx = x - 292 * SK + S.mon[0], my = y - 26 + S.mon[1]; if (klar(b)) g.drawImage(b, 0, 0, W, H); g.beginPath(); g.rect(20, 20, W - 40, H - 40); g.clip();
    function kol(x, y, s) { g.save(); g.strokeStyle = PA; g.lineWidth = 3; for (var j = 0; j < 7; j++) { var q = (S.T * .5 + j * .37) % 1; g.globalAlpha = .5 * (1 - q); g.beginPath(); g.moveTo(x - s * (.5 + q * .5) - j * 9, y + 6 + j * 5); g.lineTo(x - s * (.3 + q * .5) + j * 6, y + 6 + j * 5); g.stroke(); } g.restore(); }
    // raketen: det första paret har redan kommit förbi, uppströms till höger, och säger till med en raket. Ljuset ligger i vattnet som snidade streck. Ingen måne den natten.
    // Stjärnorna och strecken är många, så de målas på en egen duk tio gånger i sekunden i stället för varje bildruta.
    if (!S.nd) { S.nd = document.createElement('canvas'); S.nd.width = 450; S.nd.height = 460; S.ng = S.nd.getContext('2d'); S.nt = -1; }
    if (S.T - S.nt > .1 || S.nt < 0) { S.nt = S.T; this.himmel(S, S.ng); }
    g.drawImage(S.nd, 0, 0, W, 920);
    // rök ur skorstenarna
    for (i = 0; i < 4; i++) { var q = (S.T * .22 + i / 4) % 1; rit.moln(g, x - 62 * SK - q * 150, y - 205 * SK - q * 110, 16 + q * 34, .75 * (1 - q), '#57504a'); if (mx > -250) rit.moln(g, mx - 50 * SK - q * 110, my - 120 * SK - q * 80, 11 + q * 24, .7 * (1 - q), '#57504a'); }
    rit.bit(g, 'g_monitor', mx, my, 560 * SK, { ay: .80, v: S.av ? Math.sin(Math.min(1, S.av / 1.6) * Math.PI) * -.05 : 0 }); kol(mx - 120, my + 8, 90);
    // repet
    var p0 = [x - 262 * SK, y - 30], p1 = [mx - 92 * SK, my - 36], f = S.traff; g.save(); g.lineCap = 'round'; function rep(a, c, h, w) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + h, c[0], c[1]); g.strokeStyle = SV; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = f ? '#f0c27a' : OC; g.lineWidth = w; g.stroke(); g.setLineDash([5, 9]); g.strokeStyle = SV; g.lineWidth = w * .5; g.stroke(); g.setLineDash([]); }
    if (!S.av) { rep(p0, p1, 16 + guppa, 18 - f * 5); if (f) { var m = this.mal(S), r = slump(9); g.strokeStyle = '#f0c27a'; g.lineWidth = 3; for (i = 0; i < 6 * f; i++) { g.beginPath(); g.moveTo(m[0] + (r() - .5) * 26, m[1]); g.lineTo(m[0] + (r() - .5) * 60, m[1] + (r() - .5) * 56); g.stroke(); } } } else { var s = Math.min(1, S.av * 3); rep(p0, [p0[0] - 26 * (1 - s) - 8, p0[1] + 46 * s + 10], 4, 11); rep(p1, [p1[0] + 40 * (1 - s) + 10, p1[1] + 52 * s], 4, 11); }
    g.restore();
    rit.bit(g, 'g_pansar', x, y, 620 * SK, { ay: .80 }); kol(x - 190, y + 12, 130);
    S.plask.forEach(function (p) { var u = p[2] / .9, h = Math.sin(u * Math.PI) * 110, r = slump(Math.round(p[0])); g.save(); g.fillStyle = PA; g.strokeStyle = SV; g.lineWidth = 3; for (var j = 0; j < 7; j++) { var xx = p[0] + (j - 3) * 13, hh = h * (1 - Math.abs(j - 3) * .22) * (.7 + r() * .5); g.beginPath(); g.moveTo(xx - 8, p[1]); g.lineTo(xx + (j - 3) * 4, p[1] - hh); g.lineTo(xx + 8, p[1]); g.fill(); g.stroke(); } g.restore(); });
    if (S.studs) { var st = S.studs, u2 = st[2]; g.save(); g.fillStyle = SV; g.strokeStyle = PA; g.lineWidth = 3; g.beginPath(); g.arc(st[0] + u2 * 190, st[1] - Math.sin(u2 * 2.6) * 190 + u2 * 60, 12, 0, PI2); g.fill(); g.stroke(); g.restore(); }
    S.gnist.forEach(function (p) { rit.streck(g, p[0], p[1], 16, 110 + p[2] * 200, 13, Math.round(p[0]), p[2] < .15 ? PA : EL, 12); });
    S.skott.forEach(function (s) { var a = [KAN[s.k][0] + (s.k ? -70 : 84), KAN[s.k][1] - 74], u = s.t, r = 20 - u * 9, xx = a[0] + (s.x - a[0]) * u, yy = a[1] + (s.y - a[1]) * u - Math.sin(u * Math.PI) * 60; g.save(); g.fillStyle = SV; g.strokeStyle = PA; g.lineWidth = 3; g.beginPath(); g.arc(xx, yy, r, 0, PI2); g.fill(); g.stroke(); g.restore(); });
    S.blixt.forEach(function (v, k) { if (v > 0) { var a = [KAN[k][0] + (k ? -70 : 84), KAN[k][1] - 74]; rit.streck(g, a[0], a[1], 10, 190, 15, 3 + k, EL, 30); rit.streck(g, a[0], a[1], 4, 110, 11, 8 + k, PA, 26); } });
    S.rok.forEach(function (p) { rit.moln(g, p[0], p[1], 26 + p[2] * 46, 1 - p[2] / 1.3); });
    if (S.fas !== 'av' && !S.skott.length && !S.slut) { var m2 = this.mal(S); rit.ring(S, g, m2[0], m2[1], S.px(31), S.T, '#e0552f'); }
  }
};

// ═════════ 6. Festen ═════════
var E = { eld: [[186, 974], [597, 1005], [753, 796], [157, 712], [460, 773], [665, 557]], torg: [391, 874], mus: [[272, 940], [372, 968], [472, 942], [318, 884], [428, 886], [374, 862]], typ: [0, 2, 1, 2, 1, 0], sist: [0, 1, 2, 3, 4, 5] };
SPEL.fest = {
  gor: 'fest.gor', bilder: ['g_fast', 'g_eld0', 'g_eld1', 'g_eld2', 'g_mus0', 'g_mus1', 'g_mus2', 'g_kanot'], gripe: true, hjalp: 6, TID: 54,
  start: function (S) { S.e = [.9, .2, .85, 1, .95, 1]; S.takt = [1.05, 1, .92, 1.12, .86, 1.0]; S.ute = 0; S.nere = {}; S.mus = 6; S.kan = []; S.nk = .6; S.steg = 0; S.rok = []; S.v = -1; Ljud.scen('eld:.4 natt:.2'); Ljud.musik('fest', 6, .75); },
  nara: function (S, x, y) { var b = -1, bd = Math.max(130, S.px(58)); E.eld.forEach(function (p, i) { var d = avst(x, y, p[0], p[1] - 24); if (d < bd) { bd = d; b = i; } }); return b; },
  ner: function (S, x, y) { S.v = this.nara(S, x, y); }, dra: function (S, x, y) { S.v = this.nara(S, x, y); }, upp: function (S) { S.v = -1; },
  steg: function (S, dt) {
    var self = this, i, bromsa = S.ute >= 2 ? .6 : 1;
    if (S.ner && S.v >= 0) { var f = S.e[S.v]; S.e[S.v] = Math.min(1, f + dt / .85); if (f < 1 && S.e[S.v] >= 1) { Ljud.en('sliper', .3, { takt: 1.3 }); if (S.nere[S.v]) S.nere[S.v] = 0; if (S.ova && S.v === 1) { S.ova = false; S.sag('fest.borja'); } } S.eldT = (S.eldT || 0) - dt; if (S.eldT < 0) { S.eldT = .22; Ljud.en('pys', .07, { takt: .5 }); } }
    if (!S.ova) {
      for (i = 0; i < 6; i++) if (i !== S.v || !S.ner) { var fo = S.e[i]; S.e[i] = Math.max(0, fo - dt / 15.5 * S.takt[i] * bromsa * (S.nere[i] ? 0 : 1)); if (fo > 0 && S.e[i] === 0) { S.ute++; S.nere[i] = 1; Ljud.en('pys', .25, { takt: .7 }); } }
      // musikerna går till stranden, två i taget. Det är klockan i spelet.
      var t = S.t, n = t < 17 ? 6 : t < 31 ? 4 : t < 42 ? 2 : t < self.TID - 2.5 ? 1 : 0; if (n < S.mus) { S.mus = n; Ljud.antal(n); if (n === 4) S.sag('fest.fyra'); else if (n === 2) S.sag('fest.tva'); else if (n === 1) S.sag('fest.en'); else Ljud.musik(null); S.gar = (S.gar || []).concat({ n: n, t: 0 }); }
      S.nk -= dt; if (S.nk < 0 && t < self.TID - 4) { S.nk = 4.6; S.kan.push({ x: 190 + (S.kan.length * 263) % 560, t: 0 }); Ljud.en('plask', .12); }
      if (t > self.TID) S.klart(S.ute ? 'nej' : 'ja', 'fest.slut');
    }
    S.kan.forEach(function (k) { k.t += dt; }); (S.gar || []).forEach(function (k) { k.t += dt; }); S.rokT = (S.rokT || 0) - dt; if (S.rokT < 0) { S.rokT = .35; for (i = 0; i < 6; i++) if (S.e[i] < .42) S.rok.push([E.eld[i][0], E.eld[i][1] - 30, 0]); } S.rok.forEach(function (r) { r[2] += dt; r[1] -= dt * 42; r[0] += dt * 10; }); S.rok = S.rok.filter(function (r) { return r[2] < 1.5; });
  },
  efter: function (S, dt) { S.kan.forEach(function (k) { k.t += dt; }); },
  lagst: function (S) { var b = 0; S.e.forEach(function (v, i) { if (v < S.e[b]) b = i; }); return b; },
  visa: function (S) { var i = S.ova ? 1 : this.lagst(S); return !S.ova && S.e[i] > .5 ? null : { typ: 'hall', p: [[E.eld[i][0], E.eld[i][1] - 24]], varv: 2.4 }; },
  rita: function (S, g) {
    var b = bild('g_fast'), i, t = S.T, px = 1 / S.k; if (klar(b)) g.drawImage(b, 0, 0, W, H); g.beginPath(); g.rect(20, 20, W - 40, H - 40); g.clip();
    S.kan.forEach(function (k) { var u = k.t / 11; if (u > 1) return; var y = 318 - u * 262, x = k.x + Math.sin(k.t * .7 + k.x) * 14; g.save(); g.strokeStyle = PA; g.globalAlpha = .5; g.lineWidth = 2.5; for (var j = 1; j < 4; j++) { g.beginPath(); g.moveTo(x - 30 - j * 14, y + 20 + j * 11); g.lineTo(x + 30 + j * 14, y + 20 + j * 11); g.stroke(); } g.restore(); rit.bit(g, 'g_kanot', x, y, 212 - u * 66, { a: u > .88 ? (1 - u) / .12 : 1 }); });
    E.eld.forEach(function (p, i) { var e = S.e[i]; if (e > 0) { g.save(); g.globalAlpha = .16 + .24 * e; var r = (64 + 84 * e) * (1 + .03 * Math.sin(t * 9 + i * 2)), q = g.createRadialGradient(p[0], p[1], 8, p[0], p[1], r); q.addColorStop(0, '#f2b45a'); q.addColorStop(.6, 'rgba(217,120,43,.55)'); q.addColorStop(1, 'rgba(217,102,43,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(p[0], p[1], r, r * .7, 0, 0, PI2); g.fill(); g.restore(); } });
    // musikerna, och de som går ner mot vattnet
    E.mus.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, c) { return a.p[1] - c.p[1]; }).forEach(function (m) { if (m.i < S.mus) rit.bit(g, 'g_mus' + E.typ[m.i], m.p[0], m.p[1] + Math.abs(Math.sin(t * 9.5 + m.i)) * -6, 76, { ay: 1 }); });
    (S.gar || []).forEach(function (k) { var u = k.t / 5; if (u > 1) return; [k.n, k.n + 1].forEach(function (i, j) { if (i > 5 || (k.n === 0 && j)) return; var p = E.mus[i], x = p[0] + (430 + j * 50 - p[0]) * mjukt(u), y = p[1] + (350 - p[1]) * u; rit.bit(g, 'g_mus' + E.typ[i], x, y + Math.abs(Math.sin(k.t * 7)) * -7, 76 - u * 18, { ay: 1, a: u > .85 ? (1 - u) / .15 : 1 }); }); });
    E.eld.forEach(function (p, i) { var e = S.e[i]; if (e > 0) { var s = .34 + .66 * e; rit.bit(g, 'g_eld' + Math.floor(t * 7 + i * 1.3) % 3, p[0], p[1] + 16, 104 * s, { ay: 1 }); } else { g.save(); g.fillStyle = SV; g.beginPath(); g.ellipse(p[0], p[1], 26, 14, 0, 0, PI2); g.fill(); g.restore(); } });
    S.rok.forEach(function (r) { rit.moln(g, r[0], r[1], 9 + r[2] * 13, .9 - r[2] / 1.7, '#8d8375'); });
    if (!S.slut) { var l = S.ova ? 1 : this.lagst(S); if (S.ner && S.v >= 0 && S.e[S.v] < 1) { var p = E.eld[S.v]; rit.bage(S, g, p[0], p[1] - 24, S.px(38), S.e[S.v]); } else if (S.e[l] < .5) rit.ring(S, g, E.eld[l][0], E.eld[l][1] - 24, S.px(34), t, '#f0b429'); E.eld.forEach(function (p, i) { if (i !== l && S.e[i] < .3 && i !== S.v) rit.ring(S, g, p[0], p[1] - 24, S.px(28), t + i, '#f0b429'); }); }
  }
};

// ═════════ 7. Torget ═════════
var F = [[64, 318, 450, 790], [450, 318, 836, 790], [64, 790, 450, 1246], [450, 790, 836, 1246]], PL = [[262, 590], [640, 610], [268, 1060], [634, 1050]];
SPEL.torg = {
  gor: 'torg.gor', bilder: ['g_torg0', 'g_torg1', 'g_kv0', 'g_kv1', 'g_kv2', 'g_kv3', 'g_kv4', 'g_kvast'], fin: true, hjalp: 5,
  start: function (S) { S.duk = document.createElement('canvas'); S.duk.width = W / 2; S.duk.height = H / 2; S.c = S.duk.getContext('2d'); S.lagd = false; S.ruta = new Uint8Array(30 * 44); S.ren = [0, 0, 0, 0]; S.kv = []; S.lp = null; S.stra = []; S.ljud = 0; S.v = 0; Ljud.scen('vind:.28 syrsor:.16'); },
  lagg: function (S) { var b = bild('g_torg0'); if (S.lagd || !klar(b)) return; S.c.drawImage(b, 0, 0, W / 2, H / 2); S.lagd = true; for (var i = 0; i < S.ruta.length; i++) if (S.ruta[i]) S.c.clearRect(i % 30 * 15, Math.floor(i / 30) * 15, 15, 15); },
  ner: function (S, x, y) { S.lp = [x, y]; this.sopa(S, x, y); }, upp: function (S) { S.lp = null; }, dra: function (S, x, y) { this.sopa(S, x, y); },
  sopa: function (S, x, y) {
    this.lagg(S); var l = S.lp || [x, y], r = Math.max(84, S.px(36)), c = S.c, d = avst(x, y, l[0], l[1]), n = Math.max(1, Math.ceil(d / 24)), i; S.lp = [x, y]; c.save(); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'butt'; c.strokeStyle = '#000';
    for (i = 0; i < 9; i++) { var q = (i - 4) / 4; c.lineWidth = r * .15; var nx = d ? -(y - l[1]) / d : 0, ny = d ? (x - l[0]) / d : 1, e = 10 + Math.random() * 16; c.beginPath(); c.moveTo((l[0] + nx * q * r - (d ? (x - l[0]) / d * e : 0)) / 2, (l[1] + ny * q * r - (d ? (y - l[1]) / d * e : 0)) / 2); c.lineTo((x + nx * q * r + .1) / 2, (y + ny * q * r + .1) / 2); c.stroke(); }
    c.lineWidth = r * .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(l[0] / 2, l[1] / 2); c.lineTo(x / 2 + .1, y / 2); c.stroke(); c.restore();
    for (i = 1; i <= n; i++) { var cx = l[0] + (x - l[0]) * i / n, cy = l[1] + (y - l[1]) * i / n, a, b; for (a = Math.max(0, Math.floor((cx - r) / 30)); a <= Math.min(29, (cx + r) / 30); a++) for (b = Math.max(0, Math.floor((cy - r) / 30)); b <= Math.min(43, (cy + r) / 30); b++) if (avst(a * 30 + 15, b * 30 + 15, cx, cy) < r) S.ruta[b * 30 + a] = 1; }
    S.v += klam((x - l[0]) * .01 - S.v, -.12, .12); S.ljud += d; if (S.ljud > 190) { S.ljud = 0; Ljud.en('svamp', .3); } for (i = 0; i < Math.min(4, d / 14); i++) S.stra.push([x + (Math.random() - .5) * r, y + (Math.random() - .5) * r, (x - l[0]) * 9 + (Math.random() - .5) * 200, (y - l[1]) * 9 - 120 - Math.random() * 160, 0, Math.random() * 6]);
    S.rak = (S.rak || 0) + d; this.rakna(S);
  },
  rakna: function (S) { var self = this; F.forEach(function (f, i) { if (S.ren[i]) return; var n = 0, m = 0, a, b; for (b = Math.ceil(f[1] / 30); b * 30 + 15 < f[3]; b++) for (a = Math.ceil(f[0] / 30); a * 30 + 15 < f[2]; a++) { n++; m += S.ruta[b * 30 + a]; } if (m / n > .6) { S.ren[i] = .001; S.ova = false; var k = S.klara = (S.klara === undefined ? 0 : S.klara + 1); S.vanta(.5, function () { S.kv.push({ i: i, t: 0, n: k }); Ljud.en('sliper', .35, { takt: .7 }); if (k === 0) S.sag('torg.en'); if (k === 3) S.vanta(1.2, function () { S.klart('ja', 'torg.slut'); }); }); } }); },
  steg: function (S, dt) {
    this.lagg(S); var c = S.c, self = this; S.ren.forEach(function (r, i) { if (r > 0 && r < 1) { S.ren[i] = Math.min(1, r + dt * 1.6); var f = F[i]; c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .16; c.fillRect(f[0] / 2, f[1] / 2, (f[2] - f[0]) / 2, (f[3] - f[1]) / 2); c.restore(); } });
    S.kv.forEach(function (k) { k.t += dt; }); S.stra = S.stra.filter(function (s) { s[4] += dt; s[0] += s[2] * dt; s[1] += s[3] * dt; s[3] += 700 * dt; return s[4] < .55; });
    if (S.still > 11 && !S.slut) { var i = S.ren.indexOf(0); if (i >= 0) { var f = F[i], u = (S.still - 11) * 1.1; S.ova = false; this.sopa(S, f[0] + 60 + (f[2] - f[0] - 120) * (.5 - .5 * Math.cos(u * 5)), f[1] + 40 + (f[3] - f[1] - 80) * Math.min(1, u / 4.4)); S.sj = [S.lp[0], S.lp[1]]; } } else if (!S.ner) { S.lp = null; S.sj = null; }
  },
  efter: function (S, dt) { S.kv.forEach(function (k) { k.t += dt; }); S.man = Math.min(1, (S.man || 0) + dt / 3); S.stra = []; },
  visa: function (S) { var i = S.ren.indexOf(0); if (i < 0) return null; var f = F[i]; return { typ: 'dra', p: [[f[0] + 60, f[1] + 110], [f[2] - 40, f[1] + 150], [f[0] + 70, f[1] + 250], [f[2] - 40, f[1] + 310]], varv: 3 }; },
  rita: function (S, g) {
    var b = bild('g_torg1'), self = this; if (klar(b)) g.drawImage(b, 0, 0, W, H); if (S.lagd) g.drawImage(S.duk, 0, 0, W, H); else if (klar(bild('g_torg0'))) g.drawImage(bild('g_torg0'), 0, 0, W, H);
    S.kv.slice().sort(function (a, c) { return PL[a.i][1] - PL[c.i][1]; }).forEach(function (k) { var p = PL[k.i], u = mjukt(k.t / .5); rit.bit(g, 'g_kv' + k.n, p[0], p[1] + (1 - u) * -60, 205, { a: u, ay: .7 }); });
    if (S.man) rit.bit(g, 'g_kv4', 1000 - mjukt(S.man) * 530, 860 + Math.abs(Math.sin(S.man * 14)) * (S.man < 1 ? -9 : 0), 190, { ay: 1 });
    g.save(); g.lineWidth = 4; S.stra.forEach(function (s) { g.strokeStyle = s[5] > 3 ? '#5b6b35' : OC; g.globalAlpha = 1 - s[4] / .55; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[0] + Math.cos(s[5] + s[4] * 9) * 26, s[1] + Math.sin(s[5] + s[4] * 9) * 26); g.stroke(); }); g.restore();
    var q = S.ner ? [S.x, S.y] : S.sj; if (q && !S.slut) rit.bit(g, 'g_kvast', q[0], q[1] + 26, 128, { ay: 1, ax: .28, v: klam(S.v, -.35, .35) });
  }
};
})();
