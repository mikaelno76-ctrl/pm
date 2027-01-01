/* Fälttåget – passagen vid Humaitá, natten till den 19 februari 1868 (ft_passagen.js).
   Sex brasilianska pansarfartyg går uppför floden i tre par: ett pansarskepp med en monitor
   surrad vid sidan som vetter från batterierna. Spelaren står vid strandkanonerna.

   Kulorna studsar mot pansaret, så skeppen går inte att sänka. Det som går att träffa:
     trossarna i för och akter – två träffar på var, sedan driver monitorn bort nedströms
     skorstenen                – ångan sjunker, och skeppet orkar sämre över kedjan
     styrhytten                – skeppet tappar kursen en stund
     en öppen kanonlucka       – kanonen där inne tystnar
   Nio träffar på de svaga punkterna i tät följd får ett pansarskepp att backa ur elden. Skeppen syns bara
   när kanonerna blixtrar eller en lysraket brinner. Betyget är hur många av de sex som kommer
   förbi kedjan innan det ljusnar. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;
var XC = 1300, VY = 500, FLOD0 = 268, FLOD1 = 728, GRYNING = 118, FART = 42, SS = 1.4;      // SS: skeppens skala
// Avvägningen. Siffrorna är satta med en skjutande testspelare (se docs/HUMAITA.md).
var P = { ladd: 1.9, tross: 2, backa: 7, lak: 0.05, over: 12, skorsten: 0.16, angaMin: 0.35, angaUpp: 0.02, stun: 2.2, skydd: 8, port: [6, 9], chans: 0.55, nere: 8, tol: 7, vila: 3.5, slitTryck: 0.03, slitForbi: 0.25, slitK: 1.2 };
var LADD = P.ladd;
var PAR = [{ namn: 'Barroso', mon: 'Rio Grande', start: 0.4 }, { namn: 'Bahia', mon: 'Alagoas', start: 25 }, { namn: 'Tamandaré', mon: 'Pará', start: 50 }];      // telefonen: tätare mellan paren
// de svaga punkterna, räknat från pansarskeppets mitt (x) och vattenlinje (y)
var DEL = { hytt: { x: 22, y: -53, b: 18, h: 14 }, skorsten: { x: -6, y: -68, b: 14, h: 44 }, tross0: { x: -92, y: -24, b: 20, h: 20 }, tross1: { x: 64, y: -24, b: 20, h: 20 }, port0: { x: -22, y: -30, b: 14, h: 11 }, port1: { x: 16, y: -30, b: 14, h: 11 } };
var KANONNAMN = ['Maestranza', 'Londres', 'Tacuarí', 'Cadenas'];

function diagram() {      // liten skiss till inledningen: vad man ska sikta på
  return Txt('<svg viewBox="0 0 320 120" style="width:100%;max-width:440px;display:block;margin:6px auto 2px" role="img" aria-label="Ett pansarskepp med en monitor surrad bakom. Trossarna, skorstenen, styrhytten och kanonluckorna är utmärkta."><rect x="0" y="92" width="320" height="28" fill="#16283a"/><rect x="58" y="62" width="150" height="8" fill="#3a4250"/><rect x="92" y="46" width="24" height="16" fill="#3a4250"/><path d="M30 76 L44 92 L276 92 L296 76 Z" fill="#555c68"/><rect x="118" y="48" width="76" height="28" fill="#6a717e"/><rect x="176" y="34" width="18" height="14" fill="#8a92a0"/><rect x="148" y="8" width="14" height="40" fill="#4a4f58"/><rect x="132" y="57" width="12" height="10" fill="#ffb648"/><rect x="170" y="57" width="12" height="10" fill="#15181d"/><path d="M66 76 L72 64 M222 76 L216 64" stroke="#f0e6c8" stroke-width="2.5"/><circle cx="69" cy="70" r="7" fill="none" stroke="#f0d48a" stroke-width="1.5"/><circle cx="219" cy="70" r="7" fill="none" stroke="#f0d48a" stroke-width="1.5"/><g font-family="Georgia,serif" font-size="10.5" fill="#f0e6c8"><text x="4" y="58">trossen</text><text x="228" y="58">trossen</text><text x="112" y="10">skorstenen</text><text x="198" y="32">styrhytten</text><text x="96" y="110">öppen lucka</text><text x="232" y="110">pansar: studsar</text></g><path d="M138 68 L128 100" stroke="#f0e6c8" stroke-width="1"/><path d="M250 86 L262 100" stroke="#f0e6c8" stroke-width="1"/></svg>');
}

Mo.spel.passagen = function (opt) {
  var krig = opt.krig || {}, mot = (krig.mot && krig.mot.fiende) || 0, tunn = !!krig.tunn, S, sk = 1, vx0 = 0, vy0 = 0, vb = 1500, stjarnor = [], M, knapp;
  function nytt(m) {
    var r = m.rnd;
    S = { t: 0, par: PAR.map(function (p, i) {
        var portar = [{ d: 'port0', oppen: 0, nasta: 5 + r() * 5, tyst: 0 }]; if (!tunn) portar.push({ d: 'port1', oppen: 0, nasta: 8 + r() * 6, tyst: 0 });
        return { i: i, namn: p.namn, mon: p.mon, start: p.start, x: -340, fas: 'vantar', anga: 1, skada: 0, fram: 0, stun: 0, skydd: 0, tross: [P.tross, P.tross], los: null, portar: portar, gnista: r() * 3, kant: 0, vila: 0 };
      }),
      kanoner: KANONNAMN.map(function (n, i) { return { namn: n, i: i, ladd: 0, nere: 0, rek: 0 }; }),
      skott: [], fx: [], text: [], raket: { antal: 2, ladd: 0, brinner: [] }, blixt: 0, forbi: 0, forbiPar: 0, loss: 0, backat: 0, kedja: 0, slit: 0, skak: 0, gry: 0, traffar: 0, avlossade: 0, slutT: -1, lar: 0, namn: 0, namnPar: -1, namnVisat: false };
    stjarnor = []; for (var i = 0; i < 110; i++) stjarnor.push([r(), r(), 0.4 + r() * 0.6]);
  }
  // ── kameran: hela floden på breda skärmar, sträckan framför kedjan på smala ──
  function kamera(m) {
    var vb0 = m.B / (m.H / 900); vb = U.klam(vb0, 880, 1500); sk = m.B / vb; vx0 = XC + 150 - vb; var vh = m.H / sk; vy0 = vh >= 900 ? 900 - vh + Math.min(60 / sk, (vh - 900) * 0.3) : 882 - vh;      // smala skärmar: mer himmel, och kanonerna nära nederkanten
    if (S) S.par.forEach(function (p) { if (p.fas === 'vantar') p.x = vx0 - 120; });      // telefonen: skeppen börjar vid bildens kant
    S && S.kanoner.forEach(function (k, i) { k.x = vx0 + vb * (0.14 + 0.225 * i); k.y = 800; });
  }
  function tol() { return Math.max(U.klam(P.tol / sk, P.tol * 0.8, P.tol * 2.2), 26 / sk); }      // telefonen: ett finger bredvid räcker
  function ljus() { var l = S.blixt; S.raket.brinner.forEach(function (b) { var kvar = b.T - b.t; l = Math.max(l, Math.min(1, kvar / 0.8, b.t / 0.25) * (0.82 + 0.08 * Math.sin(b.t * 31))); }); return U.klam(Math.max(l, 0.5) + S.gry * 0.9, 0, 1); }
  function delPos(p, d) { var D = DEL[d]; return { x: p.x + D.x * SS, y: VY + D.y * SS, b: D.b * SS, h: D.h * SS }; }
  function sag(x, y, t, farg) { S.text.push({ x: x, y: y, t: 0, s: t, f: farg || '#fff2c4' }); }
  // ── skotten ──
  function skjut(wx, wy) {
    if (S.slutT >= 0) return false;
    var b = null, bd = 1e9; S.kanoner.forEach(function (k) { if (k.ladd > 0 || k.nere > 0) return; var d = Math.abs(k.x - wx); if (d < bd) { bd = d; b = k; } });
    if (!b) { M.ljud.ton(180, 160, 0.05, 'square', 0.03); return false; }
    wy = U.klam(wy, FLOD0 - 40, FLOD1 - 6);
    var dist = Math.hypot(wx - b.x, wy - b.y), T = 0.42 + dist / 1500; b.ladd = P.ladd; b.rek = 1; S.avlossade++;
    S.skott.push({ x0: b.x + 54, y0: b.y - 46, x1: wx, y1: wy, t: 0, T: T, egen: true }); S.blixt = Math.max(S.blixt, 0.62); S.fx.push({ typ: 'mynning', x: b.x + 54, y: b.y - 46, t: 0, T: 0.22 }); S.fx.push({ typ: 'krutrok', x: b.x + 60, y: b.y - 50, t: 0, T: 2.4 }); M.ljud.kanon(0.8);
    return true;
  }
  function traff(sx, sy) {
    var tl = tol(), bast = null, bd = 1e9, pansar = null;
    S.par.forEach(function (p) {
      if (p.fas === 'vantar' || p.fas === 'borta') return;
      if (p.fas === 'kommer' || p.fas === 'kedja') ['tross0', 'tross1', 'hytt', 'skorsten', 'port0', 'port1'].forEach(function (d) {      // ett skepp som är förbi eller backar är ute ur striden
        if (d === 'tross0' && p.tross[0] <= 0) return; if (d === 'tross1' && p.tross[1] <= 0) return;
        if (d.charAt(0) === 'p') { var po = p.portar.filter(function (q) { return q.d === d; })[0]; if (!po || po.oppen <= 0) return; }
        var q = delPos(p, d), dx = Math.max(0, Math.abs(sx - q.x) - q.b / 2), dy = Math.max(0, Math.abs(sy - q.y) - q.h / 2), dd = Math.hypot(dx, dy);
        if (dd <= tl && dd < bd) { bd = dd; bast = { p: p, d: d }; }
      });
      var lx = (sx - p.x) / SS, ly = (sy - VY) / SS; if (Math.abs(lx) < 112 && ly > -18 && ly < 6) pansar = p; else if (lx > -42 && lx < 38 && ly > -46 && ly <= -18) pansar = p;
    });
    if (bast) {
      var p = bast.p, d = bast.d; S.traffar++; S.blixt = Math.max(S.blixt, 0.5);
      if (d === 'tross0' || d === 'tross1') {
        var ti = d === 'tross0' ? 0 : 1; p.tross[ti]--; S.fx.push({ typ: 'gnistor', x: sx, y: sy, t: 0, T: 0.5, n: 10 }); M.ljud.ton(700, 220, 0.18, 'sawtooth', 0.07);
        if (p.tross[0] <= 0 && p.tross[1] <= 0) { p.los = { x: p.x - 15 * SS, y: VY - 14 * SS, t: 0, a: 0 }; S.loss++; sag(sx, sy - 26, Txt('{0} driver loss!', p.mon), '#9fe0a0'); M.ljud.bra(); }
        else sag(sx, sy - 26, p.tross[ti] > 0 ? Txt('Trossen fransar sig') : Txt('Trossen av!'));
      } else if (d === 'skorsten') { if (p.vila > 0) { S.fx.push({ typ: 'anga', x: sx, y: sy, t: 0, T: 0.8 }); return; } p.vila = P.vila; p.anga = Math.max(P.angaMin, p.anga - P.skorsten); p.skada += 1; S.fx.push({ typ: 'anga', x: sx, y: sy, t: 0, T: 1.6 }); M.ljud.brus(0.7, 3200, 0.7, 0.16, 0, 'highpass'); sag(sx, sy - 30, Txt('Skorstenen!')); }
      else if (d === 'hytt') { if (p.skydd > 0) { S.fx.push({ typ: 'gnistor', x: sx, y: sy, t: 0, T: 0.3, n: 5 }); M.ljud.klang(); return; } p.stun = P.stun; p.skydd = P.skydd; p.skada += 1; p.fram = Math.max(0, p.fram - 0.05); S.fx.push({ typ: 'gnistor', x: sx, y: sy, t: 0, T: 0.6, n: 14 }); M.ljud.klang(1.4); M.ljud.ton(240, 90, 0.3, 'square', 0.06); sag(sx, sy - 26, Txt('Styrhytten!')); }
      else { var po = p.portar.filter(function (q) { return q.d === d; })[0]; po.oppen = 0; po.tyst = 22; po.avbruten = true; p.skada += 0.5; p.stun = Math.max(p.stun, 1); S.fx.push({ typ: 'small', x: sx, y: sy, t: 0, T: 0.5 }); M.ljud.ton(160, 50, 0.4, 'sawtooth', 0.1); sag(sx, sy - 24, Txt('Rakt in i luckan!')); }
      if (p.skada >= P.backa && p.fas !== 'backar' && p.fas !== 'forbi') { p.fas = 'backar'; S.backat++; sag(p.x, VY - 128 * SS, Txt('{0} backar ur elden!', p.namn), '#9fe0a0'); M.ljud.bra(); }
      return;
    }
    if (pansar) { S.fx.push({ typ: 'studs', x: sx, y: sy, t: 0, T: 0.7, vx: (M.rnd() - 0.5) * 160, vy: -160 - M.rnd() * 120 }); S.fx.push({ typ: 'gnistor', x: sx, y: sy, t: 0, T: 0.3, n: 6 }); M.ljud.klang(); S.blixt = Math.max(S.blixt, 0.3); if (S.lar < 2 && S.t > 6) { S.lar++; sag(sx, sy - 22, Txt('Studsar mot pansaret'), '#c9d2e0'); } }
    else { S.fx.push({ typ: 'plask', x: sx, y: sy, t: 0, T: 0.9 }); M.ljud.plask(0.7); }
  }
  function fiendeEld(p, po) {
    var mal = S.kanoner.filter(function (k) { return k.nere <= 0; }); if (!mal.length) mal = S.kanoner; var k = mal[Math.floor(M.rnd() * mal.length)], q = delPos(p, po.d), chans = U.klam(P.chans + mot * 0.07, 0.15, 0.8), tr = M.rnd() < chans;
    S.skott.push({ x0: q.x, y0: q.y, x1: k.x + (tr ? 0 : (M.rnd() < 0.5 ? -1 : 1) * (46 + M.rnd() * 40)), y1: k.y - 8, t: 0, T: 0.75, egen: false, k: tr ? k : null }); S.fx.push({ typ: 'mynning', x: q.x, y: q.y, t: 0, T: 0.25, stor: 1 }); S.blixt = Math.max(S.blixt, 0.42); M.ljud.fjarran(1.1);
  }
  function steg(m, dt) {
    var r = m.rnd, i; S.t += dt; S.blixt = Math.max(0, S.blixt - dt * 2.4); S.skak = Math.max(0, S.skak - dt * 3);
    S.raket.brinner = S.raket.brinner.filter(function (b) { b.t += dt; return b.t < b.T; });
    S.raket.antal = 1; S.raket.ladd += dt; if (S.raket.ladd >= 9) { S.raket.ladd = 0; raket(); }      // telefonen: raketerna går av sig själva
    S.kanoner.forEach(function (k) { k.ladd = Math.max(0, k.ladd - dt); k.nere = Math.max(0, k.nere - dt); k.rek = Math.max(0, k.rek - dt * 3); });
    var vidKedjan = 0;
    S.par.forEach(function (p) {
      if (p.fas === 'vantar') { if (S.t >= p.start) p.fas = 'kommer'; else return; }
      if (p.fas === 'borta') return;
      p.stun = Math.max(0, p.stun - dt); p.skydd = Math.max(0, p.skydd - dt); p.vila = Math.max(0, p.vila - dt); p.anga = Math.min(1, p.anga + P.angaUpp * dt); p.skada = Math.max(0, p.skada - P.lak * dt); p.gnista += dt;
      var surrad = !p.los;
      if (p.fas === 'kommer') { p.x += FART * (0.45 + 0.55 * p.anga) * (p.stun > 0 ? 0.25 : 1) * dt; if (p.x >= XC - 118 * SS) { p.x = XC - 118 * SS; p.fas = 'kedja'; sag(p.x, VY - 128 * SS, Txt('{0} ligger mot kedjan', p.namn), '#ffd9a0'); } }
      else if (p.fas === 'kedja') { vidKedjan++; if (p.stun <= 0) { p.fram += p.anga * (surrad ? 0.85 : 1) * (1 + P.slitK * S.slit) / P.over * dt; S.slit += P.slitTryck * p.anga * dt; } p.kant = Math.sin(S.t * 9 + p.i) * (p.stun > 0 ? 0.3 : 1); if (p.fram >= 1) { p.fas = 'forbi'; S.forbiPar++; S.slit += P.slitForbi; var n = surrad ? 2 : 1; S.forbi += n; sag(p.x + 40, VY - 128 * SS, surrad ? Txt('{0} och {1} är förbi', p.namn, p.mon) : Txt('{0} är förbi', p.namn), '#ffb090'); m.ljud.illa(); } }
      else if (p.fas === 'forbi') { p.x += FART * 1.2 * dt; if (p.x > XC + 620) p.fas = 'borta'; }
      else if (p.fas === 'backar') { p.x -= FART * 0.55 * dt; if (p.x < vx0 - 420) p.fas = 'borta'; }
      if (p.los) { p.los.t += dt; p.los.x -= 30 * dt; p.los.y -= 3 * dt * Math.max(0, 1 - p.los.t / 8); p.los.a = Math.min(0.16, p.los.t * 0.02); }
      // kanonluckorna: öppnas, lyser en stund och skjuter
      if (p.fas === 'kommer' || p.fas === 'kedja') p.portar.forEach(function (po) {
        if (po.tyst > 0) { po.tyst -= dt; return; }
        if (po.oppen > 0) { po.oppen -= dt; if (po.oppen <= 0.3 && !po.skjutit) { po.skjutit = true; fiendeEld(p, po); } if (po.oppen <= 0) { po.nasta = P.port[0] + r() * (P.port[1] - P.port[0]); } return; }
        if (p.x < vx0 - 60) return; po.nasta -= dt; if (po.nasta <= 0) { po.oppen = 1.7; po.skjutit = false; }
      });
    });
    S.kedja = vidKedjan;
    if (!S.namnVisat) { var forsta = S.par.filter(function (p) { return p.fas === 'kommer' && p.x > vx0 + 180; })[0]; if (forsta && ljus() > 0.5) { S.namnVisat = true; S.namn = 7; S.namnPar = forsta.i; } } else if (S.namn > 0) S.namn -= dt;
    if (vidKedjan && !Mo.TEST) { m.ljud.slinga('kedja', 90, 3, 'bandpass'); m.ljud.styrka('kedja', 0.1, 0.4); } else m.ljud.styrka('kedja', 0, 0.4);
    // kulor i luften
    for (i = S.skott.length - 1; i >= 0; i--) { var s = S.skott[i]; s.t += dt; if (s.t < s.T) continue; S.skott.splice(i, 1);
      if (s.egen) traff(s.x1, s.y1); else { S.fx.push({ typ: 'jord', x: s.x1, y: s.y1, t: 0, T: 0.8 }); m.ljud.brus(0.3, 300, 0.7, 0.2, 0, 'lowpass'); if (s.k) { s.k.nere = P.nere; S.skak = 1; sag(s.k.x, s.k.y - 70, Txt('{0}: servisen i skydd', s.k.namn), '#ffb090'); } } }
    S.fx = S.fx.filter(function (f) { f.t += dt; return f.t < f.T; }); S.text = S.text.filter(function (f) { f.t += dt; return f.t < 2.2; });
    // gryningen
    if (S.slutT < 0 && (S.t >= GRYNING || S.par.every(function (p) { return p.fas === 'borta' || p.fas === 'forbi' || p.fas === 'backar'; }))) { S.slutT = 0; S.par.forEach(function (p) { if (p.fas === 'kommer' || p.fas === 'kedja') { p.fas = 'backar'; } }); if (S.t >= GRYNING) sag(XC - 300, FLOD0 + 40, Txt('Det ljusnar. De som inte är förbi vänder.'), '#fff2c4'); m.ljud.styrka('kedja', 0, 0.3); }
    if (S.slutT >= 0) { S.slutT += dt; S.gry = Math.min(1, S.slutT / 3.2); if (S.slutT > (Mo.TEST ? 0.1 : 3.6)) slut(m); }
    var kvar = Math.max(0, GRYNING - S.t); m.status(Txt('Förbi kedjan: {0} av 6 · gryning om {1}.{2}', S.forbi, Math.floor(kvar / 60), ('0' + Math.floor(kvar % 60)).slice(-2)));
  }
  function slut(m) {
    if (m.slut) return; var n = S.forbi, g = n <= 1 ? 'lysande' : n === 2 ? 'seger' : n <= 4 ? 'taktisk' : 'nederlag', rader = [];
    rader.push(n === 0 ? Txt('Inget av de sex fartygen kom förbi kedjan.') : n === 6 ? Txt('Alla sex kom förbi kedjan, som i historien.') : Txt('{0} av de sex fartygen kom förbi kedjan.', n));
    if (S.loss) rader.push(S.loss === 1 ? Txt('En monitor sköts loss och drev hjälplös nedströms i mörkret. Den ligger ensam där nu.') : Txt('{0} monitorer sköts loss och drev hjälplösa nedströms i mörkret. De ligger ensamma där nu.', S.loss));
    if (S.backat) rader.push(S.backat === 1 ? Txt('Ett pansarskepp fick så mycket stryk att det backade ur elden.') : Txt('{0} pansarskepp fick så mycket stryk att de backade ur elden.', S.backat));
    rader.push(Txt('Batterierna avlossade {0} skott. {1} träffade något annat än pansar.', S.avlossade, S.traffar));
    rader.push(Txt('I verkligheten gick alla sex förbi den natten. Kulorna studsade, och kedjan låg så djupt att kölarna gled över den. En av monitorerna, Alagoas, fick trossen avskjuten och drev bort, men ångade förbi ensam i gryningen.'));
    m.klar({ grad: g, rubrik: n <= 2 ? Txt('Kedjan håller') : n <= 4 ? Txt('Några slank förbi') : Txt('Passagen'), rader: rader, data: { forbi: n, loss: S.loss, backat: S.backat } });
  }
  function raketKnapp() { if (!knapp) return; knapp.textContent = Txt('🎆 Lysraket ({0})', S.raket.antal); knapp.disabled = S.raket.antal <= 0; }
  function raket() {
    if (M.paus || M.slut || S.raket.antal <= 0 || S.slutT >= 0) return; S.raket.antal--; S.raket.brinner.push({ t: 0, T: 5.5, x: vx0 + vb * (0.3 + 0.4 * M.rnd()) }); raketKnapp();
    M.ljud.brus(0.9, 2400, 1.2, 0.1, 0, 'bandpass'); M.ljud.ton(500, 1500, 0.7, 'sine', 0.03);
  }
  // ── ritandet ──
  function X(x) { return (x - vx0) * sk; } function Y(y) { return (y - vy0) * sk; }
  function bl(a, b, l) { return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * l) + ',' + Math.round(a[1] + (b[1] - a[1]) * l) + ',' + Math.round(a[2] + (b[2] - a[2]) * l) + ')'; }
  function monitor(c, x, y, L, alfa) {
    c.save(); c.globalAlpha = alfa; c.fillStyle = bl([13, 18, 27], [78, 80, 84], L); c.beginPath(); c.moveTo(x - 76, y - 7); c.lineTo(x + 70, y - 7); c.lineTo(x + 82, y); c.lineTo(x - 80, y); c.fill();
    c.fillStyle = bl([15, 20, 29], [112, 112, 114], L); c.beginPath(); c.moveTo(x - 64, y - 7); c.lineTo(x - 64, y - 22); c.quadraticCurveTo(x - 50, y - 27, x - 36, y - 22); c.lineTo(x - 36, y - 7); c.fill();
    c.fillStyle = bl([12, 16, 24], [66, 64, 64], L); c.fillRect(x - 27, y - 31, 8, 24); c.fillStyle = bl([10, 14, 20], [18, 20, 24], L); c.fillRect(x - 41, y - 18, 6, 5); c.restore();
  }
  // pansarskeppet i sin egen skala: mitten i origo, vattenlinjen på y = 0
  function skepp(c, p, L, t) {
    var x = 0, y = 0, i, hull = bl([11, 16, 25], [70, 70, 72], L), kas = bl([13, 18, 27], [118, 116, 114], L), ljusare = bl([14, 19, 28], [150, 148, 142], L), ror = p.fas === 'kommer' || p.fas === 'forbi';
    // spegling och svall
    c.fillStyle = 'rgba(2,4,8,.34)'; c.beginPath(); c.ellipse(x, y + 9, 116, 7, 0, 0, 7); c.fill();
    if (ror) { c.strokeStyle = 'rgba(214,226,240,' + (0.3 + 0.4 * L) + ')'; c.lineWidth = 2; for (i = 0; i < 4; i++) { var f = ((t * 0.9 + i * 0.25) % 1); c.beginPath(); c.moveTo(x + 112 - f * 20, y + 3 + f * 3); c.quadraticCurveTo(x + 100 - f * 60, y + 9 + f * 8, x + 60 - f * 120, y + 7 + f * 10); c.stroke(); } c.fillStyle = 'rgba(226,236,248,' + (0.25 + 0.4 * L) + ')'; c.beginPath(); c.ellipse(x + 112, y + 2, 9, 4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 112, y + 4, 22, 3.5, 0, 0, 7); c.fill(); }
    // monitorn bakom, så länge den är surrad, och trossarna
    if (!p.los) {
      monitor(c, x - 15, y - 14, L * 0.85, 1);
      [[0, -96, -89], [1, 68, 61]].forEach(function (q) { var kvar = p.tross[q[0]]; if (kvar <= 0) return; c.strokeStyle = bl([24, 30, 40], [240, 228, 196], L); c.lineWidth = kvar >= P.tross ? 3 : 1.6; c.beginPath(); c.moveTo(x + q[1], y - 16); c.quadraticCurveTo(x + q[1] - 2, y - 22, x + q[2], y - 30); c.stroke(); if (kvar < P.tross) { c.lineWidth = 1; c.beginPath(); c.moveTo(x + q[1] - 2, y - 22); c.lineTo(x + q[1] + 5, y - 27); c.moveTo(x + q[1] - 3, y - 24); c.lineTo(x + q[1] - 9, y - 21); c.stroke(); } });
    }
    // skrovet med ramm, pansargördel och reling
    c.fillStyle = hull; c.beginPath(); c.moveTo(x - 110, y - 16); c.lineTo(x + 96, y - 16); c.lineTo(x + 118, y - 1); c.lineTo(x + 104, y + 4); c.lineTo(x - 104, y + 4); c.closePath(); c.fill();
    c.fillStyle = bl([9, 13, 20], [48, 48, 50], L); c.fillRect(x - 106, y - 4, 214, 3); c.strokeStyle = bl([14, 19, 27], [96, 94, 90], L); c.lineWidth = 1; c.beginPath(); c.moveTo(x - 108, y - 20); c.lineTo(x - 46, y - 20); c.moveTo(x + 42, y - 20); c.lineTo(x + 92, y - 20); c.stroke();
    for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 104 + i * 11, y - 20); c.lineTo(x - 104 + i * 11, y - 16); c.moveTo(x + 46 + i * 9, y - 20); c.lineTo(x + 46 + i * 9, y - 16); c.stroke(); }
    // kasematten med nitade plåtar
    c.fillStyle = kas; c.beginPath(); c.moveTo(x - 46, y - 16); c.lineTo(x - 40, y - 46); c.lineTo(x + 36, y - 46); c.lineTo(x + 42, y - 16); c.fill();
    c.fillStyle = bl([9, 13, 20], [84, 82, 80], L); for (i = 0; i < 8; i++) c.fillRect(x - 36 + i * 9.6, y - 44, 1.4, 26); c.fillRect(x - 41, y - 36, 78, 1.2); c.fillRect(x - 43, y - 26, 82, 1.2);
    // master och flagga
    c.strokeStyle = hull; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 84, y - 16); c.lineTo(x - 84, y - 78); c.moveTo(x + 78, y - 16); c.lineTo(x + 78, y - 62); c.stroke(); c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 84, y - 74); c.lineTo(x - 108, y - 18); c.moveTo(x + 78, y - 58); c.lineTo(x + 96, y - 18); c.stroke();
    if (L > 0.05) { c.globalAlpha = L; c.fillStyle = '#2a8a4a'; c.fillRect(x - 84, y - 78, 20, 12); c.fillStyle = '#f0d23a'; c.beginPath(); c.moveTo(x - 82, y - 72); c.lineTo(x - 74, y - 77); c.lineTo(x - 66, y - 72); c.lineTo(x - 74, y - 67); c.fill(); c.globalAlpha = 1; }
    // skorsten och styrhytt
    var S0 = DEL.skorsten; c.fillStyle = bl([12, 16, 23], [86, 82, 78], L); c.fillRect(x + S0.x - S0.b / 2, y + S0.y - S0.h / 2, S0.b, S0.h); c.fillStyle = bl([10, 13, 19], [44, 42, 42], L); c.fillRect(x + S0.x - S0.b / 2 - 1.5, y + S0.y - S0.h / 2, S0.b + 3, 5); c.fillRect(x + S0.x - S0.b / 2, y + S0.y - 4, S0.b, 2);
    var Hh = DEL.hytt; c.fillStyle = p.skydd > 0 ? bl([13, 18, 26], [104, 102, 100], L) : ljusare; c.fillRect(x + Hh.x - Hh.b / 2, y + Hh.y - Hh.h / 2, Hh.b, Hh.h); c.fillStyle = bl([6, 8, 12], [14, 16, 20], L); c.fillRect(x + Hh.x - Hh.b / 2 + 2, y + Hh.y - 3, Hh.b - 4, 3);
    // månljuset tecknar en svag kant längs det som vetter uppåt
    if (L < 0.6) { c.strokeStyle = 'rgba(150,172,214,' + 0.3 * (1 - L / 0.6) * (1 - S.gry) + ')'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 110, y - 16.5); c.lineTo(x - 46, y - 16.5); c.moveTo(x - 40, y - 46.5); c.lineTo(x + 36, y - 46.5); c.moveTo(x + 42, y - 16.5); c.lineTo(x + 96, y - 16.5); c.lineTo(x + 118, y - 1); c.moveTo(x + S0.x - S0.b / 2 - 0.5, y + S0.y + S0.h / 2); c.lineTo(x + S0.x - S0.b / 2 - 0.5, y + S0.y - S0.h / 2); c.lineTo(x + S0.x + S0.b / 2, y + S0.y - S0.h / 2); c.moveTo(x + Hh.x - Hh.b / 2, y + Hh.y - Hh.h / 2 - 0.5); c.lineTo(x + Hh.x + Hh.b / 2, y + Hh.y - Hh.h / 2 - 0.5); c.stroke(); }
    // röken och gnistorna ur skorstenen syns även i mörkret
    var sx = x + S0.x, sy = y + S0.y - S0.h / 2; for (i = 0; i < 7; i++) { var f2 = ((t * 0.4 + i * 0.143 + p.i * 0.3) % 1); c.fillStyle = 'rgba(' + (L > 0.2 ? '128,126,124' : '30,36,48') + ',' + (0.42 * (1 - f2) * (0.4 + 0.6 * p.anga)) + ')'; c.beginPath(); c.arc(sx - f2 * 90 - Math.sin(t + i) * 4, sy - f2 * 52 - 4, 6 + f2 * 22, 0, 7); c.fill(); }
    if (p.fas !== 'backar') { U.glod(c, sx, sy - 2, 14, '255,150,60', 0.4 * p.anga); for (i = 0; i < 4; i++) { var g = ((p.gnista * 0.9 + i * 0.27) % 1); c.fillStyle = 'rgba(255,' + Math.round(180 - g * 90) + ',70,' + (0.9 * (1 - g) * p.anga) + ')'; c.fillRect(sx - 2 + Math.sin(p.gnista * 5 + i * 2) * 5 - g * 16, sy - 4 - g * 36, 2, 2); } }
    if (p.vila > 0) for (i = 0; i < 5; i++) { c.fillStyle = 'rgba(236,240,248,' + 0.22 * Math.min(1, p.vila) + ')'; c.beginPath(); c.arc(sx + Math.sin(t * 2 + i * 1.7) * 12, sy + 10 + i * 6 - 8, 11 + i * 1.5, 0, 7); c.fill(); }
    // kanonluckorna
    p.portar.forEach(function (po) { var D = DEL[po.d], oppen = po.oppen > 0; c.fillStyle = oppen ? 'rgba(255,' + Math.round(150 + 60 * Math.sin(t * 20)) + ',70,' + U.klam((1.7 - po.oppen) * 1.4 + 0.25, 0, 1) + ')' : bl([7, 9, 14], [20, 22, 26], L); c.fillRect(x + D.x - D.b / 2, y + D.y - D.h / 2, D.b, D.h); if (oppen) { U.glod(c, x + D.x, y + D.y, 28, '255,170,80', 0.4); c.fillStyle = bl([13, 18, 27], [118, 116, 114], L); c.fillRect(x + D.x - D.b / 2 - 1, y + D.y - D.h / 2 - 4, D.b + 2, 3); } else if (po.tyst > 0 && L > 0.3) { c.strokeStyle = 'rgba(255,120,80,' + L * 0.7 + ')'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + D.x - 5, y + D.y - 4); c.lineTo(x + D.x + 5, y + D.y + 4); c.moveTo(x + D.x + 5, y + D.y - 4); c.lineTo(x + D.x - 5, y + D.y + 4); c.stroke(); } });
    // när skeppet ligger mot kedjan: hur långt det har kommit över
    if (p.fas === 'kedja') { var bw = 120; c.fillStyle = 'rgba(10,14,20,.7)'; U.rund(c, x - bw / 2, y - 108, bw, 9, 4); c.fill(); c.fillStyle = p.stun > 0 ? '#8fb0d8' : '#ffb060'; U.rund(c, x - bw / 2 + 1.5, y - 106.5, Math.max(4, (bw - 3) * U.klam(p.fram, 0, 1)), 6, 3); c.fill(); }
    // skadorna: en prick för varje träff på de svaga punkterna
    if ((p.fas === 'kommer' || p.fas === 'kedja') && p.skada > 0.05) for (i = 0; i < P.backa; i++) { c.fillStyle = i < Math.floor(p.skada + 0.01) ? '#ffcf70' : 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(x - (P.backa - 1) * 4.5 + i * 9, y - 119, 2.5, 0, 7); c.fill(); }
    // första gången ett skepp syns i ljus: vad som är vad
    if (false) {      // telefonen: ringen i stället för alla namnen på en gång
      var na = Math.min(1, S.namn) * L; c.globalAlpha = na; c.font = 'italic 11px Georgia, serif'; c.textAlign = 'center'; c.strokeStyle = '#f0d48a'; c.fillStyle = '#f6ecd0'; c.lineWidth = 0.9;
      [['trossen', DEL.tross0, -124, -52], ['trossen', DEL.tross1, 104, -58], ['skorstenen', DEL.skorsten, -40, -104], ['styrhytten', DEL.hytt, 66, -84], ['luckan', DEL.port0, -52, 22]].forEach(function (q) { if (q[0] === 'trossen' && p.los) return; c.beginPath(); c.moveTo(x + q[1].x, y + q[1].y); c.lineTo(x + q[2], y + q[3] + (q[3] > 0 ? -9 : 4)); c.stroke(); c.beginPath(); c.arc(x + q[1].x, y + q[1].y, Math.max(q[1].b, q[1].h) * 0.62, 0, 7); c.stroke(); c.strokeStyle = 'rgba(4,6,10,.9)'; c.lineWidth = 3; c.strokeText(q[0], x + q[2], y + q[3]); c.fillText(q[0], x + q[2], y + q[3]); c.strokeStyle = '#f0d48a'; c.lineWidth = 0.9; });
      c.globalAlpha = 1;
    }
  }
  function gabion(c, x, y, L) { c.fillStyle = bl([10, 9, 8], [112, 90, 56], L); U.rund(c, x - 13, y - 40, 26, 44, 4); c.fill(); c.strokeStyle = bl([5, 5, 5], [70, 54, 32], L); c.lineWidth = 1.2; for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 13, y - 34 + i * 8); c.lineTo(x + 13, y - 30 + i * 8); c.stroke(); } }
  function kanon(c, k, L) {
    var y = k.y, nere = k.nere > 0, jarn = nere ? bl([20, 12, 10], [70, 40, 34], L) : bl([14, 16, 20], [72, 70, 68], L * 0.8 + 0.06), tra = bl([12, 10, 8], [108, 74, 42], L * 0.8 + 0.05), i, eld = 0.55 + 0.12 * Math.sin(M.t * 9 + k.i * 2);
    // fyrfatet som värmer luntorna
    U.glod(c, k.x - 104, y - 2, 86, '255,150,70', 0.22 * eld); c.fillStyle = '#1a1410'; c.fillRect(k.x - 111, y - 2, 14, 12); c.fillStyle = 'rgba(255,170,80,' + eld + ')'; c.fillRect(k.x - 109, y - 6, 10, 5);
    gabion(c, k.x - 70, y + 8, Math.max(L, 0.12)); gabion(c, k.x + 78, y + 8, Math.max(L, 0.1)); gabion(c, k.x + 102, y + 12, Math.max(L, 0.08));
    // lavetten och eldröret
    var rx = k.x - k.rek * 12; c.fillStyle = tra; c.beginPath(); c.moveTo(rx - 44, y + 12); c.lineTo(rx - 30, y - 16); c.lineTo(rx + 20, y - 18); c.lineTo(rx + 34, y + 12); c.fill(); c.fillStyle = jarn; c.beginPath(); c.arc(rx - 28, y + 10, 10, 0, 7); c.arc(rx + 20, y + 10, 10, 0, 7); c.fill();
    c.save(); c.translate(rx - 4, y - 22); c.rotate(-0.36); c.fillStyle = jarn; c.beginPath(); c.moveTo(-34, -11); c.lineTo(62, -7); c.lineTo(62, 7); c.lineTo(-34, 11); c.closePath(); c.fill(); c.beginPath(); c.arc(-36, 0, 12, 0, 7); c.fill(); c.fillRect(-12, -12, 5, 24); c.fillRect(22, -10, 4, 20); c.fillRect(58, -9, 6, 18); c.restore();
    // servisen: tre man i keps
    [[-56, 0], [-40, -3], [52, 1]].forEach(function (o, n) { var gx = k.x + o[0], gy = y + 10 + o[1] + (nere ? 12 : 0), h = nere ? 0.55 : 1; c.fillStyle = bl([9, 11, 15], [44, 56, 110], L * 0.8 + 0.04); c.beginPath(); c.ellipse(gx, gy - 16 * h, 6.5, 15 * h, 0, 0, 7); c.fill(); c.fillStyle = bl([10, 9, 8], [150, 112, 84], L * 0.8 + 0.04); c.beginPath(); c.arc(gx, gy - 35 * h, 5.2, 0, 7); c.fill(); c.fillStyle = bl([12, 8, 8], [150, 36, 30], L * 0.8 + 0.04); c.fillRect(gx - 5.5, gy - 42 * h, 11, 4.5); void n; });
    // laddning eller skydd
    var bw = 62; c.fillStyle = 'rgba(8,10,14,.78)'; U.rund(c, k.x - bw / 2, y + 30, bw, 9, 4); c.fill();
    if (nere) { c.fillStyle = '#c8402c'; U.rund(c, k.x - bw / 2 + 1.5, y + 31.5, (bw - 3) * Math.min(1, k.nere / P.nere), 6, 3); c.fill(); } else { c.fillStyle = k.ladd > 0 ? '#c9a24a' : '#8fd08a'; U.rund(c, k.x - bw / 2 + 1.5, y + 31.5, Math.max(3, (bw - 3) * (1 - k.ladd / P.ladd)), 6, 3); c.fill(); }
    c.font = 'italic ' + Math.max(14, 10.5 / sk) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(232,224,200,' + (nere ? 0.5 : 0.78) + ')'; c.fillText(k.namn, k.x, y + 58); void i;
  }
  function rita(m, c) {
    var t = m.t, L = S ? ljus() : 0, i, B = m.B, H = m.H; if (!S) { c.fillStyle = '#060a12'; c.fillRect(0, 0, B, H); return; }
    var gry = S.gry, LG = Math.max(L, gry), hy = Y(FLOD0), himmel = c.createLinearGradient(0, 0, 0, hy); himmel.addColorStop(0, bl([3, 6, 15], [70, 96, 150], gry)); himmel.addColorStop(0.7, bl([9, 15, 32], [200, 170, 160], gry)); himmel.addColorStop(1, bl([16, 24, 44], [246, 184, 132], gry)); c.fillStyle = himmel; c.fillRect(0, 0, B, hy + 1);
    c.fillStyle = '#e8ecff'; stjarnor.forEach(function (s) { c.globalAlpha = s[2] * (1 - gry) * (0.65 + 0.35 * Math.sin(t * 2 + s[0] * 40)); var st = s[2] > 0.93 ? 2 : 1.3; c.fillRect(s[0] * B, s[1] * (hy - 24), st, st); }); c.globalAlpha = 1;
    // månskäran och några molnbankar
    var mx = B * 0.16, my = hy * 0.3, mr = Math.max(9, hy * 0.05); c.globalAlpha = 1 - gry * 0.8; U.glod(c, mx, my, mr * 5, '200,214,255', 0.18); c.fillStyle = '#e9eeff'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); c.fillStyle = bl([5, 9, 20], [90, 110, 156], gry); c.beginPath(); c.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.95, 0, 7); c.fill(); c.globalAlpha = 1;
    for (i = 0; i < 5; i++) { c.fillStyle = 'rgba(' + (gry > 0.3 ? '250,190,150' : '16,22,40') + ',' + (0.5 - gry * 0.2) + ')'; c.beginPath(); c.ellipse(B * ((i * 0.23 + 0.1 + t * 0.002) % 1.2 - 0.1), hy * (0.5 + 0.09 * (i % 3)), B * 0.16, hy * 0.035, 0, 0, 7); c.fill(); }
    // lysraketerna
    S.raket.brinner.forEach(function (b) { var u = b.t / b.T, rx = X(b.x) + u * 40 * sk, ry = Y(FLOD0 - 250 + u * 160), st = Math.min(1, (b.T - b.t) / 0.8, b.t / 0.25); U.glod(c, rx, ry, 340 * sk, '255,232,180', 0.42 * st); U.glod(c, rx, ry, 44 * sk, '255,250,230', 0.95 * st); c.strokeStyle = 'rgba(220,220,230,' + 0.3 * st + ')'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(rx - 30 * sk, ry - 40 * sk, rx - 20 * sk, ry - 110 * sk); c.stroke(); });
    c.save(); if (S.skak > 0) c.translate((m.rnd() - 0.5) * 8 * S.skak, (m.rnd() - 0.5) * 6 * S.skak); c.scale(sk, sk); c.translate(-vx0, -vy0);
    var x0 = vx0 - 20, x1 = vx0 + vb + 20, botten = vy0 + H / sk + 20;
    // Chacostranden på andra sidan, med palmer mot himlen
    c.fillStyle = bl([6, 10, 16], [40, 58, 40], Math.max(L * 0.5, gry)); c.beginPath(); c.moveTo(x0, FLOD0 + 6); for (i = 0; i <= 70; i++) { var bx = x0 + (x1 - x0) * i / 70; c.lineTo(bx, FLOD0 - 15 - 10 * Math.sin(bx * 0.021) - 6 * Math.sin(bx * 0.07 + 1) - 3 * Math.sin(bx * 0.19)); } c.lineTo(x1, FLOD0 + 6); c.fill();
    c.strokeStyle = c.fillStyle; c.lineWidth = 2.2; for (i = 0; i < 16; i++) { var px = Math.floor(x0 / 140) * 140 + i * 140 + ((i * 53) % 60), ph = 26 + (i * 37) % 22, py = FLOD0 - 16; if (px > x1) break; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 3, py - ph); c.stroke(); for (var j = 0; j < 6; j++) { var a = -2.9 + j * 0.56; c.beginPath(); c.moveTo(px + 3, py - ph); c.quadraticCurveTo(px + 3 + Math.cos(a) * 10, py - ph + Math.sin(a) * 10, px + 3 + Math.cos(a) * 17, py - ph + Math.sin(a) * 9 + 7); c.stroke(); } }
    // floden
    var fl = c.createLinearGradient(0, FLOD0, 0, FLOD1); fl.addColorStop(0, bl([12, 19, 34], [150, 142, 136], Math.max(L * 0.34, gry * 0.9))); fl.addColorStop(0.25, bl([9, 15, 27], [96, 110, 128], Math.max(L * 0.4, gry * 0.9))); fl.addColorStop(1, bl([6, 10, 19], [54, 70, 92], Math.max(L * 0.42, gry * 0.9))); c.fillStyle = fl; c.fillRect(x0, FLOD0, x1 - x0, FLOD1 - FLOD0);
    c.lineWidth = 1.6; for (i = 0; i < 64; i++) { var yy = FLOD0 + 10 + ((i * 53) % (FLOD1 - FLOD0 - 20)), dj = (yy - FLOD0) / (FLOD1 - FLOD0), xx = x0 + ((i * 197 - t * (14 + (i % 5) * 5) * (0.5 + dj)) % (x1 - x0) + (x1 - x0)) % (x1 - x0), ll = (10 + (i % 4) * 12) * (0.5 + dj); c.strokeStyle = 'rgba(190,206,230,' + (0.05 + 0.1 * dj + 0.16 * LG) + ')'; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + ll, yy); c.stroke(); }
    // månens och raketernas glitter i vattnet
    var glit = [[vx0 + (mx / sk), 0.5 * (1 - gry)]]; S.raket.brinner.forEach(function (b) { glit.push([b.x + (b.t / b.T) * 40, Math.min(1, (b.T - b.t) / 0.8, b.t / 0.25)]); });
    glit.forEach(function (q, n) { for (i = 0; i < 22; i++) { var gy2 = FLOD0 + 8 + i * i * 0.9 + (i * 13) % 9, bred = 6 + i * 3.2; if (gy2 > FLOD1 - 10) break; c.strokeStyle = 'rgba(' + (n ? '255,236,190' : '214,224,255') + ',' + q[1] * (0.34 - i * 0.012) * (0.6 + 0.4 * Math.sin(t * 5 + i * 1.7 + n)) + ')'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q[0] - bred + Math.sin(t * 2 + i) * 4, gy2); c.lineTo(q[0] + bred + Math.sin(t * 2 + i) * 4, gy2); c.stroke(); } });
    // kedjan över floden, på sina pråmar
    var spann = S.kedja ? 1 : 0, kx0 = XC + 34, ky0 = FLOD0 + 4, kx1 = XC - 40, ky1 = FLOD1 - 4, kmx = XC + 34 * spann + 5 * Math.sin(t * 8) * spann, kmy = (ky0 + ky1) / 2;
    c.strokeStyle = bl([32, 36, 44], [188, 176, 150], LG * 0.8 + 0.1); c.lineWidth = 4.4; c.setLineDash([9, 6]); c.beginPath(); c.moveTo(kx0, ky0); c.quadraticCurveTo(kmx, kmy, kx1, ky1); c.stroke(); c.setLineDash([]);
    for (i = 1; i <= 3; i++) { var u = i / 4, w = 1 - u, pxx = w * w * kx0 + 2 * w * u * kmx + u * u * kx1, pyy = w * w * ky0 + 2 * w * u * kmy + u * u * ky1, pb = 20 + u * 14; c.fillStyle = 'rgba(2,4,8,.3)'; c.beginPath(); c.ellipse(pxx, pyy + 6, pb + 4, 4, 0, 0, 7); c.fill(); c.fillStyle = bl([16, 18, 22], [116, 92, 62], LG * 0.8); c.beginPath(); c.moveTo(pxx - pb, pyy - 6); c.lineTo(pxx + pb, pyy - 6); c.lineTo(pxx + pb - 6, pyy + 5); c.lineTo(pxx - pb + 6, pyy + 5); c.fill(); }
    // monitorer som driver loss, och skeppen
    S.par.forEach(function (p) { if (p.los && p.los.x > vx0 - 260) { c.save(); c.translate(p.los.x, p.los.y); c.rotate(-p.los.a); c.scale(SS, SS); monitor(c, 0, 0, L * 0.85, U.klam(1 - (p.los.t - 16) / 6, 0, 1)); c.restore(); } });
    S.par.forEach(function (p) { if (p.fas !== 'vantar' && p.fas !== 'borta' && p.x > vx0 - 360) { c.save(); c.translate(p.x, VY + (p.fas === 'kedja' ? p.kant * 0.8 : 0)); c.scale(SS, SS); skepp(c, p, L, t); c.restore(); } });
    // den egna stranden: bröstvärn, Batería Londres valv och kedjehuset
    var mark = c.createLinearGradient(0, FLOD1 - 10, 0, FLOD1 + 260); mark.addColorStop(0, bl([11, 10, 10], [92, 76, 52], L * 0.6 + gry * 0.5)); mark.addColorStop(1, bl([4, 4, 5], [44, 36, 26], L * 0.5 + gry * 0.5)); c.fillStyle = mark; c.beginPath(); c.moveTo(x0, FLOD1 + 4); for (i = 0; i <= 50; i++) { var mx2 = x0 + (x1 - x0) * i / 50; c.lineTo(mx2, FLOD1 - 5 + 5 * Math.sin(mx2 * 0.03) + 3 * Math.sin(mx2 * 0.11)); } c.lineTo(x1, botten); c.lineTo(x0, botten); c.fill();
    var lx0 = vx0 + vb * 0.02, lb = Math.min(380, vb * 0.3); c.fillStyle = bl([9, 8, 9], [124, 74, 56], L * 0.6 + gry * 0.5); c.fillRect(lx0, FLOD1 - 34, lb, 40); c.fillStyle = bl([3, 3, 5], [30, 22, 20], L * 0.5 + gry * 0.4); for (i = 0; i < 6; i++) { var ax = lx0 + lb * (i + 0.5) / 6; c.beginPath(); c.moveTo(ax - 14, FLOD1 + 6); c.lineTo(ax - 14, FLOD1 - 14); c.arc(ax, FLOD1 - 14, 14, Math.PI, 0); c.lineTo(ax + 14, FLOD1 + 6); c.fill(); }
    c.fillStyle = bl([9, 9, 10], [84, 68, 48], L * 0.6 + gry * 0.5); c.fillRect(XC - 60, FLOD1 - 32, 38, 40); c.beginPath(); c.moveTo(XC - 66, FLOD1 - 32); c.lineTo(XC - 41, FLOD1 - 50); c.lineTo(XC - 16, FLOD1 - 32); c.fill();
    // flaggan vid kedjehuset
    c.strokeStyle = bl([14, 14, 16], [120, 110, 96], LG); c.lineWidth = 2.4; c.beginPath(); c.moveTo(XC - 84, FLOD1 + 6); c.lineTo(XC - 84, FLOD1 - 104); c.stroke(); [[[16, 6, 8], [190, 40, 34]], [[16, 16, 18], [236, 232, 220]], [[8, 10, 20], [44, 74, 160]]].forEach(function (f, n) { c.fillStyle = bl(f[0], f[1], LG * 0.9 + 0.06); c.beginPath(); var fy = FLOD1 - 104 + n * 9; c.moveTo(XC - 84, fy); for (var q = 0; q <= 8; q++) c.lineTo(XC - 84 + q * 5.5, fy + Math.sin(t * 3 + q * 0.7) * 1.8 * (q / 8)); for (q = 8; q >= 0; q--) c.lineTo(XC - 84 + q * 5.5, fy + 9 + Math.sin(t * 3 + q * 0.7) * 1.8 * (q / 8)); c.fill(); });
    var kb = 84, kh = U.klam(1 - S.slit / 1.6, 0, 1); c.fillStyle = 'rgba(8,10,14,.78)'; U.rund(c, XC - 41 - kb / 2, FLOD1 + 14, kb, 9, 4); c.fill(); c.fillStyle = kh > 0.5 ? '#c9c2a8' : kh > 0.2 ? '#e0a050' : '#c8402c'; U.rund(c, XC - 41 - kb / 2 + 1.5, FLOD1 + 15.5, Math.max(3, (kb - 3) * kh), 6, 3); c.fill();
    c.font = 'italic ' + Math.max(14, 10.5 / sk) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(232,224,200,.8)'; c.fillText(Txt('kedjan'), XC - 41, FLOD1 + 14 + Math.max(26, 20 / sk));
    S.kanoner.forEach(function (k) { kanon(c, k, LG); });
    // telefonen: ett mål i taget är inringat, det viktigaste just nu
    var mal = null; S.par.forEach(function (p) { if (mal || !(p.fas === 'kommer' || p.fas === 'kedja') || p.x < vx0 - 40) return; var o = p.portar.filter(function (q) { return q.oppen > 0.35; })[0]; mal = { p: p, d: o ? o.d : p.tross[1] > 0 ? 'tross1' : p.tross[0] > 0 ? 'tross0' : p.vila > 0 ? 'hytt' : 'skorsten' }; });
    if (mal && S.slutT < 0) { var mq = delPos(mal.p, mal.d), mr2 = (17 + 3 * Math.sin(t * 7)) / sk; c.strokeStyle = '#ffd76a'; c.lineWidth = 3 / sk; c.beginPath(); c.arc(mq.x, mq.y, mr2, 0, 7); c.stroke(); var mn = { tross0: Txt('repet'), tross1: Txt('repet'), skorsten: Txt('skorstenen'), hytt: Txt('styrhytten'), port0: Txt('luckan'), port1: Txt('luckan') }[mal.d]; c.font = 'bold ' + 17 / sk + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4 / sk; c.strokeStyle = 'rgba(4,6,10,.9)'; var my2 = mq.y - mr2 - 9 / sk; c.strokeText(mn, mq.x, my2); c.fillStyle = '#ffe9a8'; c.fillText(mn, mq.x, my2); }
    // kulor, eld, rök och vatten
    S.skott.forEach(function (s) { var u = s.t / s.T, x = s.x0 + (s.x1 - s.x0) * u, y = s.y0 + (s.y1 - s.y0) * u - Math.sin(u * Math.PI) * (s.egen ? 80 : 40), st = s.egen ? 4.4 - u * 1.6 : 2.6 + u * 2; U.glod(c, x, y, st * 5, '255,190,120', 0.5); c.fillStyle = s.egen ? '#ffe0b0' : '#ffa070'; c.beginPath(); c.arc(x, y, st, 0, 7); c.fill(); });
    S.fx.forEach(function (f) {
      var u = f.t / f.T, j;
      if (f.typ === 'mynning') { U.glod(c, f.x, f.y, (f.stor ? 90 : 150) * (1 - u * 0.4), '255,214,150', 0.95 * (1 - u)); c.fillStyle = 'rgba(255,240,200,' + (1 - u) + ')'; c.beginPath(); c.ellipse(f.x + 14, f.y - 6, 26 * (1 - u * 0.5), 8, -0.36, 0, 7); c.fill(); }
      else if (f.typ === 'krutrok') { for (j = 0; j < 5; j++) { c.fillStyle = 'rgba(190,190,196,' + 0.2 * (1 - u) + ')'; c.beginPath(); c.arc(f.x + j * 12 + u * 50, f.y - j * 7 - u * 34, 12 + u * 26 + j * 2, 0, 7); c.fill(); } }
      else if (f.typ === 'plask') { c.fillStyle = 'rgba(226,236,248,' + 0.8 * (1 - u) + ')'; c.beginPath(); c.ellipse(f.x, f.y - 34 * Math.sin(u * Math.PI), 6 + 8 * u, 14 + 38 * Math.sin(u * Math.PI), 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(226,236,248,' + 0.5 * (1 - u) + ')'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(f.x, f.y, 12 + 36 * u, 3 + 7 * u, 0, 0, 7); c.stroke(); }
      else if (f.typ === 'gnistor') { for (j = 0; j < f.n; j++) { var a2 = j * 2.4 + f.x, rr = 8 + u * (30 + (j % 4) * 10); c.fillStyle = 'rgba(255,' + (210 - j * 8) + ',120,' + (1 - u) + ')'; c.fillRect(f.x + Math.cos(a2) * rr, f.y + Math.sin(a2) * rr * 0.8 + u * u * 18, 2.6, 2.6); } }
      else if (f.typ === 'studs') { c.fillStyle = 'rgba(255,220,170,' + (1 - u) + ')'; c.beginPath(); c.arc(f.x + f.vx * f.t, f.y + f.vy * f.t + 260 * f.t * f.t, 3.2, 0, 7); c.fill(); }
      else if (f.typ === 'anga') { for (j = 0; j < 7; j++) { c.fillStyle = 'rgba(236,240,248,' + 0.34 * (1 - u) + ')'; c.beginPath(); c.arc(f.x + (j - 3) * 8 * u * 2 - u * 34, f.y - u * 70 - j * 6, 8 + u * 24, 0, 7); c.fill(); } }
      else if (f.typ === 'small') { U.glod(c, f.x, f.y, 90 * (0.5 + u), '255,190,110', 0.9 * (1 - u)); }
      else if (f.typ === 'jord') { for (j = 0; j < 11; j++) { c.fillStyle = 'rgba(110,88,60,' + (1 - u) + ')'; c.beginPath(); c.arc(f.x + (j - 5) * 10 * u * 1.6, f.y - Math.sin(u * Math.PI) * (36 + j * 6), 5 * (1 - u * 0.5), 0, 7); c.fill(); } U.glod(c, f.x, f.y - 6, 80 * (1 - u), '255,170,90', 0.7 * (1 - u)); }
    });
    c.textAlign = 'center'; S.text.forEach(function (f) { var a3 = U.klam(Math.min(f.t / 0.15, (2.2 - f.t) / 0.5), 0, 1), fs = Math.max(22, 15 / sk); c.font = 'italic ' + fs + 'px Georgia, serif'; c.globalAlpha = a3; c.strokeStyle = 'rgba(4,6,10,.88)'; c.lineWidth = 4.5; c.strokeText(f.s, U.klam(f.x, vx0 + 150, vx0 + vb - 150), f.y - f.t * 14); c.fillStyle = f.f; c.fillText(f.s, U.klam(f.x, vx0 + 150, vx0 + vb - 150), f.y - f.t * 14); c.globalAlpha = 1; });
    c.restore();
    // gryningsljuset över allt, och en mörk kant runt bilden om natten
    if (gry > 0) { c.fillStyle = 'rgba(255,214,170,' + gry * 0.12 + ')'; c.fillRect(0, 0, B, H); }
    var vg = c.createRadialGradient(B / 2, H * 0.5, Math.min(B, H) * 0.45, B / 2, H * 0.5, Math.max(B, H) * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + 0.5 * (1 - gry) + ')'); c.fillStyle = vg; c.fillRect(0, 0, B, H);
  }
  var def = {
    id: 'passagen', titel: Txt('Passagen vid Humaitá'), liggande: true,
    intro: ['Natten till den 19 februari 1868. Sex brasilianska pansarfartyg går uppför floden, två och två: ett pansarskepp med en monitor surrad bakom sig. Du har befälet över strandbatterierna.', 'Kulorna studsar mot pansaret. Sikta på det som inte är pansar, och håll dem kvar framför kedjan tills det ljusnar.'],
    hjalp: ['Tryck på floden för att skjuta dit. Kulan är på väg en stund, så sikta framför ett skepp som rör sig.', 'Skjut av <b>båda trossarna</b>, så driver monitorn bort. Varje tross tål en träff och går av på den andra.', '<b>Skorstenen</b> tar ångan ur skeppet. <b>Styrhytten</b> får det att tappa kursen. En <b>lucka som lyser</b> ska just skjuta: träffa den först.', 'Nio träffar på de svaga punkterna i tät följd får ett pansarskepp att backa. Skadorna lagas om du låter skeppet vara.', 'Det är natt. Du ser skeppen när kanonerna blixtrar, eller när du skjuter upp en lysraket.' + diagram()],
    init: function (m) { M = m; nytt(m); kamera(m); m.dom(''); },
    storlek: function (m) { kamera(m); },
    borja: function (m) { m.ljud.slinga('flod', 420, 0.5, 'lowpass'); m.ljud.styrka('flod', 0.05, 1.5); },
    steg: steg, rita: rita,
    ner: function (m, p) { skjut(p.x / sk + vx0, p.y / sk + vy0); },
    tangent: function (m, k, ner) { if (ner && (k === ' ' || k === 'r')) raket(); }
  };
  var sc = Mo.scen(def, opt);
  if (Mo.TEST && Mo._test) { Mo._test.S = function () { return S; }; Mo._test.skjut = skjut; Mo._test.raket = raket; Mo._test.DEL = DEL; Mo._test.VY = VY; Mo._test.kam = function () { return { sk: sk, vx0: vx0, vy0: vy0, vb: vb }; }; Mo._test.tyst = function (v) { def.rita = v ? function () {} : rita; }; Mo._test.FART = FART; Mo._test.XC = XC; Mo._test.P = P; Mo._test.SS = SS; }
  return sc;
};
})();
