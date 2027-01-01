/* Fälttåget – äntringens egna skeden (ft_bord.js): siktet, repstegen, knivmötet och slutscenen.
   Vart och ett är en liten scen med steg, rita, ner, dra, upp och tangent, som ft_kanoter.js
   lämnar över till medan den pågår. När scenen är klar står svaret i .res.
   Bilderna målas av ft_bord_rit.js, och reglerna finns i ft_bord_logik.js. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, R = FT.BordRit, B = FT.Bord, BU = FT.BordUI = {};

// En rad text i bildens nederkant (eller överkant), med mörk platta bakom
function skylt(c, G, text, o) {
  o = o || {}; if (!text) return; var b = Math.min(G.B - 24, 560), x = G.B / 2, y = o.topp ? 64 : G.H - (o.y || 74);
  c.save(); c.globalAlpha = o.a == null ? 1 : o.a; c.font = '500 20px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  var ord = String(text).split(' '), rader = [], nu = ''; ord.forEach(function (w) { if (c.measureText(nu + ' ' + w).width > b - 28 && nu) { rader.push(nu); nu = w; } else nu = nu ? nu + ' ' + w : w; }); rader.push(nu);
  var h = rader.length * 27 + 14; if (!o.topp) y = Math.min(y, G.H - h / 2 - 16); c.fillStyle = 'rgba(6,9,14,.86)'; U.rund(c, x - b / 2, y - h / 2, b, h, 8); c.fill(); c.fillStyle = o.farg || '#e9e4d2'; rader.forEach(function (r, i) { c.fillText(r, x, y - h / 2 + 21 + i * 27); });
  c.restore();
}
BU.skylt = skylt;
function matare(c, G, v, text, y) {
  var bw = Math.min(260, G.B * 0.5), bx = G.B / 2 - bw / 2; c.fillStyle = 'rgba(8,10,14,.7)'; U.rund(c, bx, y, bw, 12, 6); c.fill(); c.fillStyle = v > 0.66 ? '#c8402c' : v > 0.33 ? '#e0a050' : '#c9c2a8'; U.rund(c, bx + 2, y + 2, Math.max(4, (bw - 4) * U.klam(v, 0, 1)), 8, 4); c.fill();
  c.font = '12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(232,224,200,.85)'; c.fillText(text, G.B / 2, y + 26);
}

// ── siktet ──
// x: { S (kanoternas läge: vakter, pilar, misst, larm, forst), tek, sida, m, vaktPos(g), ser(o, g) }
BU.Sikte = function (x) {
  var S = x.S, m = x.m, tek = x.tek || {}, st = { t: 0, ax: 150, ay: -30, drag: 0, hall: 0, nere: false, sist: null, sv: [0, 0], pilar: [], tyg: null, text: '', textT: 0, mal: null, klar: false, res: null, tips: 4.5, trott: 0 };
  var sc = st;
  function G() { return { B: m.B, H: m.H }; }
  function skala() { return R.siktSkala({ B: m.B, H: m.H }); }
  function sag(t, tid) { st.text = t; st.textT = tid || 3; Mo.las(t, { farsk: 3.5 }); }      // hinner rösten inte före är raden redan inaktuell
  function lage(g) { var p = x.vaktPos(g), w = R.vaktISikte(p, x.sida); w.p = p; return w; }
  function traffad(wx, wy) {
    var b = null; S.vakter.forEach(function (g) { if (g.nere || g.faller) return; var w = lage(g); if (w.bakom) return; var topp = w.bort ? -42 : -47, bott = w.bort ? -13 : -2, bredd = w.bort ? 6 : 7.5; if (Math.abs(wx - w.x) < bredd && wy > topp && wy < bott) b = g; });
    return b;
  }
  function ijarn(wx, wy) { if (wy > -2 && wy < 66 && wx > -40 && wx < 1000) return true; var x0 = 92 * R.SX, x1 = 178 * R.SX; return wy > -62 && wy < 0 && wx > x0 && wx < x1; }
  function skjut() {
    if (S.pilar <= 0) return; S.pilar--; var sk = skala(), wx = st.ax + st.sv[0] / sk, wy = st.ay + st.sv[1] / sk, l = Math.hypot(wx - st.ax, 260) || 1;
    st.pilar.push({ x0: st.ax - 30, y0: st.ay + 240, x1: wx, y1: wy, x: st.ax - 30, y: st.ay + 240, k: 0, dx: (wx - st.ax + 30) / l, dy: -240 / l, T: 0.38 }); m.ljud.brus(0.14, 2600, 2.5, 0.06, 0, 'bandpass'); m.ljud.ton(180, 120, 0.08, 'triangle', 0.05);
  }
  function nedslag(p) {
    var g = traffad(p.x1, p.y1);
    if (!g) { if (ijarn(p.x1, p.y1)) { S.misst = Math.min(1, S.misst + 0.14); m.ljud.klang(0.7); sag(Txt('Pilen slår i järnet.'), 2.6); p.kvar = true; } else sag(Txt('Pilen försvinner i natten.'), 2.2); return; }
    var w = lage(g), sedd = S.vakter.some(function (o) { return o !== g && !o.nere && !o.faller && x.ser(o, g); });
    g.faller = 0.001; g.fallTakt = tek.curare ? 2.2 : 0.95; g.slackt = false;
    if (!S.forst) { S.forst = 'pil'; st.tyg = { x: w.x + 3, y: -22, k: 0 }; }
    var ropar = !tek.curare && m.rnd() < 0.3, vidRel = !w.bort;
    if (sedd) { S.misst = Math.min(1, S.misst + 0.45); S.vakter.forEach(function (o) { if (!o.nere && !o.faller && x.ser(o, g)) o.vaken = true; }); sag(Txt('En annan vakt såg honom falla.'), 3); m.ljud.illa(); }
    else if (ropar) { S.misst = Math.min(1, S.misst + 0.3); sag(Txt('Han hinner ropa till innan han faller.'), 3); m.ljud.ton(320, 210, 0.25, 'sawtooth', 0.04); }
    else if (vidRel && m.rnd() < 0.4) { S.misst = Math.min(1, S.misst + 0.18); g.ibord = true; sag(Txt('Han faller över relingen. Det plaskar.'), 3); m.ljud.plask(0.8); }
    else m.ljud.ton(150, 90, 0.16, 'sine', 0.05);
  }
  sc.steg = function (mm, dt) {
    st.t += dt; if (st.textT > 0) st.textT -= dt; if (st.tips > 0) st.tips -= dt * (st.nere ? 2 : 0.4);
    S.vakter.forEach(function (g) {
      if (g.nere) return;
      if (g.faller) { g.faller += dt * g.fallTakt; if (g.faller > 0.75) g.slackt = true; if (g.faller >= 1) { g.nere = true; g.faller = 0; } return; }
      if (g.post == null) g.p += g.fart * dt * (g.vaken ? 1.6 : 1);
    });
    S.misst = U.klam(S.misst + 0.012 * dt, 0, 1);
    // bågen: den som håller länge börjar darra
    if (st.trott > 0) st.trott -= dt;
    if (st.nere && S.pilar > 0) { st.drag = Math.min(1, st.drag + dt / 0.7); st.hall += dt; if (st.hall > 4.4) { st.nere = false; st.trott = 1.1; sag(Txt('Armen orkar inte längre. Bågen sänks.'), 2.2); } } else { st.drag = Math.max(0, st.drag - dt / 0.22); st.hall = 0; }
    var a = 8.5 - 5.5 * st.drag + Math.max(0, st.hall - 2.1) * 7; a = Math.min(a, 24); var dr = st.hall > 2.1 ? Math.min(1, (st.hall - 2.1) / 2) : 0;
    st.sv = [Math.sin(st.t * 1.3) * a + Math.sin(st.t * 2.9 + 1) * a * 0.5 + Math.sin(st.t * 23) * 3 * dr, Math.cos(st.t * 1.1) * a * 0.8 + Math.sin(st.t * 3.7) * a * 0.4 + Math.cos(st.t * 19) * 3 * dr];
    // tangenterna
    var k = mm.tangenter, f = 150 * dt; if (k.ArrowLeft || k.a) st.ax -= f; if (k.ArrowRight || k.d) st.ax += f; if (k.ArrowUp || k.w) st.ay -= f; if (k.ArrowDown || k.s) st.ay += f; st.ax = U.klam(st.ax, -60, 1010); st.ay = U.klam(st.ay, -150, 50);
    st.pilar = st.pilar.filter(function (p) { if (p.k < 1) { p.k = Math.min(1, p.k + dt / p.T); p.x = U.lerp(p.x0, p.x1, p.k); p.y = U.lerp(p.y0, p.y1, p.k) - Math.sin(p.k * 3.14) * 10; if (p.k >= 1) { nedslag(p); if (!p.kvar) return false; } } return true; });
    if (st.tyg) { st.tyg.k += dt / 1.3; if (st.tyg.k >= 1) st.tyg = null; }
    var sk = skala(), g2 = traffad(st.ax + st.sv[0] / sk, st.ay + st.sv[1] / sk); st.mal = g2; st.ser = g2 ? S.vakter.some(function (o) { return o !== g2 && !o.nere && !o.faller && x.ser(o, g2); }) : false;
    if (S.misst >= 1 && !S.larm) { S.larm = true; m.ljud.illa(); st.klar = true; st.res = { larm: true }; }
    else if (S.pilar <= 0 && !st.pilar.some(function (p) { return p.k < 1; }) && !S.vakter.some(function (g) { return g.faller; }) && !st.slutT) st.slutT = 1.6;
    if (st.slutT) { st.slutT -= dt; if (st.slutT <= 0.01) { st.klar = true; st.res = {}; } }
  };
  sc.rita = function (mm, c) {
    var vk = S.vakter.filter(function (g) { return !g.nere || !g.ibord; }).map(function (g) { var w = lage(g), r = g.post != null ? (g.ru || 1) * 1 : (w.p.ru > 0 ? 1 : w.p.ru < 0 ? -1 : (w.p.rv * x.sida > 0 ? 1 : -1)); return { x: w.x, bort: w.bort, bakom: w.bakom, r: r, steg: g.post != null ? Math.sin(st.t * 0.6 + g.p * 9) * 0.2 : g.p * 290, faller: g.faller, nere: g.nere, vaken: g.vaken, slackt: g.slackt, ibord: g.ibord }; }).filter(function (v) { return !v.bakom; });
    R.sikte(c, G(), { t: st.t, ax: st.ax, ay: st.ay, drag: st.drag, sv: st.sv, vakter: vk, pilar: st.pilar, tyg: st.tyg, ser: st.ser && st.drag > 0.3 });
    var g = G(); matare(c, g, S.misst, Txt('Misstanke'), 58);
    c.font = '13px Georgia, serif'; c.fillStyle = 'rgba(240,212,138,.95)'; c.textAlign = 'center'; c.fillText(Txt('Pilar: {0}  ·  Vakter på däck: {1}', S.pilar, S.vakter.filter(function (v) { return !v.nere && !v.faller; }).length), g.B / 2, 104);
    if (st.mal && st.drag > 0.3) skylt(c, g, st.ser ? Txt('En annan vakt ser honom.') : Txt('Ingen ser honom.'), { y: 132, px: 14, farg: st.ser ? '#ffb4a0' : '#cfe6c8' });
    else if (st.textT > 0) skylt(c, g, st.text, { y: 132, a: Math.min(1, st.textT * 2) });
    else if (st.tips > 0) skylt(c, g, Txt('Håll för att spänna bågen och dra för att sikta. Släpp för att skjuta. Den som håller för länge börjar darra.'), { y: 132, px: 14, a: Math.min(1, st.tips) });
  };
  sc.ner = function (mm, p) { st.sist = p; if (!(st.trott > 0)) st.nere = true; };
  sc.dra = function (mm, p, nere) { if (!nere || !st.sist) { st.sist = p; return; } var sk = skala(); st.ax = U.klam(st.ax + (p.x - st.sist.x) / sk, -60, 1010); st.ay = U.klam(st.ay + (p.y - st.sist.y) / sk, -150, 50); st.sist = p; };
  sc.upp = function () { if (st.nere && st.drag >= 0.9) skjut(); st.nere = false; st.sist = null; };
  sc.tangent = function (mm, k, ner) { if (k === ' ' || k === 'Enter') { if (ner) st.nere = true; else sc.upp(); } };
  sc.avsluta = function () { st.klar = true; st.res = {}; };
  sc.namn = 'sikte';
  return sc;
};

// ── repstegen ──
// x: { S, m, harVakt (utkiken i stäven lever och vet inget), man (hur många som följer dig) }
BU.Stege = function (x) {
  var S = x.S, m = x.m, st = { t: 0, h: 0, kl: 0, nere: false, klar: false, res: null, lyst: 0, fas: m.rnd() * 6, tips: 5, knarrT: 0 };
  st.steg = function (mm, dt) {
    st.t += dt; if (st.tips > 0) st.tips -= dt * (st.nere ? 1.6 : 0.5);
    var ljus = S.larm ? 0.05 : x.harVakt ? Math.sin(st.t * 0.52 + st.fas) * 0.95 + Math.sin(st.t * 1.21 + st.fas * 2) * 0.12 : null; st.ljus = ljus;
    st.lyst = ljus == null ? 0 : U.klam(1 - Math.abs(ljus) / 0.36, 0, 1);
    var ror = st.nere || mm.tangenter[' '] || mm.tangenter.ArrowUp || mm.tangenter.w;
    if (ror) { st.h = Math.min(1, st.h + dt * 0.19); st.kl += dt * 7; st.knarrT -= dt; if (st.knarrT <= 0) { st.knarrT = 0.45; m.ljud.brus(0.07, 420, 2, 0.03, 0, 'bandpass'); } if (!S.larm && st.lyst > 0.25) S.misst = Math.min(1, S.misst + 1.0 * st.lyst * dt); }
    if (S.misst >= 1 && !S.larm) { S.larm = true; m.ljud.illa(); st.upptackt = true; }
    if (st.h >= 1) { st.klar = true; st.res = { upptackt: !!st.upptackt || S.larm }; }
  };
  st.rita = function (mm, c) {
    var g = { B: mm.B, H: mm.H }; R.stege(c, g, { t: st.t, h: st.h, kl: st.kl, ljus: st.ljus, lyst: st.lyst, man: x.man });
    if (!S.larm) matare(c, g, S.misst, st.lyst > 0.25 ? Txt('Lyktan lyser över relingen. Häng still.') : Txt('Misstanke'), 58);
    if (st.upptackt) skylt(c, g, Txt('Han har sett er. Upp, fort!'), { y: 84, farg: '#ffb4a0' });
    else if (st.tips > 0) skylt(c, g, x.harVakt ? Txt('Håll för att klättra. Häng still när lyktan lyser över er.') : Txt('Håll för att klättra.'), { y: 84, px: 14, a: Math.min(1, st.tips) });
  };
  st.ner = function () { st.nere = true; }; st.upp = function () { st.nere = false; }; st.dra = function () {}; st.tangent = function () {};
  st.namn = 'stege';
  return st;
};

// ── knivmötet ──
// x: { m, ovetande (han vet inte att du finns), hjalp (id på den som är med dig, eller null), stal, sar (sår du redan har), tyg (visa tygbiten när han har fallit), forsta (förklara handgreppen) }
// svaret: { nere (vakten föll), tyst (utan ett ljud), sar (nya sår du fick) }
BU.Kniv = function (x) {
  var m = x.m, st = { t: 0, d: 0, gang: 0, fas: x.ovetande ? 'smyg' : 'kamp', ft: 0, vrid: 0, tell: 0, ring: null, band: [0.15, 0.55], hot: 0, glimt: 0, parad: 0, blod: 0, tyg: !!x.tyg, knarr: 0, hjalp: null, jagFall: 0, skada: 0, vaktNere: 0,
    nere: false, klar: false, res: null, rad: '', radT: 0, tips: x.forsta ? 6 : 2.5 };
  var lyss = { lage: 'gar', t: 2.2 + m.rnd() * 2 }, strak = 0, stegT = 0, rorT = 0, sar = 0, tyst = false, rond = null, pulsT = 0, last = false;
  function sag(t, tid) { st.rad = t; st.radT = tid || 2.6; }
  function tillKamp(varfor) {
    st.fas = 'kamp'; st.ft = 0; st.ring = null; st.vrid = 0; st.tell = 0; tyst = false; st.dMal = 0.7; nyRond(0.9);
    m.ljud.ton(330, 220, 0.3, 'sawtooth', 0.05); m.ljud.ton(280, 190, 0.35, 'sawtooth', 0.04, 0.12); sag(varfor || 'Alarma!', 2.2);
  }
  function nyRond(vanta) { rond = { vanta: vanta == null ? 0.5 + m.rnd() * 0.5 : vanta, dra: 0.9 + m.rnd() * 0.5 + 0.2 * Math.min(3, x.fall || 0), fon: 0.6 + 0.2 * Math.min(3, x.fall || 0)      /* telefonen: längre tid på sig, och ännu längre för den som har fallit */, t: 0, avgjord: false, last: false }; st.hot = 0; st.glimt = 0; }
  if (!x.ovetande) { st.d = 0.5; st.dMal = 0.7; nyRond(1.3); sag(Txt('Han har sett dig.'), 2.4); }      // han väntar redan på dig
  function vaktFaller(utanLjud) { st.fas = 'dod'; st.ft = 0; st.ring = null; tyst = !!utanLjud; m.ljud.brus(0.12, 700, 1.2, 0.12, 0, 'bandpass'); m.ljud.ton(120, 60, 0.35, 'sine', 0.12, 0.25); m.ljud.brus(0.25, 180, 0.9, 0.16, 0.55, 'lowpass'); }
  st.steg = function (mm, dt) {
    st.t += dt; st.ft += dt; if (st.radT > 0) st.radT -= dt; if (st.tips > 0) st.tips -= dt * 0.6; if (st.knarr > 0) st.knarr = Math.max(0, st.knarr - dt * 1.8); if (st.skada > 0) st.skada = Math.max(0, st.skada - dt * 0.7); if (st.parad > 0) st.parad = Math.max(0, st.parad - dt * 1.6);
    var haller = st.nere || mm.tangenter[' ']; if (st.dMal != null && st.fas !== 'smyg') st.d += (st.dMal - st.d) * Math.min(1, dt * 5);
    if (st.fas === 'smyg') {
      // vakten lyssnar: först en rörelse med lyktan, sedan vänder han på huvudet
      lyss.t -= dt;
      if (lyss.lage === 'gar' && lyss.t <= 0) { lyss.lage = 'tell'; lyss.t = lyss.kort ? 0.3 : 0.6; lyss.T = lyss.t; lyss.kort = false; }
      else if (lyss.lage === 'tell') { st.tell = 1 - lyss.t / lyss.T; if (lyss.t <= 0) { lyss.lage = 'ser'; lyss.t = (1.0 + m.rnd() * 0.6) * (x.hjalp ? 0.8 : 1); } }
      else if (lyss.lage === 'ser') { st.vrid = Math.min(1, st.vrid + dt / 0.14); if (lyss.t <= 0) { lyss.lage = 'ater'; lyss.t = 0.3; } }
      else if (lyss.lage === 'ater') { st.vrid = Math.max(0, st.vrid - dt / 0.3); st.tell = Math.max(0, st.tell - dt / 0.3); if (lyss.t <= 0) { lyss.lage = 'gar'; lyss.t = 2.0 + m.rnd() * 2.6; st.vrid = 0; st.tell = 0; } }
      if (haller) {
        st.d = Math.min(1, st.d + dt * 0.17); st.gang += dt * 8; strak += dt; stegT -= dt;
        if (stegT <= 0) { stegT = 0.42; m.ljud.brus(0.05, 220, 1.4, 0.025, 0, 'lowpass'); if (m.rnd() < 0.04 + 0.42 * Math.max(0, strak - 1.15) && lyss.lage === 'gar') { st.knarr = 1; m.ljud.ton(240, 170, 0.22, 'sawtooth', 0.035); m.ljud.brus(0.2, 900, 4, 0.05, 0, 'bandpass'); lyss.t = 0; lyss.kort = true; strak = 0; } }
        if (st.vrid > 0.6) { rorT += dt; if (rorT > 0.12) { tillKamp(Txt('Han ser dig.')); return; } }
      } else { strak = Math.max(0, strak - dt * 2.2); rorT = 0; }
      if (st.ft > 24 && lyss.lage === 'gar') { lyss.t = 0; }
      if (st.d >= 1) { st.fas = 'hugg'; st.ft = -0.3; st.vrid = 0; st.tell = 0; last = !!haller; }
    } else if (st.fas === 'hugg') {
      var dur = x.stal ? 1.35 : 1.1; st.ring = st.ft < 0 ? 1 : 1 - st.ft / dur * (1 - 0.12);
      pulsT -= dt; if (pulsT <= 0) { pulsT = 0.42; m.ljud.ton(62, 40, 0.14, 'sine', 0.16); m.ljud.ton(58, 38, 0.12, 'sine', 0.1, 0.13); }
      if (st.ring < st.band[0] - 0.05) tillKamp(Txt('Han vänder sig om.'));
    } else if (st.fas === 'dod') {
      st.blod = U.klam((st.ft - 0.45) / 2.2, 0, 1); if (st.ft > (st.tyg ? 4.2 : 3.2)) { st.klar = true; st.res = { nere: true, tyst: tyst, sar: sar }; }
    } else if (st.fas === 'kamp') {
      if (st.vaktNere > 0) { st.vaktNere = Math.min(1, st.vaktNere + dt / 1.2); st.blod = U.klam((st.vaktNere - 0.3) / 0.7, 0, 1) * 0.8; if (st.hjalp != null) st.hjalp = Math.min(1, st.hjalp + dt / 0.7); if (st.vaktNere >= 1 && st.ft > 2.2) { st.klar = true; st.res = { nere: true, tyst: false, sar: sar }; } return; }
      rond.t += dt; var T = rond.vanta + rond.dra;
      if (rond.t < rond.vanta) { st.hot = Math.max(0, st.hot - dt * 3); st.glimt = 0; }
      else if (rond.t < T) { st.hot = (rond.t - rond.vanta) / rond.dra * 0.5; var kvar = T - rond.t; st.glimt = kvar < rond.fon ? 1 - kvar / rond.fon * 0.5 : 0; if (kvar < rond.fon && !rond.pip) { rond.pip = true; m.ljud.ton(1700, 2300, 0.08, 'sine', 0.05); } }
      else if (!rond.avgjord) {      // stöten kommer: ingen parad i tid
        rond.avgjord = true; st.hot = 1; st.glimt = 0; m.ljud.brus(0.1, 1600, 1.4, 0.14, 0, 'bandpass');
        if (x.hjalp && !rond.hjalpt && st.hjalp == null) { st.hjalp = 0; st.vaktNere = 0.001; st.ft = 0; sag(Txt('{0} tar honom bakifrån.', B.FOLK[x.hjalp].kort), 2.6); m.ljud.ton(120, 60, 0.35, 'sine', 0.12, 0.4); return; }
        sar++; st.skada = 1; m.ljud.ton(160, 70, 0.4, 'sawtooth', 0.09); sag(Txt('Bajonetten tar.'), 2);
        if ((x.sar || 0) + sar >= 2) { st.fas = 'fall'; st.ft = 0; return; }
      } else if (rond.t > T + 0.7) nyRond();
    } else if (st.fas === 'fall') {
      st.jagFall = U.klam(st.ft / 1.4, 0, 1); if (st.ft > 2.4) { st.klar = true; st.res = { nere: false, tyst: false, sar: sar }; }
    }
  };
  function tryck() {
    if (st.fas === 'hugg') { if (last || st.ft < 0) return; if (st.ring >= st.band[0] && st.ring <= st.band[1]) vaktFaller(true); else tillKamp(st.ring > st.band[1] ? Txt('För tidigt. Han sliter sig loss.') : Txt('För sent. Han vänder sig om.')); }
    else if (st.fas === 'kamp' && rond && !rond.avgjord && !st.vaktNere) {
      var T = rond.vanta + rond.dra, kvar = T - rond.t; if (rond.last) return;
      if (kvar <= rond.fon && kvar >= -0.02) { rond.avgjord = true; st.parad = 1; st.vaktNere = 0.001; st.ft = 0; m.ljud.klang(1); m.ljud.brus(0.12, 700, 1.2, 0.12, 0.18, 'bandpass'); m.ljud.ton(120, 60, 0.35, 'sine', 0.12, 0.45); m.ljud.brus(0.25, 180, 0.9, 0.16, 0.8, 'lowpass'); }
      else if (rond.t > rond.vanta * 0.5) { rond.last = true; sag(Txt('För tidigt.'), 1.2); }      // den som rycker till för tidigt hinner inte en gång till
    }
  }
  st.rita = function (mm, c) {
    var g = { B: mm.B, H: mm.H }; R.kniv(c, g, st);
    if (st.radT > 0) skylt(c, g, st.rad, { topp: true, a: Math.min(1, st.radT * 2), farg: '#ffd6c0' });
    var tip = st.fas === 'smyg' ? Txt('Håll fingret nere för att smyga. Släpp när han vänder sig om.') : st.fas === 'hugg' ? Txt('Tryck när ringen ligger i det ljusa bandet.') : st.fas === 'kamp' && !st.vaktNere ? Txt('Tryck i samma ögonblick som bajonetten blänker.') : '';
    if (tip && (st.tips > 0 || st.fas !== 'smyg')) skylt(c, g, tip, { y: 60, px: 14, a: st.fas === 'smyg' ? Math.min(1, st.tips) : 0.92 });
    if ((x.sar || 0) + sar > 0 && st.fas !== 'fall') { c.font = '13px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#e08a7a'; c.fillText(Txt('Du är sårad'), 14, 64); }
  };
  st.ner = function () { st.nere = true; tryck(); }; st.upp = function () { st.nere = false; last = false; }; st.dra = function () {};      // den som höll fingret nere när han kom fram måste släppa innan han hugger
  st.tangent = function (mm, k, ner) { if (k === ' ' || k === 'Enter') { if (ner) tryck(); else last = false; } };
  st.namn = 'kniv';
  // provspelarna i webbläsaren: avgör mötet utan att spela det
  st._avgor = function (res) { st.klar = true; st.res = res; };
  return st;
};

