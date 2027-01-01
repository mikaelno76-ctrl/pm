/* Fälttåget – uppdraget Bron vid Ytororó (ft_bron.js).

   Natten: Bloom och kapten Medina lägger tre krutkaggar under bron. Det spelar roll var de hamnar.
   Morgonen: Caxias kår går över bron med musik. Med stubintråden i handen väljer spelaren ögonblick:
   spränger man när halva kåren är över är den delad. Men på höjden söder om bäcken kommer folket från
   byarna, och de hinner inte före. Låter man bron stå kommer de hem.
   Inget val är fel, och spelet berättar inte vad det andra hade gett. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;
var PLATSER = [{ x: 0.2, namn: Txt('södra landfästet'), v: 0 }, { x: 0.33, namn: Txt('första bocken'), v: 1 }, { x: 0.44, namn: Txt('södra mittbocken'), v: 2 }, { x: 0.56, namn: Txt('norra mittbocken'), v: 2 }, { x: 0.67, namn: Txt('sista bocken'), v: 1 }, { x: 0.8, namn: Txt('norra landfästet'), v: 0 }];
var ANTAL = 48;

function geo(M) { var B = M.B, H = M.H, by = H * (M.portratt ? 0.34 : H < 520 ? 0.3 : 0.42); return { x0: B * 0.2, x1: B * 0.8, by: by, vy: by + Math.min(H * 0.2, 130), s: Math.max(0.7, Math.min(B / 900, H / 560)) }; }
function natt(M) {
  var S = M.s; S.fas = 'natt';
  function knappar() {
    var n = S.kaggar.length;
    M.dom('<div class="sg-ruta"><div class="sg-text"><p>' + U.esc(n < 3 ? Txt('Bloom står i vatten till bröstet med en krutkagge på axeln. Tryck på bron där han ska lägga den. {0} kvar.', 3 - n) : Txt('Tre kaggar ligger på plats, torra och surrade. Återstår stubintråden.')) + '</p>' +
      (n === 0 ? Txt('<p class="sg-rost">– Bron bär på de två mittbockarna, viskar kapten Medina. De yttre står på sten, och landfästena är jord. Där gör krutet ingen nytta.</p>') : '') + '</div>' +
      (n === 3 ? Txt('<div class="sg-val">{0}<button class="mo-b liten" data-b="om">Flytta kaggarna</button></div>', S.stubin ? Txt('<button class="mo-b gron" data-b="tid" data-t="6">Den engelska stubintråden<small>Den brinner jämnt: sex sekunder, varken mer eller mindre.</small></button>') :
        Txt('<button class="mo-b" data-b="tid" data-t="4">Kort stubin<small>Ungefär fyra sekunder.</small></button><button class="mo-b" data-b="tid" data-t="8">Lång stubin<small>Ungefär åtta sekunder. Säkrare för Bloom.</small></button>')) : '') + '</div>');
  }
  S.knappar = knappar; knappar();
}
function morgon(M, tid) {
  var S = M.s, r = M.rnd, i; S.fas = 'morgon'; S.t0 = M.t; S.nominell = tid; S.brinn = S.stubin ? tid : tid + (r() - 0.5) * 3; S.tand = null; S.small = null; S.star = false;
  S.kolonn = []; for (i = 0; i < ANTAL; i++) S.kolonn.push({ p: -0.16 - Math.floor(i / 3) * 0.07 - (i % 3) * 0.007, rad: i % 3, lever: true, fall: 0 });
  S.fart = 0.045 * (S.krig.elit && S.krig.elit.skadad ? 1.12 : 1) / Mo.marg(S.krig, 'bloom');
  M.ljud.slinga('back', 700, 0.6); M.ljud.styrka('back', 0.04, 1);
  M.dom(Txt('<div class="sg-ruta"><div class="sg-text"><p>Gryning. Trummor söderifrån, och sedan kommer de: Caxias kår i täta led, med fanorna först.</p><p class="sg-rost">– Där bakom, på höjden, säger Medina lågt. Det är folket från byarna. De hinner inte före brasilianarna.</p></div><div class="sg-val"><button class="mo-b gron" data-b="tand">Tänd stubinen<small>Det smäller efter {0} sekunder.</small></button><button class="mo-b" data-b="star">Riv stubinen. Bron får stå</button></div></div>', S.stubin ? Txt('sex') : Txt('ungefär {0}', tid === 4 ? Txt('fyra') : Txt('åtta'))));
}
// Vilken del av bron som rasar: mittbockarna bär, de yttre står på sten och landfästena är jord
function ras(S) { var a = S.kaggar.indexOf(2) >= 0, b = S.kaggar.indexOf(3) >= 0; return a && b ? [0.33, 0.67] : a ? [0.33, 0.56] : b ? [0.44, 0.67] : null; }
function pf(f) { return (f - 0.2) / 0.6; }
function over(S) { return S.kolonn.filter(function (k) { return k.p > 1; }).length; }
function pa(S) { return S.kolonn.filter(function (k) { return k.p >= 0 && k.p <= 1; }).length; }
function avgor(M) {
  var S = M.s, mitt = S.kaggar.filter(function (i) { return PLATSER[i].v === 2; }).length, f = over(S) / ANTAL, grad, rader;
  if (S.star) return { grad: 'seger', rubrik: Txt('Bron står'), rader: [Txt('Du river loss stubinen och stoppar den innanför rocken. Kåren går över, fana efter fana, och slaget om Ytororó får avgöras med bajonett.'), Txt('I skymningen, när trummorna har tystnat, kommer de från höjden ner till bron: kvinnor, gamla och barn med det de kunde bära. Bloom lyfter över den sista kärran själv.')], data: { star: true } };
  if (mitt === 0) return { grad: 'nederlag', rubrik: Txt('Bron står kvar'), rader: [Txt('Smällen slår upp en pelare av vatten och jord. När röken lägger sig står bron kvar, sotig men hel, och brasilianarna på den har redan börjat skjuta.'), Txt('Krutet låg på fel ställe: de yttre bockarna står på sten, och landfästena är jord. Bloom och Medina tar sig därifrån längs bäcken.')], data: {} };
  S.halv = mitt < 2;
  if (f >= 0.35 && f <= 0.65 && !S.halv) { grad = 'lysande'; rader = [Txt('Mittspannet lyfter och faller. På norra stranden står halva kåren utan väg tillbaka, och på den södra står den andra halvan och ser på.'), Txt('Caballeros ryttare väntar inte på order.')]; }
  else if (f >= 0.2 && f <= 0.8) { grad = 'seger'; rader = [S.halv ? Txt('En av mittbockarna ger vika, och spannet hänger i vattnet. Ingen kommer över den bron i dag.') : Txt('Mittspannet lyfter och faller.'), f < 0.5 ? Txt('Förtruppen står ensam på norra stranden, med bäcken i ryggen. Den håller inte länge.') : Txt('Större delen av kåren hann över, men den står utan artilleri och utan tross.')]; }
  else { grad = 'taktisk'; rader = [f < 0.2 ? Txt('Bron går i luften för tidigt. Nästan hela kåren står kvar på södra stranden, oskadd, och börjar leta efter ett vad.') : Txt('Bron går i luften för sent. Nästan hela kåren hann över.'), Txt('Det köper er en halv dag. Bloom kom för nära smällen, och det ringer i hans huvud i en vecka.')]; }
  return { grad: grad, rubrik: Txt('Bron vid Ytororó'), rader: rader, data: { skadad: 'bloom', delad: Math.round(f * 100) } };
}

// ═════════ Bilden ═════════
// Härifrån målas allt. Kaggarnas platser, kolonnens gång, stubinens tid och utgången står ovanför och läses bara av.
var TAU = Math.PI * 2, MORK = '#0a0806';
function fyll(c, f) { c.fillStyle = f; c.fill(); }
function drag(c, f, b) { c.strokeStyle = f; c.lineWidth = b; c.stroke(); }
function forrad(M, namn, giltig) { var F = M._brf || (M._brf = {}); if (!F[namn] || F[namn].k !== giltig) F[namn] = { k: giltig, b: {} }; return F[namn].b; }
function matt(M) { return M.B + 'x' + M.H + '@' + M.dpr; }
function nyDuk(M, mala) { var cv = U.duk(M.B * M.dpr, M.H * M.dpr), x = cv.getContext('2d'); x.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round'; mala(x); return cv; }
function duk(M, namn, mala) { var b = forrad(M, 'duk', matt(M)); if (!b[namn]) b[namn] = nyDuk(M, mala); return b[namn]; }
// bron målas om bara när den ändras (hel, eller med ett spann borta)
function brobild(M, namn, mala) { var b = forrad(M, 'bro', matt(M)); if (b.namn !== namn) { b.namn = namn; b.cv = nyDuk(M, mala); } return b.cv; }
var stampel = {};
function tuss(farg) {
  if (stampel[farg]) return stampel[farg];
  var d = U.duk(96, 96), x = d.getContext('2d'), g = x.createRadialGradient(48, 48, 2, 48, 48, 48);
  g.addColorStop(0, 'rgba(' + farg + ',0.9)'); g.addColorStop(0.4, 'rgba(' + farg + ',0.45)'); g.addColorStop(0.75, 'rgba(' + farg + ',0.12)'); g.addColorStop(1, 'rgba(' + farg + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (stampel[farg] = d);
}
function moln(c, x, y, rx, ry, a, farg) { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(tuss(farg), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }

// ── landskapet: höjden i söder med vägen, bäcken och stränderna ──
function palm(c, x, y, k, farg) {
  c.strokeStyle = farg; c.lineWidth = 2.6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 * k, y - 18 * k, x + 1 * k, y - 34 * k); c.stroke();
  c.lineWidth = 1.5 * k; for (var i = 0; i < 7; i++) { var a = -2.9 + i * 0.46; c.beginPath(); c.moveTo(x + 1 * k, y - 34 * k); c.quadraticCurveTo(x + 1 * k + Math.cos(a) * 11 * k, y - 34 * k + Math.sin(a) * 11 * k - 4 * k, x + 1 * k + Math.cos(a) * 18 * k, y - 34 * k + Math.sin(a) * 9 * k + 5 * k); c.stroke(); }
}
function snar(c, x, y, k, a, b, r) { for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(x + (r() - 0.5) * 22 * k, y - r() * 8 * k, (5 + r() * 5) * k, 0, TAU); fyll(c, r() < 0.5 ? a : b); } }
function malaLand(c, M, g, morgon) {
  var B = M.B, H = M.H, s = g.s, i, r = U.rng(5), rr = U.rng(23);
  var hg = c.createLinearGradient(0, 0, 0, g.vy);
  if (morgon) { hg.addColorStop(0, '#526885'); hg.addColorStop(0.45, '#b9a0a0'); hg.addColorStop(0.75, '#e6b48c'); hg.addColorStop(1, '#f6dca6'); } else { hg.addColorStop(0, '#050914'); hg.addColorStop(0.6, '#0f1a33'); hg.addColorStop(1, '#1c2a48'); }
  c.fillStyle = hg; c.fillRect(0, 0, B, H);
  if (!morgon) {
    c.fillStyle = 'rgba(255,255,255,0.7)'; for (i = 0; i < 60; i++) c.fillRect(r() * B, r() * g.by * 0.9, 1.3, 1.3);
    for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(200,214,255,' + (0.2 + rr() * 0.4) + ')'; c.beginPath(); c.arc(rr() * B, rr() * g.by * 0.8, 0.6 + rr() * 0.6, 0, TAU); c.fill(); }
    U.glod(c, B * 0.82, g.by * 0.3, 110 * s, '200,214,255', 0.3); U.glod(c, B * 0.82, g.by * 0.3, 60 * s, '220,230,255', 0.5); c.fillStyle = '#e8ecf8'; c.beginPath(); c.arc(B * 0.82, g.by * 0.3, 13 * s, 0, 6.3); c.fill(); c.fillStyle = 'rgba(170,184,214,0.5)'; c.beginPath(); c.arc(B * 0.82 - 4 * s, g.by * 0.3 - 2 * s, 3 * s, 0, TAU); c.arc(B * 0.82 + 4 * s, g.by * 0.3 + 4 * s, 2.2 * s, 0, TAU); c.fill();
    for (i = 0; i < 5; i++) moln(c, B * (0.1 + i * 0.2), g.by * (0.2 + (i % 3) * 0.16), (110 + i * 20) * s, (9 + (i % 2) * 5) * s, 0.4, '60,76,120');
  } else {
    U.glod(c, B * 0.9, g.by + 6 * s, 260 * s, '255,226,160', 0.6); c.fillStyle = '#fff0c4'; c.beginPath(); c.arc(B * 0.9, g.by + 2 * s, 20 * s, 0, TAU); c.fill();
    for (i = 0; i < 7; i++) { var mx = B * (0.04 + i * 0.15), my = g.by * (0.26 + (i % 3) * 0.17); moln(c, mx, my, (100 + i * 14) * s, (8 + (i % 2) * 4) * s, 0.5, '90,96,130'); moln(c, mx + 14 * s, my + 6 * s, (90 + i * 12) * s, (5 + (i % 2) * 3) * s, 0.8, '255,190,150'); }
  }
  // blåa höjder långt bort, och trädlinjen bakom bäcken
  c.fillStyle = morgon ? '#8f93a8' : '#0e162a'; c.beginPath(); c.moveTo(0, g.by + 2); for (i = 0; i <= 60; i++) c.lineTo(B * i / 60, g.by - (16 + 12 * Math.sin(i * 0.31 + 1) + 6 * Math.sin(i * 0.9)) * s); c.lineTo(B, g.by + 2); c.closePath(); c.fill();
  c.fillStyle = morgon ? '#66755a' : '#0a1210'; c.beginPath(); c.moveTo(0, g.by + 2); for (i = 0; i <= 110; i++) c.lineTo(B * i / 110, g.by - (5 + 4 * Math.abs(Math.sin(i * 0.8)) + rr() * 4) * s); c.lineTo(B, g.by + 2); c.closePath(); c.fill();
  [0.3, 0.37, 0.52, 0.63, 0.71].forEach(function (p, n) { palm(c, B * p, g.by + 1, (0.6 + (n % 3) * 0.14) * s, morgon ? '#4a5a44' : '#081010'); });
  // bäcken
  var vg = c.createLinearGradient(0, g.vy - 20, 0, H); if (morgon) { vg.addColorStop(0, '#9fb0aa'); vg.addColorStop(0.25, '#6f8d96'); vg.addColorStop(1, '#2a444c'); } else { vg.addColorStop(0, '#16223a'); vg.addColorStop(0.3, '#0e1626'); vg.addColorStop(1, '#04070c'); }
  c.fillStyle = vg; c.fillRect(0, g.vy - 6, B, H - g.vy + 6);
  // det som speglar sig: himlen närmast horisonten, och månen eller solen
  if (morgon) { for (i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,226,170,' + (0.32 - i * 0.02) + ')'; c.beginPath(); c.ellipse(B * 0.9 + (rr() - 0.5) * 30 * s, g.vy + (6 + i * 7) * s, (40 - i * 2 + rr() * 16) * s, 1.3 * s, 0, 0, TAU); c.fill(); } }
  else { for (i = 0; i < 14; i++) { c.fillStyle = 'rgba(210,222,255,' + (0.26 - i * 0.015) + ')'; c.beginPath(); c.ellipse(B * 0.82 + (rr() - 0.5) * 20 * s, g.vy + (8 + i * 8) * s, (16 - i * 0.6 + rr() * 10) * s, 1.1 * s, 0, 0, TAU); c.fill(); } }
  // höjden i söder, med vägen ner mot bron
  var ho = morgon ? ['#7c8a5e', '#56643f'] : ['#101a14', '#070d0a'], hl = c.createLinearGradient(0, g.by - 96 * s, 0, g.by + 10); hl.addColorStop(0, ho[0]); hl.addColorStop(1, ho[1]);
  c.beginPath(); c.moveTo(0, g.by - 70 * s); c.quadraticCurveTo(B * 0.1, g.by - 96 * s, B * 0.22, g.by); c.lineTo(0, g.by); c.closePath(); fyll(c, hl);
  c.save(); c.clip(); for (i = 0; i < 30; i++) moln(c, rr() * B * 0.22, g.by - rr() * 90 * s, (14 + rr() * 26) * s, (6 + rr() * 10) * s, 0.3, morgon ? (rr() < 0.5 ? '150,166,110' : '60,76,48') : (rr() < 0.5 ? '26,40,30' : '2,6,4'));
  // vägen: samma båge som folket från byarna följer
  c.strokeStyle = morgon ? 'rgba(214,190,140,0.75)' : 'rgba(60,66,60,0.5)'; c.lineWidth = Math.max(2, 5 * s); c.beginPath(); for (i = 0; i <= 20; i++) { var fp = i / 20 * 0.5; c.lineTo(B * (0.005 + fp * 0.2), g.by - 78 * s + fp * fp * 300 * s + 1 * s); } c.stroke();
  c.restore();
  for (i = 0; i < 5; i++) snar(c, B * (0.01 + i * 0.035) + rr() * 10 * s, g.by - (64 - i * 13) * s + rr() * 6 * s, (0.6 + rr() * 0.5) * s, morgon ? '#4f6238' : '#0a120c', morgon ? '#62763f' : '#0e1810', rr);
  palm(c, B * 0.035, g.by - 78 * s, 0.95 * s, morgon ? '#3a4a30' : '#050a08'); palm(c, B * 0.15, g.by - 46 * s, 0.7 * s, morgon ? '#3a4a30' : '#050a08');
  hl = c.createLinearGradient(0, g.by - 50 * s, 0, g.by + 10); hl.addColorStop(0, morgon ? '#8a9866' : '#121c16'); hl.addColorStop(1, morgon ? '#5c6a44' : '#080e0b');
  c.beginPath(); c.moveTo(B, g.by - 40 * s); c.quadraticCurveTo(B * 0.9, g.by - 50 * s, B * 0.78, g.by); c.lineTo(B, g.by); c.closePath(); fyll(c, hl);
  c.save(); c.clip(); for (i = 0; i < 20; i++) moln(c, B * 0.78 + rr() * B * 0.22, g.by - rr() * 46 * s, (14 + rr() * 26) * s, (6 + rr() * 10) * s, 0.3, morgon ? (rr() < 0.5 ? '170,180,120' : '60,76,48') : (rr() < 0.5 ? '26,40,30' : '2,6,4')); c.restore();
  palm(c, B * 0.955, g.by - 36 * s, 0.9 * s, morgon ? '#3a4a30' : '#050a08');
  // stränderna: jordbranter ner mot vattnet, med sten där bron tar mark
  function strand(xa, xb, xc, sida) {
    c.beginPath(); c.moveTo(xa, g.by); c.lineTo(xb, g.by); c.lineTo(xc, g.vy + 10); c.lineTo(xa, g.vy + 10); c.closePath(); var sg = c.createLinearGradient(0, g.by, 0, g.vy + 10); sg.addColorStop(0, morgon ? '#6a7650' : '#0c140f'); sg.addColorStop(0.3, morgon ? '#6a5a3c' : '#0c110d'); sg.addColorStop(1, morgon ? '#3e3826' : '#060a08'); fyll(c, sg);
    c.save(); c.clip(); c.strokeStyle = morgon ? 'rgba(40,30,18,0.35)' : 'rgba(0,0,0,0.4)'; c.lineWidth = Math.max(0.6, s); for (var q = 0; q < 26; q++) { var xx = Math.min(xa, xb) + rr() * Math.abs(xb - xa) * 1.1, yy = g.by + 6 * s + rr() * (g.vy - g.by); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + sida * (3 + rr() * 8) * s, yy + (5 + rr() * 10) * s); c.stroke(); } c.restore();
    c.strokeStyle = morgon ? '#8f9a6a' : '#1a2a1c'; c.lineWidth = Math.max(1, 2 * s); c.beginPath(); c.moveTo(xa, g.by); c.lineTo(xb, g.by); c.stroke();
  }
  strand(0, g.x0 + 6, g.x0 - 26 * s, -1); strand(B, g.x1 - 6, g.x1 + 26 * s, 1);
  [[g.x0, -1], [g.x1, 1]].forEach(function (q) { for (var k2 = 0; k2 < 4; k2++) { var bx = q[0] + q[1] * (2 - k2 * 5) * s - (q[1] < 0 ? 14 * s : 0), yy = g.by + (2 + k2 * 9) * s; c.fillStyle = morgon ? (k2 % 2 ? '#8a8474' : '#9a9484') : (k2 % 2 ? '#141a18' : '#1a211e'); c.fillRect(bx, yy, 14 * s, 8 * s); c.strokeStyle = morgon ? 'rgba(30,26,20,0.7)' : 'rgba(0,0,0,0.7)'; c.lineWidth = Math.max(0.7, s); c.strokeRect(bx, yy, 14 * s, 8 * s); } });
  // vass och stenar i vattenbrynet
  c.lineCap = 'round'; for (i = 0; i < 40; i++) { var vx = rr() < 0.5 ? rr() * (g.x0 - 30 * s) : g.x1 + 30 * s + rr() * (B - g.x1 - 30 * s), vh = (8 + rr() * 12) * s; c.strokeStyle = morgon ? (rr() < 0.5 ? '#4a5e30' : '#667a3c') : '#0a140d'; c.lineWidth = Math.max(0.7, s); c.beginPath(); c.moveTo(vx, g.vy + 10); c.quadraticCurveTo(vx + (rr() - 0.5) * 5 * s, g.vy + 10 - vh * 0.6, vx + (rr() - 0.5) * 9 * s, g.vy + 10 - vh); c.stroke(); }
  [[0.26, 16, 7], [0.48, 34, 9], [0.72, 22, 6], [0.6, 50, 8], [0.36, 56, 5]].forEach(function (q) { var sx = B * q[0], sy = g.vy + q[1] * s; c.beginPath(); c.ellipse(sx, sy, q[2] * s, q[2] * 0.45 * s, 0, Math.PI, TAU); c.closePath(); fyll(c, morgon ? '#5a5a52' : '#0c1014'); c.strokeStyle = morgon ? 'rgba(255,255,255,0.4)' : 'rgba(170,190,240,0.2)'; c.lineWidth = Math.max(0.6, 0.8 * s); c.beginPath(); c.ellipse(sx, sy + 1 * s, q[2] * 1.3 * s, 1.4 * s, 0, 0, TAU); c.stroke(); });
  // snåret på norra stranden där stubinen börjar
  if (morgon) { var bx = g.x1 + 40 * s, by2 = g.vy - 2; snar(c, bx + 14 * s, by2 - 2 * s, 1.5 * s, '#2f4026', '#3f5230', rr); snar(c, bx + 18 * s, by2 - 10 * s, 1.2 * s, '#3a4c2c', '#4c6236', rr); }
  // morgondimman över vattnet
  if (morgon) for (i = 0; i < 9; i++) moln(c, B * (0.02 + i * 0.12), g.vy + (4 + (i % 3) * 8) * s, (120 + (i % 3) * 40) * s, (12 + (i % 2) * 6) * s, 0.4, '236,226,206');
}
// bron: bockar av timmer och ett däck med räcke. rs = spannet som är borta (eller null), kaggar = var kaggarna låg
function malaBro(c, M, g, morgon, rs, kaggar) {
  var B = M.B, s = g.s, L = g.x1 - g.x0, borta = !!rs, tr = morgon ? '#4a3620' : '#1c1610', lj = morgon ? '#8a6a40' : '#3a3a48', a0 = rs ? rs[0] : 0, a1 = rs ? rs[1] : 0;
  function bjalke(xa, ya, xb, yb, b) { c.lineCap = 'butt'; c.strokeStyle = MORK; c.lineWidth = b + Math.max(1, 1.4 * s); c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke(); c.strokeStyle = tr; c.lineWidth = b; c.stroke(); c.strokeStyle = lj; c.lineWidth = Math.max(0.6, b * 0.22); c.globalAlpha = 0.6; c.beginPath(); c.moveTo(xa - b * 0.25, ya); c.lineTo(xb - b * 0.25, yb); c.stroke(); c.globalAlpha = 1; }
  // speglingen i vattnet
  c.fillStyle = morgon ? 'rgba(30,34,30,0.16)' : 'rgba(0,0,0,0.3)'; PLATSER.forEach(function (pl, i) { if (!pl.v) return; if (borta && pl.v === 2 && kaggar.indexOf(i) >= 0) return; var x = B * pl.x; c.fillRect(x - 15 * s, g.vy + 8, 4 * s, 30 * s); c.fillRect(x + 11 * s, g.vy + 8, 4 * s, 30 * s); });
  PLATSER.forEach(function (pl, i) {
    if (!pl.v) return; var x = B * pl.x; if (borta && pl.v === 2 && kaggar.indexOf(i) >= 0) return;
    var ym = g.by + (g.vy - g.by) * 0.55;
    bjalke(x - 12 * s, g.by + (g.vy - g.by) * 0.2, x + 13 * s, g.vy + 2, 2.4 * s); bjalke(x + 12 * s, g.by + (g.vy - g.by) * 0.2, x - 13 * s, g.vy + 2, 2.4 * s);
    bjalke(x - 8 * s, g.by, x - 14 * s, g.vy + 8, 5 * s); bjalke(x + 8 * s, g.by, x + 14 * s, g.vy + 8, 5 * s); bjalke(x - 13 * s, ym, x + 13 * s, ym, 4 * s);
    if (pl.v === 1) { c.fillStyle = morgon ? '#8a8474' : '#161c1a'; c.fillRect(x - 20 * s, g.vy + 2, 40 * s, 8 * s); c.strokeStyle = MORK; c.lineWidth = Math.max(0.7, s); c.strokeRect(x - 20 * s, g.vy + 2, 40 * s, 8 * s); }
  });
  function dack(xa, xb) {
    c.fillStyle = MORK; c.fillRect(xa - 1, g.by - 4 * s, xb - xa + 2, 9 * s); var dg = c.createLinearGradient(0, g.by - 3 * s, 0, g.by + 4 * s); dg.addColorStop(0, lj); dg.addColorStop(0.3, tr); dg.addColorStop(1, morgon ? '#2e2012' : '#0e0b08'); c.fillStyle = dg; c.fillRect(xa, g.by - 3 * s, xb - xa, 7 * s);
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = Math.max(0.6, 0.8 * s); for (var x = xa; x <= xb; x += 7 * s) { c.beginPath(); c.moveTo(x, g.by - 3 * s); c.lineTo(x, g.by - 0.6 * s); c.stroke(); }
    c.lineCap = 'butt'; c.strokeStyle = MORK; c.lineWidth = 3.2 * s; c.beginPath(); c.moveTo(xa, g.by - 14 * s); c.lineTo(xb, g.by - 14 * s); c.stroke(); c.strokeStyle = tr; c.lineWidth = 2 * s; c.stroke();
    for (x = xa; x <= xb + 1; x += 22 * s) { c.strokeStyle = MORK; c.lineWidth = 3.2 * s; c.beginPath(); c.moveTo(x, g.by - 15.4 * s); c.lineTo(x, g.by - 2 * s); c.stroke(); c.strokeStyle = tr; c.lineWidth = 2 * s; c.stroke(); }
    c.strokeStyle = lj; c.lineWidth = Math.max(0.6, 0.7 * s); c.globalAlpha = 0.7; c.beginPath(); c.moveTo(xa, g.by - 14.8 * s); c.lineTo(xb, g.by - 14.8 * s); c.stroke(); c.globalAlpha = 1;
  }
  if (!borta) dack(g.x0, g.x1); else { dack(g.x0, g.x0 + L * (a0 - 0.2) / 0.6); dack(g.x0 + L * (a1 - 0.2) / 0.6, g.x1);
    // splittrade ändar där spannet bröts
    [g.x0 + L * (a0 - 0.2) / 0.6, g.x0 + L * (a1 - 0.2) / 0.6].forEach(function (x, n) { c.strokeStyle = tr; c.lineWidth = Math.max(1, 1.6 * s); for (var q = 0; q < 4; q++) { c.beginPath(); c.moveTo(x, g.by - 2 * s + q * 1.6 * s); c.lineTo(x + (n ? -1 : 1) * (5 + q * 2.4) * s, g.by + (q * 3 - 2) * s); c.stroke(); } }); }
}
function kagge(c, x, y, s) {
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(x, y + 9 * s, 10 * s, 2.4 * s, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(x - 7 * s, y - 9 * s); c.quadraticCurveTo(x - 10.4 * s, y, x - 7 * s, y + 8 * s); c.lineTo(x + 7 * s, y + 8 * s); c.quadraticCurveTo(x + 10.4 * s, y, x + 7 * s, y - 9 * s); c.closePath(); var kg = c.createLinearGradient(x - 9 * s, 0, x + 9 * s, 0); kg.addColorStop(0, '#4a3418'); kg.addColorStop(0.45, '#8a6430'); kg.addColorStop(1, '#3e2a14'); fyll(c, kg); drag(c, MORK, Math.max(0.8, 1.1 * s));
  c.strokeStyle = 'rgba(20,12,6,0.5)'; c.lineWidth = Math.max(0.5, 0.6 * s); c.beginPath(); c.moveTo(x - 3 * s, y - 9 * s); c.lineTo(x - 3.6 * s, y + 8 * s); c.moveTo(x + 2.6 * s, y - 9 * s); c.lineTo(x + 3.2 * s, y + 8 * s); c.stroke();
  c.strokeStyle = '#2a2a2a'; c.lineWidth = Math.max(1, 1.8 * s); c.beginPath(); c.moveTo(x - 8.4 * s, y - 4.6 * s); c.lineTo(x + 8.4 * s, y - 4.6 * s); c.moveTo(x - 8.4 * s, y + 3.6 * s); c.lineTo(x + 8.4 * s, y + 3.6 * s); c.stroke();
  c.strokeStyle = '#b8a880'; c.lineWidth = Math.max(0.6, 0.8 * s); c.beginPath(); c.moveTo(x - 9 * s, y - 9 * s); c.lineTo(x + 9 * s, y + 8 * s); c.moveTo(x + 9 * s, y - 9 * s); c.lineTo(x - 9 * s, y + 8 * s); c.stroke();
}
// ── kåren: små soldater som marscherar, målade i fyra steg och sedan stämplade ──
function malaSoldat(x, steg, fana) {
  var b = Math.sin(steg / 4 * TAU) * 2.2;
  x.strokeStyle = MORK; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-0.6, -6); x.lineTo(-0.8 + b, -0.6); x.moveTo(0.6, -6); x.lineTo(0.8 - b, -0.6); x.stroke(); x.strokeStyle = '#e8e2d2'; x.lineWidth = 1.5; x.stroke();
  x.fillStyle = '#16120e'; x.beginPath(); x.ellipse(-0.6 + b, -0.3, 1.5, 0.8, 0, 0, TAU); x.ellipse(1 - b, -0.3, 1.5, 0.8, 0, 0, TAU); x.fill();
  if (!fana) { x.strokeStyle = MORK; x.lineWidth = 1.4; x.beginPath(); x.moveTo(2, -6); x.lineTo(4, -20); x.stroke(); x.strokeStyle = '#8a8e94'; x.lineWidth = 0.7; x.stroke(); }
  x.beginPath(); x.moveTo(-2.4, -12.4); x.lineTo(2.4, -12.4); x.lineTo(2.8, -5); x.lineTo(-2.8, -5); x.closePath(); fyll(x, '#27447f'); drag(x, MORK, 0.7);
  x.strokeStyle = '#efe9d8'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-2.2, -12); x.lineTo(2.6, -6); x.stroke();
  x.beginPath(); x.arc(0.3, -14, 1.9, 0, TAU); fyll(x, '#c49a6c'); drag(x, MORK, 0.6);
  x.fillStyle = '#1a1a22'; x.fillRect(-1.9, -17.6, 4.2, 2.8); x.fillRect(1.6, -15.4, 1.8, 0.8); x.fillStyle = '#c9a44e'; x.fillRect(-0.2, -17.2, 0.9, 1.2);
}
function soldatbild(M, s, steg, fana) {
  var b = forrad(M, 'soldat', matt(M)), id = steg + (fana ? 'f' : '');
  if (!b[id]) { var k = s * M.dpr, d = U.duk(14 * k, 26 * k), x = d.getContext('2d'); x.scale(k, k); x.translate(6, 23); x.lineJoin = 'round'; malaSoldat(x, steg, fana); b[id] = d; }
  return b[id];
}
// folket från byarna: små gestalter med bylten, och en kärra
function bybo(c, x, y, k, nr, t) {
  var gu = Math.sin(t * 4 + nr * 1.7) * 0.5 * k, klader = ['#e9e2cf', '#b9a27a', '#d6c6a0', '#8f6a4a'][nr % 4], liten = nr % 3 === 2 ? 0.7 : 1;
  c.fillStyle = 'rgba(20,24,14,0.35)'; c.beginPath(); c.ellipse(x - 2 * k, y + 0.4 * k, 3.4 * k, 0.9 * k, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(x - 1.5 * k * liten, y - 6.4 * k * liten + gu); c.lineTo(x + 1.5 * k * liten, y - 6.4 * k * liten + gu); c.lineTo(x + 2.3 * k * liten, y); c.lineTo(x - 2.3 * k * liten, y); c.closePath(); fyll(c, klader); drag(c, 'rgba(24,18,10,0.8)', Math.max(0.5, 0.4 * k));
  c.beginPath(); c.arc(x, y - 7.8 * k * liten + gu, 1.5 * k * liten, 0, TAU); fyll(c, '#a8774e'); drag(c, 'rgba(24,18,10,0.8)', Math.max(0.5, 0.4 * k));
  if (nr % 3 === 0) { c.beginPath(); c.ellipse(x, y - 10.4 * k + gu, 2.4 * k, 1.5 * k, 0, 0, TAU); fyll(c, '#c9b98e'); drag(c, 'rgba(24,18,10,0.8)', Math.max(0.5, 0.4 * k)); }
}
function rita(M, c) {
  var S = M.s, B = M.B, H = M.H, g = geo(M), s = g.s, morgon_ = S.fas === 'morgon', lugn = Mo.lugnt(), t = morgon_ ? M.t - S.t0 : 0, i, k, L = g.x1 - g.x0;
  c.drawImage(duk(M, morgon_ ? 'morgon' : 'natt', function (x) { malaLand(x, M, g, morgon_); }), 0, 0, B, H);
  // folket som kommer nerför vägen på höjden
  if (morgon_ && S.flyktingar > 0) for (i = 8; i >= 0; i--) { var fp = S.flyktingar - i * 0.05; if (fp < 0) continue; var fx = B * (0.005 + fp * 0.2), fy = g.by - 78 * s + fp * fp * 300 * s, fk = (0.7 + fp * 0.9) * s;
    if (i === 4) { c.strokeStyle = '#2a2014'; c.lineWidth = Math.max(0.6, 0.6 * fk); c.beginPath(); c.arc(fx - 6 * fk, fy - 1.6 * fk, 1.8 * fk, 0, TAU); c.stroke(); c.beginPath(); c.rect(fx - 9.6 * fk, fy - 5.4 * fk, 7.4 * fk, 3 * fk); fyll(c, '#6a5030'); drag(c, 'rgba(24,18,10,0.8)', Math.max(0.5, 0.4 * fk)); c.beginPath(); c.ellipse(fx - 6 * fk, fy - 6.4 * fk, 3 * fk, 1.4 * fk, 0, Math.PI, TAU); fyll(c, '#d6c6a0'); }
    bybo(c, fx, fy, fk, i, lugn ? 0 : M.t); }
  // vattnet rör sig
  c.strokeStyle = morgon_ ? 'rgba(255,255,255,0.25)' : 'rgba(180,200,255,0.12)'; c.lineWidth = 1; for (i = 0; i < 14; i++) { var wy = g.vy + 8 + i * 9 * s, wx = ((i * 97 + M.t * 26 * (1 + i % 3)) % (B + 80)) - 40; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 26 * s, wy); c.stroke(); }
  // bron: bockar och däck (mittspannet är borta efter smällen)
  var rs = S.small && !S.small.haller ? ras(S) : null, borta = !!rs, tr = morgon_ ? '#4a3620' : '#1c1610', fallT = borta ? M.t - S.small.t : 0, a0 = rs ? rs[0] : 0, a1 = rs ? rs[1] : 0;
  c.drawImage(brobild(M, (morgon_ ? 'm' : 'n') + (rs ? rs.join('-') : 'hel'), function (x) { malaBro(x, M, g, morgon_, rs, S.kaggar); }), 0, 0, B, H);
  if (borta) { c.save(); c.translate(g.x0 + L * ((a0 + a1) / 2 - 0.2) / 0.6, g.by + Math.min(g.vy - g.by, fallT * fallT * 240)); c.rotate(Math.min(0.5, fallT * 0.4)); c.fillStyle = MORK; c.fillRect(-L * (a1 - a0) / 1.2 - 1, -4 * s, L * (a1 - a0) / 0.6 + 2, 9 * s); c.fillStyle = tr; c.fillRect(-L * (a1 - a0) / 1.2, -3 * s, L * (a1 - a0) / 0.6, 7 * s); c.strokeStyle = tr; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(-L * (a1 - a0) / 1.2, -14 * s); c.lineTo(L * (a1 - a0) / 1.2, -14 * s); c.stroke(); c.restore();
    // vattnet slår upp där spannet går i
    if (fallT > 0.5 && fallT < 2.2) { var pl = (fallT - 0.5) / 1.7, mxx = g.x0 + L * ((a0 + a1) / 2 - 0.2) / 0.6; for (i = 0; i < 7; i++) moln(c, mxx + (i - 3) * 16 * s, g.vy - Math.sin(pl * Math.PI) * (16 + (i % 3) * 12) * s, (10 + pl * 10) * s, (12 + pl * 16) * s, 0.7 * (1 - pl), '232,240,244'); } }
  // kaggarna, och platserna man kan välja på natten
  PLATSER.forEach(function (pl, i) {
    var x = B * pl.x, y = g.by + (g.vy - g.by) * 0.55, lagd = S.kaggar.indexOf(i) >= 0;
    if (S.fas === 'natt' && !lagd && S.kaggar.length < 3) { c.strokeStyle = 'rgba(240,212,138,' + (0.5 + 0.3 * Math.sin(M.t * 3 + i)) + ')'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(x, y, 17 * s, 0, 6.3); c.stroke(); c.setLineDash([]); }
    if (lagd && !(borta)) kagge(c, x, y - 1 * s, s);
  });
  // Bloom i vattnet på natten, med nästa kagge på axeln
  if (S.fas === 'natt') { var bx = B * (S.kaggar.length ? PLATSER[S.kaggar[S.kaggar.length - 1]].x : 0.5) + 24 * s, byy = g.vy + 4, gu = lugn ? 0 : Math.sin(M.t * 1.6) * 0.8 * s;
    c.strokeStyle = 'rgba(180,200,255,0.3)'; c.lineWidth = Math.max(0.7, s); for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(bx, byy + 1 * s, (13 + i * 7 + (lugn ? 0 : (M.t * 6) % 7)) * s, (2 + i * 1) * s, 0, 0, TAU); c.stroke(); }
    c.beginPath(); c.moveTo(bx - 10 * s, byy); c.quadraticCurveTo(bx - 11 * s, byy - 17 * s + gu, bx - 5 * s, byy - 20 * s + gu); c.lineTo(bx + 5 * s, byy - 20 * s + gu); c.quadraticCurveTo(bx + 11 * s, byy - 17 * s + gu, bx + 10 * s, byy); c.closePath(); fyll(c, '#1d2334'); drag(c, MORK, Math.max(0.8, 1.1 * s));
    c.beginPath(); c.arc(bx - 1 * s, byy - 26 * s + gu, 6.5 * s, 0, 6.3); fyll(c, '#5a3d2a'); drag(c, MORK, Math.max(0.8, 1.1 * s)); c.strokeStyle = 'rgba(210,222,255,0.5)'; c.lineWidth = Math.max(0.7, s); c.beginPath(); c.arc(bx - 1 * s, byy - 26 * s + gu, 6 * s, -1.2, 0.3); c.stroke();
    if (S.kaggar.length < 3) { c.save(); c.translate(bx + 9 * s, byy - 27 * s + gu); c.rotate(0.3); c.scale(0.8, 0.8); kagge(c, 0, 0, s); c.restore(); c.strokeStyle = MORK; c.lineWidth = 4.4 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 6 * s, byy - 17 * s + gu); c.lineTo(bx + 13 * s, byy - 21 * s + gu); c.stroke(); c.strokeStyle = '#1d2334'; c.lineWidth = 3 * s; c.stroke(); } }
  // kolonnen
  if (morgon_) {
    var tf = Math.sqrt((g.vy - g.by + 6) / 260);
    for (i = 0; i < ANTAL; i++) {
      k = S.kolonn[i]; var x = g.x0 + L * k.p, y = g.by - 4 * s - k.rad * 0.6;
      if (k.p < 0) y = g.by - 4 * s + 0; if (x < -20 || x > B + 20) continue;
      if (k.fall) { y += Math.min(g.vy - g.by + 6, k.fall * k.fall * 260); if (y > g.vy) { var pp = (k.fall - tf) / 0.8; if (pp >= 0 && pp < 1) { c.strokeStyle = 'rgba(240,246,250,' + 0.6 * (1 - pp) + ')'; c.lineWidth = Math.max(0.7, s); c.beginPath(); c.ellipse(x, g.vy + 3 * s, (4 + pp * 12) * s, (1.2 + pp * 2.4) * s, 0, 0, TAU); c.stroke(); } continue; } }
      var fana = i === 0 || i === 24, steg = lugn ? (i % 4) : Math.floor((k.p * 60 + i * 0.5) % 4 + 4) % 4;
      if (fana) { var va = lugn ? 0.6 : M.t * 4 + i; c.strokeStyle = MORK; c.lineWidth = Math.max(1.2, 1.8 * s); c.beginPath(); c.moveTo(x, y - 12 * s); c.lineTo(x, y - 36 * s); c.stroke(); c.strokeStyle = '#8a6a3a'; c.lineWidth = Math.max(0.7, s); c.stroke();
        c.beginPath(); c.moveTo(x, y - 35 * s); for (var q = 1; q <= 5; q++) c.lineTo(x - q * 2.6 * s, y - 35 * s + Math.sin(va + q) * 0.7 * s * q / 2); for (q = 5; q >= 0; q--) c.lineTo(x - q * 2.6 * s, y - 26 * s + Math.sin(va + q) * 0.7 * s * q / 2); c.closePath(); fyll(c, '#2f8a4a'); drag(c, MORK, Math.max(0.6, 0.7 * s));
        c.fillStyle = '#f0d040'; c.beginPath(); c.moveTo(x - 6.5 * s, y - 33.4 * s); c.lineTo(x - 11 * s, y - 30.5 * s); c.lineTo(x - 6.5 * s, y - 27.6 * s); c.lineTo(x - 2 * s, y - 30.5 * s); c.closePath(); c.fill(); }
      c.drawImage(soldatbild(M, s, steg, fana), x - 6 * s, y - 23 * s, 14 * s, 26 * s);
    }
    // stubinen: gnistan springer från snåret på norra stranden ut under bron
    var sx = g.x1 + 40 * s, sy = g.vy - 2;
    if (!S.star && !borta) { c.strokeStyle = '#2a2018'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx, sy - 6 * s); c.quadraticCurveTo(g.x1 - 30 * s, g.vy + 10 * s, B * 0.56, g.by + (g.vy - g.by) * 0.6); c.stroke(); }
    if (S.tand != null && !S.small) { var f = (M.t - S.tand) / S.brinn, gx = U.lerp(sx, B * 0.56, f), gy = U.lerp(sy - 6 * s, g.by + (g.vy - g.by) * 0.6, f) + Math.sin(f * 3.14) * 12 * s; U.glod(c, gx, gy, 16 * s, '255,200,90', 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy, 2.2 * s, 0, 6.3); c.fill();
      c.strokeStyle = 'rgba(255,220,140,0.9)'; c.lineWidth = Math.max(0.7, s); for (i = 0; i < 6; i++) { var an = M.t * 20 + i * 1.05; c.beginPath(); c.moveTo(gx + Math.cos(an) * 3 * s, gy + Math.sin(an) * 3 * s); c.lineTo(gx + Math.cos(an) * (6 + (i % 3) * 2) * s, gy + Math.sin(an) * (6 + (i % 3) * 2) * s); c.stroke(); }
      moln(c, gx + 6 * s, gy - 8 * s, 9 * s, 9 * s, 0.4, '90,84,78'); }
    if (S.small) { var e = M.t - S.small.t, cx = B * 0.5; if (e < 0.9) { U.glod(c, cx, g.by + 10 * s, (60 + e * 420) * s, '255,220,150', 0.9 * (1 - e / 0.9)); c.fillStyle = 'rgba(255,240,210,' + 0.5 * (1 - e / 0.9) + ')'; c.fillRect(0, 0, B, H); }
      // bräder och flisor som flyger, och röken som stiger
      if (e < 2.4) { c.strokeStyle = tr; c.lineCap = 'butt'; for (i = 0; i < 16; i++) { var va2 = -Math.PI * (0.12 + (i * 0.61 % 1) * 0.76), fart = (90 + (i * 37 % 80)) * s, px2 = cx + Math.cos(va2) * fart * e, py2 = g.by + Math.sin(va2) * fart * e + 150 * s * e * e, ro = i + e * (3 + i % 4); if (py2 > g.vy + 4) continue; c.lineWidth = (1.6 + (i % 3)) * s; c.beginPath(); c.moveTo(px2 - Math.cos(ro) * 7 * s, py2 - Math.sin(ro) * 7 * s); c.lineTo(px2 + Math.cos(ro) * 7 * s, py2 + Math.sin(ro) * 7 * s); c.stroke(); } }
      for (i = 0; i < 7; i++) moln(c, cx + (i - 3) * 22 * s, g.by - e * (30 + i * 9) * s, (30 + e * 22 + i * 4) * s, (26 + e * 20 + i * 4) * s, U.klam(0.85 - e * 0.16, 0, 0.85), i % 2 ? '60,56,50' : '96,84,70'); }
    // räkneverket: hur många som har hunnit över
    M.status(S.star ? Txt('Bron står.') : S.small ? '' : Txt('Över bäcken: {0} % av kåren{1}', Math.round(100 * over(S) / ANTAL), pa(S) ? Txt(', och bron är full') : ''));
  } else M.status(Txt('{0} av 3 kaggar på plats', S.kaggar.length));
}

var DEF = {
  id: 'bron', titel: Txt('Bron vid Ytororó'), liggande: true,
  intro: ['December 1868. Caxias har gått runt er genom Chaco och kommer söderifrån. Det finns en enda bro över bäcken Ytororó.', 'I natt lägger Sargento Bloom och kapten Medina krut under den. I morgon bitti står du med stubintråden i handen.'],
  hjalp: ['Natten: tryck på bron där kaggarna ska ligga. Tre kaggar.', 'Morgonen: tänd stubinen när du vill, eller riv den. Stubinen behöver några sekunder på sig.', 'Det finns inget rätt svar på morgonen. Det finns bara det du väljer.'],
  init: function (M) {
    M.s = { kaggar: [], krig: M.krig || {}, stubin: Mo.harSak(M.krig, 'stubin'), flyktingar: 0 };
    if (!M.under._bron) { M.under._bron = true; M.under.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-b]'), S = M.s; if (!b || M.paus) return; var a = b.getAttribute('data-b'); M.ljud.start(); M.ljud.klick();
      if (a === 'om') { S.kaggar = []; S.knappar(); } else if (a === 'tid') morgon(M, +b.getAttribute('data-t'));
      else if (a === 'tand' && S.tand == null && !S.star) { S.tand = M.t; b.disabled = true; b.textContent = Txt('Stubinen brinner …'); var o = M.under.querySelector('[data-b=star]'); if (o) o.disabled = true; M.ljud.brus(S.brinn, 5200, 2, 0.05); }
      else if (a === 'star' && S.tand == null) { S.star = true; S.starT = M.t; M.dom(''); }
    }); }
    M.dom('');
  },
  borja: function (M) { natt(M); },
  ner: function (M, p) {
    var S = M.s, g = geo(M); if (S.fas !== 'natt' || S.kaggar.length >= 3) return;
    var b = -1, bd = 1e9; if (p.y < g.by - 70) return;      // telefonen: ett tryck var som helst på bron tar närmaste lediga plats
    PLATSER.forEach(function (pl, i) { var d = Math.abs(p.x - M.B * pl.x); if (d < bd && S.kaggar.indexOf(i) < 0) { bd = d; b = i; } });
    if (b < 0) return; S.kaggar.push(b); M.ljud.plask(0.5); M.toast(Txt('En kagge vid {0}.', PLATSER[b].namn), 1.8); S.knappar();
  },
  steg: function (M, dt) {
    var S = M.s; if (S.fas !== 'morgon') return;
    var t = M.t - S.t0;
    if (!S.small) S.kolonn.forEach(function (k) { if (k.lever) k.p += S.fart * dt; });
    else S.kolonn.forEach(function (k) { if (k.fall) k.fall += dt; else if (k.p > 1) k.p += S.fart * 0.4 * dt; });
    S.flyktingar = U.klam((t - 6) / 40, 0, 0.45);
    if (Math.floor(t * 2) !== Math.floor((t - dt) * 2) && !S.small && !S.star) M.ljud.ton(92, 70, 0.12, 'triangle', 0.09);       // trummorna
    if (S.tand != null && !S.small && M.t - S.tand >= S.brinn) {          // smällen
      var res = avgor(M); S.small = { t: M.t, res: res, haller: res.grad === 'nederlag', halv: S.halv };
      M.ljud.kanon(1.4); M.ljud.kanon(1.1, 0.12); M.ljud.plask(1);
      var rs = ras(S); if (rs) S.kolonn.forEach(function (k) { if (k.p >= pf(rs[0]) && k.p <= pf(rs[1])) { k.lever = false; k.fall = 0.001; } });
      M.dom('');
    }
    if (S.small && M.t - S.small.t > 3.2) M.klar(S.small.res);
    if (S.star && M.t - S.starT > 2.2 && !M.slut) { if (S.kolonn[ANTAL - 1].p > 1.05 || M.t - S.starT > 5) M.klar(avgor(M)); }
    if (!S.small && !S.star && S.tand == null && S.kolonn[ANTAL - 1].p > 1.02) { S.star = true; S.starT = M.t - 2; M.dom(''); }       // hela kåren är över: bron fick stå
  },
  rita: function (M, c) { rita(M, c); }
};
Mo.spel.bron = function (opt) { return Mo.scen(DEF, opt); };
})();