// ── slutscenen ──
// x: { m, rom, tyst, forst ('pil', 'kniv' eller null), sedd (har visats förut: får hoppas över) }
BU.REPLIKER = FT.BordRepliker;
BU.Tyg = function (x) {
  var m = x.m, st = { t: 0, klar: false, res: null, bild: 'vid', gang: 0, blick: 0, gar: 0, klapp: 0, talar: 0, tumme: 0, in: 1, rad: -1 }, sangT = 0, takt = 0, vol = 0, malVol = 1, stegT = 0, hopp = 0;
  var namn = x.rom === 'soldat' ? Txt('En soldat') : B.FOLK[x.rom].kort;
  // tidslinjen: [från, till, bild]. Replikerna ligger i den första tvåbilden.
  var REP = [[10.0, 13.8], [14.2, 18.4], [18.8, 28.4], [28.9, 32.9]], T = { ga: [5.2, 9.2], tva: 9.4, hand: [33.8, 41.4], blick: [42.2, 43.8], gar: [47.0, 48.2], vid2: 48.2, slut: 55.3 };      // luckorna rymmer Toros inspelade repliker (den tredje är 9,5 s)
  var NOTER = [392, 0, 494, 440, 392, 0, 330, 0, 392, 440, 494, 0, 587, 0, 494, 440, 392, 0, 440, 0, 370, 392, 440, 0, 392, 0, 0, 0, 294, 0, 330, 370];
  function sang(dt) {
    vol += (malVol - vol) * Math.min(1, dt * 1.5); sangT -= dt; if (sangT > 0 || vol < 0.02) return; sangT = 0.21; var n = NOTER[takt % NOTER.length], v = 0.05 * vol;
    if (n) { m.ljud.ton(n / 2, n / 2 * 0.995, 0.42, 'triangle', v, 0, 0.05); m.ljud.ton(n / 2 * 1.26, n / 2 * 1.25, 0.4, 'triangle', v * 0.6, 0.02, 0.06); if (takt % 2 === 0) m.ljud.ton(n, n, 0.16, 'triangle', v * 0.5); }
    if (takt % 4 === 0 || takt % 4 === 3) m.ljud.brus(0.045, 1900, 1.2, 0.07 * vol);      // handklapp
    if (takt % 8 === 0) m.ljud.ton(98, 96, 0.3, 'triangle', v * 1.4);
    if (takt % 16 === 5 && vol > 0.5) m.ljud.brus(0.35, 700 + m.rnd() * 300, 3, 0.03 * vol, 0, 'bandpass');      // skratt långt bort
    takt++;
  }
  st.steg = function (mm, dt) {
    st.t += dt; var t = st.t; sang(dt);
    st.in = t < 1.4 ? 1 - t / 1.4 : t > T.slut - 2.2 ? U.klam((t - (T.slut - 2.2)) / 2, 0, 1) : 0;
    st.bild = t < T.tva ? 'vid' : t < T.hand[0] ? 'tva' : t < T.hand[1] ? 'hand' : t < T.vid2 ? 'tva' : 'vid';
    st.gang = U.mjuk((t - T.ga[0]) / (T.ga[1] - T.ga[0]));
    var r = -1; REP.forEach(function (q, i) { if (t >= q[0] && t < q[1]) r = i; }); if (r !== st.rad) { st.rad = r; if (r >= 0 && x.rom === 'toro') Mo.las(BU.REPLIKER[r]); }      // rösten är Toros; säger någon annan replikerna står de bara i text
    st.talar = r >= 0 ? 1 : 0; st.klapp = t > REP[0][0] && t < T.hand[0] ? 1 : 0;
    st.tumme = Math.sin((t - T.hand[0]) * 0.9) * 0.5 + 0.5;
    st.blick = t < T.blick[0] ? 0 : U.mjuk((t - T.blick[0]) / (T.blick[1] - T.blick[0]));
    st.gar = st.bild === 'tva' ? U.klam((t - T.gar[0]) / (T.gar[1] - T.gar[0]), 0, 1) : t >= T.vid2 ? U.klam((t - T.vid2) / 5.2, 0, 1) : 0;
    malVol = t < T.hand[0] ? 1 : t < T.vid2 ? 0.22 : 0.7;
    // de hårda stegen över järnet
    if (t > T.gar[0] && t < T.slut - 1.5) { stegT -= dt; if (stegT <= 0) { stegT = 0.46; var av = t < T.vid2 ? 1 : Math.max(0.15, 1 - (t - T.vid2) / 5.5); m.ljud.brus(0.08, 150, 1.2, 0.3 * av, 0, 'lowpass'); m.ljud.ton(95, 60, 0.09, 'sine', 0.22 * av); m.ljud.brus(0.03, 2400, 2, 0.05 * av, 0.01); } }
    if (hopp > 0 && !mm.tangenter[' '] && !st.nere) hopp = Math.max(0, hopp - dt * 2); if (x.sedd && (st.nere || mm.tangenter[' '])) { hopp += dt; if (hopp > 1.1) st.t = Math.max(st.t, T.slut - 0.3); }
    if (t >= T.slut) { st.klar = true; st.res = {}; }
  };
  st.rita = function (mm, c) {
    var g = { B: mm.B, H: mm.H }; R.tyg(c, g, { t: st.t, bild: st.bild, rom: x.rom, tyst: x.tyst, pil: x.forst === 'pil', gang: st.gang, blick: st.blick, gar: st.gar, klapp: st.klapp, talar: st.talar, tumme: st.tumme, in: st.in });
    if (st.rad >= 0 && st.bild === 'tva') skylt(c, g, namn + ': ' + BU.REPLIKER[st.rad], { y: 62, farg: '#f0d48a' });
    if (x.sedd && st.t > 2 && st.t < T.slut - 2.5) { c.font = '12px Georgia, serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(232,224,200,' + (0.4 + 0.5 * Math.min(1, hopp)) + ')'; c.fillText(hopp > 0.05 ? Txt('Hoppar över…') : Txt('Håll för att hoppa över'), g.B - 14, 62); }
  };
  st.ner = function () { st.nere = true; }; st.upp = function () { st.nere = false; }; st.dra = function () {}; st.tangent = function () {};
  st.namn = 'tyg'; st.T = T;
  return st;
};
})();
