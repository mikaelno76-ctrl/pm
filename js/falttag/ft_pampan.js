/* Fälttåget – uppdraget Ner till pampan (ft_pampan.js). Ritt och sedan strid, ingen förhandling.

   Ritten: elitstyrkan rider med Felipe Varelas montoneros över pampan för att hinna före regeringens
   kolonn. Hästarna kan inte jagas hur som helst. De har en begränsad ork och behöver vatten, och det
   är hett i saltöknen. Den som kommer först väljer mark, så att vinden bär dammet mot fienden.
   Striden: lansar mot gevär. Ett gevär tar tid att ladda om. Locka fram salvan, och rid i skydd av
   dammet medan de laddar. Trötta hästar hinner inte fram på en omladdning. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;

var ETAPPER = [
  { typ: 'rid', namn: 'Öppen pampa', leguas: 4, hetta: 1, text: 'Gryning. Fyra leguas öppen gräsmark, svalt och daggvått. Hästarna är utvilade.' },
  { typ: 'vatten', namn: 'Bäcken Bermejo', tid: 1, text: 'En grund bäck med klart vatten. Att vattna sextio hästar ordentligt tar en timme.' },
  { typ: 'rid', namn: 'Saltöknen', leguas: 5, hetta: 1.7, text: 'Fem leguas vit saltöken utan en droppe vatten. Solen står högt, och marken bländar.' },
  { typ: 'vatten', namn: 'Brunnen vid estancian', tid: 1.5, text: 'En övergiven estancia med en djup brunn och en enda hink. Det tar en och en halv timme att få upp vatten åt alla.' },
  { typ: 'rid', namn: 'Sista sträckan', leguas: 3, hetta: 1.2, text: 'Tre leguas kvar till Pozo de Vargas. Långt i söder syns en dammpelare: det är kolonnen.' }
];
var GANG = { skritt: { namn: 'Skritt', fart: 1.1, ork: 6, torst: 10, liten: 'Långsamt. Hästarna hämtar sig.' }, trav: { namn: 'Trav', fart: 2, ork: -8, torst: 20, liten: 'En häst kan trava länge, om den får dricka.' }, galopp: { namn: 'Galopp', fart: 3.4, ork: -22, torst: 32, liten: 'Fort, men det kostar. Inte i hettan utan vatten.' } };
// plan = lista med val, ett per etapp: 'skritt' | 'trav' | 'galopp' för ritt, true | false för vatten
function ritt(plan) {
  var R = { tid: 0, ork: 85, vatten: 80, ryttare: 60, logg: [] };
  ETAPPER.forEach(function (e, i) { rid(R, e, plan[i]); });
  return R;
}
function rid(R, e, val) {
  if (e.typ === 'vatten') { if (val) { R.tid += e.tid; R.vatten = 100; R.ork = Math.min(100, R.ork + 8); } return; }
  var g = GANG[val], n = e.leguas;
  for (var k = 0; k < n; k++) {                       // en legua i taget, så att törsten hinner göra sitt
    R.tid += 1 / g.fart; R.vatten = Math.max(0, R.vatten - g.torst * e.hetta / 4 * 1.0);
    var d = g.ork / 4 * (g.ork < 0 ? e.hetta : 1); if (R.vatten < 30 && d < 0) d *= 1.8; if (R.vatten < 30 && d > 0) d = 0;
    R.ork = U.klam(R.ork + d, 0, 100);
    if (R.ork <= 0) { R.ryttare -= 12; R.ork = 18; R.logg.push('Tolv hästar störtade i ' + e.namn.toLowerCase() + '.'); }
  }
}
function lage(R) { return R.tid <= 8 ? 'forst' : R.tid <= 9.5 ? 'jamnt' : 'sent'; }

// ═════════ Ritten ═════════
function rittPanel(M) {
  var S = M.s, e = ETAPPER[S.etapp], R = S.R, h;
  if (!e) { framme(M); return; }
  h = '<div class="sg-ruta"><div class="sg-rad">Etapp ' + (S.etapp + 1) + ' av ' + ETAPPER.length + ' · ' + U.esc(e.namn) + '</div><div class="sg-text">' + (S.sist ? '<p class="sg-gammal">' + U.esc(S.sist) + '</p>' : '') + '<p>' + U.esc(e.text) + '</p></div><div class="sg-val">';
  if (e.typ === 'vatten') h += '<button class="mo-b" data-p="ja">Vattna hästarna<small>Kostar ' + String(e.tid).replace('.', ',') + ' timmar. Hästarna dricker sig otörstiga.</small></button><button class="mo-b" data-p="nej">Rid förbi<small>Ingen tid förlorad.</small></button>';
  else ['skritt', 'trav', 'galopp'].forEach(function (k) { var g = GANG[k]; h += '<button class="mo-b" data-p="' + k + '">' + g.namn + '<small>' + g.liten + ' ' + String(Math.round(10 * e.leguas / g.fart) / 10).replace('.', ',') + ' timmar.</small></button>'; });
  M.dom(h + '</div></div>');
}
function framme(M) {
  var S = M.s, R = S.R, l = lage(R); S.fas = 'framme'; S.lage = l;
  var t = l === 'forst' ? Txt('Ni är först på plats. Varela ställer upp sina lansiärer med vinden i ryggen, så att dammet driver mot fienden.') : l === 'jamnt' ? Txt('Kolonnen kommer fram samtidigt som ni. Ingen hinner välja mark, och vinden kommer från sidan.') : Txt('Kolonnen är redan uppställd när ni kommer fram, i två led som skjuter i tur och ordning, med vinden i ryggen. Dammet blåser i era ögon, inte i deras.');
  void t; void R; M.dom(Txt('<div class="sg-ruta"><div class="sg-vem">Varela</div><div class="sg-text"><p class="sg-rost">– Ett gevär är ett spjut som måste laddas om, säger Varela. Locka fram deras salva. Och rid sedan, i dammet, innan laddstockarna är nere.</p></div><div class="sg-val"><button class="mo-b gron" data-p="strid">Ställ upp</button></div></div>'));
}

// ═════════ Striden ═════════
function stridStart(M) {
  var S = M.s, R = S.R; S.fas = 'strid'; S.t0 = M.t;
  S.B = { ryttare: R.ryttare, start: R.ryttare, pos: 0, anfall: false, laddat: true, ladd: 0, laddtid: (S.lage === 'sent' ? 3.4 : 7.5) * (S.marg || 1), kors: (4 + (100 - R.ork) * 0.04) / (S.marg || 1), vind: S.lage === 'forst' ? 1 : S.lage === 'jamnt' ? 0.65 : 0.25, lock: 0, tid: 0, salvor: 0, slut: null, blixt: 0 };
  stridPanel(M);
}
function damm(M) { var S = M.s, b = S.B; return U.klam((0.5 + 0.5 * Math.sin(b.tid * 0.55 + 1)) * b.vind + (b.anfall ? 0.12 : 0), 0, 1); }
function stridPanel(M) {
  var b = M.s.B;
  M.dom(Txt('<div class="sg-ruta"><div class="sg-rad" id="pm-rad"></div><div class="mo-kn" style="margin:0"><button class="mo-b" data-p="locka" style="flex:1"{0}>Locka fram salvan</button><button class="mo-b gron" data-p="anfall" style="flex:1"{1}>Anfall!</button></div></div>', b.anfall ? ' disabled' : '', b.anfall ? ' disabled' : ''));
}
function salva(M, vid) {
  var S = M.s, b = S.B, d = damm(M), n;
  b.laddat = false; b.ladd = 0; b.salvor++; b.blixt = 0.35; M.ljud.kanon(0.7); M.ljud.brus(0.4, 2400, 0.8, 0.3);
  if (vid === 'lock') n = d > 0.5 ? 0 : 2;
  else n = Math.round(b.start * (0.12 + 0.5 * b.pos) * (1 - 0.8 * d));          // ju närmare och ju klarare sikt, desto värre
  b.ryttare = Math.max(0, b.ryttare - n); b.fall = n;
  M.toast(n ? Txt('Salvan tar {0}{1}', n, vid === 'lock' ? Txt(' av dem som visade sig.') : Txt(' ryttare.')) : Txt('Salvan går i dammet. Ingen faller.'), 2.2);
}
function stridSlut(M) {
  var S = M.s, b = S.B, kvar = b.ryttare / 60, bruten = b.slut === 'fram', grad, rader;
  if (bruten && kvar >= 0.8) { grad = 'lysande'; rader = [Txt('Lansarna är framme innan laddstockarna är nere. Linjen brister på mitten, och fyrahundra man kastar gevären och springer.'), Txt('Nästan ingen av de era föll. I Buenos Aires får Mitre dra regementen från fronten.')]; }
  else if (bruten && kvar >= 0.6) { grad = 'seger'; rader = [Txt('Lansarna når fram genom dammet, och linjen brister. Det kostade, men pampan är Varelas i kväll.'), Txt('I Buenos Aires talar tidningarna om fred.')]; }
  else if (bruten && kvar >= 0.42) { grad = 'taktisk'; rader = [Txt('Ni når fram, men för få, och det blir en lång och ful strid man mot man innan kolonnen drar sig tillbaka i ordning.'), Txt('Varela håller fältet. Han har inte folk kvar att göra något med det.')]; }
  else { grad = 'nederlag'; rader = [b.slut === 'tid' ? Txt('Kolonnens kanoner hinner fram medan ni väntar. Mot kartescher hjälper inget damm.') : bruten ? Txt('Ni når fram, men ni är för få. Linjen sluter sig om lansarna.') : Txt('Anfallet bryts i gevärselden, långt från linjen.'), Txt('Montoneros sprids över slätten. Som det gick i historien, vid Pozo de Vargas.')]; }
  M.klar({ grad: grad, rubrik: Txt('Pozo de Vargas'), rader: rader.concat([Txt('{0} av 60 ryttare sitter kvar i sadeln.', b.ryttare)]), data: { skadad: 'takeda', saker: grad === 'lysande' || grad === 'seger' ? ['yerba'] : [] } });
}

// ═════════ Bilden ═════════
// Härifrån målas allt. Reglerna står ovanför och läses bara av: inget här ändrar ritt, strid eller tider.
var TAU = Math.PI * 2, KONTUR = '#1c140b';
function lugn() { return Mo.lugnt(); }
function fyll(c, f) { c.fillStyle = f; c.fill(); }
function drag(c, f, b) { c.strokeStyle = f; c.lineWidth = b; c.stroke(); }
function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
function bland(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(U.lerp(x[0], y[0], t)) + ',' + Math.round(U.lerp(x[1], y[1], t)) + ',' + Math.round(U.lerp(x[2], y[2], t)) + ')'; }
// det som står stilla målas en gång per storlek
function duk(M, namn, mala) {
  var D = M._pd || (M._pd = {}), k = M.B + 'x' + M.H + '@' + M.dpr;
  if (!D[namn] || D[namn].k !== k) { var cv = U.duk(M.B * M.dpr, M.H * M.dpr), x = cv.getContext('2d'); x.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); mala(x); D[namn] = { k: k, cv: cv }; }
  return D[namn].cv;
}
// mjuka moln av damm och krutrök, målade en gång och sedan stämplade
var stampel = {};
function tuss(farg) {
  if (stampel[farg]) return stampel[farg];
  var d = U.duk(96, 96), x = d.getContext('2d'), g = x.createRadialGradient(48, 50, 2, 48, 48, 48);
  g.addColorStop(0, 'rgba(' + farg + ',0.95)'); g.addColorStop(0.4, 'rgba(' + farg + ',0.5)'); g.addColorStop(0.75, 'rgba(' + farg + ',0.14)'); g.addColorStop(1, 'rgba(' + farg + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (stampel[farg] = d);
}
function dammoln(c, M, x, y, rx, ry, a, farg) {
  if (a <= 0.004) return; farg = farg || '230,212,166';
  var b = forrad(M, 'damm', M.B + 'x' + M.H + '@' + M.dpr), w = Math.max(2, Math.round(rx * 2 * M.dpr)), h = Math.max(2, Math.round(ry * 2 * M.dpr)), id = farg + ':' + w + 'x' + h;
  if (!b[id]) { var d = U.duk(w, h); d.getContext('2d').drawImage(tuss(farg), 0, 0, w, h); b[id] = d; }
  c.globalAlpha = Math.min(1, a); c.drawImage(b[id], x - rx, y - ry, w / M.dpr, h / M.dpr); c.globalAlpha = 1;
}
function moln(c, x, y, rx, ry, a, farg) { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(tuss(farg || '230,212,166'), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }

// ── hästen ──
// Vinklarna räknas från lodrätt, framåt positivt. p är var i steget benet är, gang 0 står, 1 skritt, 2 trav, 3 galopp.
function benVinkel(p, gang, fram, nr) {
  if (!gang) return fram ? [0.04 - nr * 0.07, -0.02] : [-0.4 + nr * 0.08, 0.1];
  var w = TAU * p, amp = gang === 1 ? 0.3 : gang === 2 ? 0.47 : 0.8, lyft = Math.max(0, -Math.sin(w)), boj = gang === 1 ? 0.8 : gang === 2 ? 1.2 : 1.55;
  var a1 = (fram ? 0.05 : -0.34) + amp * Math.cos(w);
  return [a1, a1 + (fram ? 0 : 0.5) - boj * lyft];
}
function ben(c, ax, ay, v, fram, farg, sock) {
  var u = fram ? 8.6 : 9.2, l = fram ? 8.3 : 8.5, kx = ax + u * Math.sin(v[0]), ky = ay + u * Math.cos(v[0]), hx = kx + l * Math.sin(v[1]), hy = ky + l * Math.cos(v[1]);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = KONTUR; c.lineWidth = fram ? 4.3 : 5.1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.stroke();
  c.lineWidth = 3.1; c.beginPath(); c.moveTo(kx, ky); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = farg; c.lineWidth = fram ? 3.1 : 3.9; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.stroke();
  c.lineWidth = 1.9; c.beginPath(); c.moveTo(kx, ky); c.lineTo(hx, hy); c.stroke();
  if (sock) { c.strokeStyle = '#e9e2d0'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(kx + (hx - kx) * 0.62, ky + (hy - ky) * 0.62); c.lineTo(hx, hy); c.stroke(); }
  c.fillStyle = '#120d08'; c.beginPath(); c.ellipse(hx + 0.5, hy + 0.3, 1.8, 1.25, 0, 0, TAU); c.fill();
}
var PALS = [['#7a4520', '#4a2a14', '#1d130b'], ['#8f5226', '#5a3318', '#2a1a0e'], ['#4a2e1a', '#2c1b10', '#120c07'], ['#b48f58', '#7d6038', '#2a1e12'], ['#8d8a82', '#5d5a54', '#3a3832'], ['#5e3a1e', '#3a2412', '#17100a'], ['#2f241b', '#1c150f', '#0d0906']];
var PONCHO = [['#8f2f26', '#e0c27a'], ['#a8742a', '#5a2a1c'], ['#5a4530', '#c9a35a'], ['#7a2a22', '#1e1610'], ['#47607a', '#d8cfb4'], ['#6b5a2a', '#8f2f26']];
function gung(g, p) { return [g === 2 ? -Math.abs(Math.sin(TAU * p)) * 0.9 : g === 3 ? -Math.max(0, Math.sin(TAU * p + 0.5)) * 2.4 : 0, g === 3 ? Math.sin(TAU * p + 0.4) * 0.07 : 0]; }
function lutning(g) { return g === 3 ? 0.36 : g === 2 ? 0.14 : 0.04; }
// o: { nr, gang, fas, t, ryttare (false = utan) }
function hast(c, o) {
  var g = o.gang, p = o.fas, nr = o.nr, pal = PALS[nr % PALS.length], t = o.t, i;
  var fb = g === 3 ? [0.52, 0.64, 0, 0.13] : g === 2 ? [0, 0.5, 0.5, 0] : [0.25, 0.75, 0, 0.5];
  var gu = gung(g, p);
  c.save(); c.translate(0, gu[0]); c.rotate(gu[1]);
  // benen på bortre sidan
  ben(c, 12, -16.5, benVinkel(p + fb[1], g, true, 1), true, pal[1]);
  ben(c, -11, -17.5, benVinkel(p + fb[3], g, false, 1), false, pal[1]);
  // svansen
  var sv = g ? Math.sin(TAU * p) * 1.4 : Math.sin(t * 1.3 + nr * 2.1) * 1.5, ex = g === 3 ? -31 : g === 2 ? -27 + sv : -21.5 + sv, ey = g === 3 ? -25 + sv : g === 2 ? -15 : -8.5;
  c.beginPath(); c.moveTo(-16.5, -29); c.quadraticCurveTo(g === 3 ? -24 : -24.5, g === 3 ? -31 : -27, ex, ey); c.quadraticCurveTo(g === 3 ? -23 : -20, g === 3 ? -24 : -20, -17.6, -24.5); c.closePath(); fyll(c, pal[2]); drag(c, KONTUR, 0.7);
  // bålen
  var gr = c.createLinearGradient(0, -31, 0, -12); gr.addColorStop(0, pal[0]); gr.addColorStop(0.55, pal[0]); gr.addColorStop(1, pal[1]);
  c.beginPath(); c.moveTo(14.6, -22); c.bezierCurveTo(13.2, -27, 10, -30.6, 6, -30); c.bezierCurveTo(1, -28.2, -6, -28.6, -11, -30.6); c.bezierCurveTo(-16, -31.2, -19.2, -27, -18.6, -22);
  c.bezierCurveTo(-18, -17, -14, -14.4, -9, -14); c.bezierCurveTo(-3, -12.4, 5, -12.4, 10, -15); c.bezierCurveTo(13.6, -16.6, 15.6, -19, 14.6, -22); c.closePath(); fyll(c, gr); drag(c, KONTUR, 0.9);
  c.strokeStyle = 'rgba(255,238,206,0.3)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, -27.6); c.quadraticCurveTo(-14, -29.6, -10, -29.4); c.moveTo(-6, -27.4); c.quadraticCurveTo(0, -26.9, 5, -28.6); c.stroke();
  c.strokeStyle = 'rgba(20,12,6,0.25)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-10, -27.5); c.quadraticCurveTo(-12.5, -21, -9.5, -15.5); c.moveTo(9, -27.5); c.quadraticCurveTo(7, -21, 10.5, -16.5); c.stroke();
  // halsen och huvudet
  var h = (g === 3 ? 0.5 : g === 2 ? 0.8 : 0.98) + (g ? Math.sin(TAU * p * (g === 3 ? 1 : 2)) * 0.05 : Math.sin(t * 0.7 + nr * 1.7) * 0.05) + (o.hals || 0), L = 12.5;
  var dx = Math.cos(h), dy = -Math.sin(h), px = -Math.sin(h), py = -Math.cos(h), nx = 10.5, ny = -26, kx = nx + L * dx, ky = ny + L * dy;
  c.beginPath(); c.moveTo(4.2, -29.8); c.quadraticCurveTo(nx + L * 0.5 * dx + 4.4 * px, ny + L * 0.5 * dy + 4.4 * py, kx + 2.3 * px, ky + 2.3 * py);
  c.lineTo(kx - 2.7 * px, ky - 2.7 * py); c.quadraticCurveTo(nx + L * 0.42 * dx - 4.8 * px, ny + L * 0.42 * dy - 4.8 * py, 14.4, -21); c.lineTo(8.5, -21.5); c.closePath(); fyll(c, pal[0]); drag(c, KONTUR, 0.9);
  // manen
  c.strokeStyle = pal[2]; c.lineWidth = 2.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(5.4, -30.2); c.quadraticCurveTo(nx + L * 0.5 * dx + 4.6 * px, ny + L * 0.5 * dy + 4.6 * py, kx + 2.5 * px, ky + 2.5 * py); c.stroke();
  c.save(); c.translate(kx, ky); c.rotate(-(h - 1.24));
  c.beginPath(); c.moveTo(-1.8, -2.3); c.lineTo(5.6, -2.3); c.quadraticCurveTo(9.6, -1.9, 10.6, -0.4); c.quadraticCurveTo(11.2, 1.6, 9.6, 2.3); c.lineTo(5.4, 2.5); c.quadraticCurveTo(3.2, 4.8, 0.2, 4.4); c.lineTo(-2.2, 2.6); c.closePath(); fyll(c, pal[0]); drag(c, KONTUR, 0.8);
  c.beginPath(); c.moveTo(-1.2, -2.2); c.lineTo(-1.9, -5.6); c.lineTo(0.9, -2.4); c.closePath(); fyll(c, pal[1]); drag(c, KONTUR, 0.6);
  c.fillStyle = '#0c0805'; c.beginPath(); c.arc(2.4, -0.5, 0.75, 0, TAU); c.fill(); c.beginPath(); c.arc(9.6, 0.5, 0.5, 0, TAU); c.fill();
  if (nr % 3 === 0) { c.strokeStyle = 'rgba(244,238,224,0.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(1.4, -1.5); c.lineTo(8.6, -1.1); c.stroke(); }
  c.strokeStyle = pal[2]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-0.6, -2.4); c.lineTo(2.6, -2.9); c.stroke();
  if (o.ryttare !== false) { c.strokeStyle = '#1a120a'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(7.4, -2.2); c.lineTo(7.6, 2.5); c.moveTo(7.5, 1.6); c.lineTo(1.2, 1.8); c.moveTo(1.2, 1.8); c.lineTo(0.6, -2.3); c.stroke(); }
  c.restore();
  // benen på hitsidan
  ben(c, 10.5, -16.5, benVinkel(p + fb[0], g, true, 0), true, pal[0], nr % 4 === 1);
  ben(c, -12.8, -17.5, benVinkel(p + fb[2], g, false, 0), false, pal[0], nr % 4 === 1 || nr % 5 === 3);
  if (o.ryttare !== false) ryttare(c, o, kx, ky);
  c.restore();
}
function ryttare(c, o, tygx, tygy) {
  var nr = o.nr, po = PONCHO[nr % PONCHO.length], lut = lutning(o.gang), hx = -1.5, hy = -30.5, sx = hx + 9.2 * Math.sin(lut), sy = hy - 9.2 * Math.cos(lut), t = o.t;
  // sadeltäcket
  c.beginPath(); c.moveTo(-8, -30.3); c.quadraticCurveTo(-1, -31.8, 6, -29.7); c.lineTo(5.4, -22.2); c.quadraticCurveTo(-1, -21.2, -7.6, -22.8); c.closePath(); fyll(c, nr % 2 ? '#3a2a1c' : '#5a2a20'); drag(c, KONTUR, 0.7);
  c.strokeStyle = 'rgba(236,214,160,0.75)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-7.4, -24.4); c.quadraticCurveTo(-1, -22.9, 5.3, -23.9); c.stroke();
  // tygeln till handen
  var handx = hx + 5.2 + lut * 5, handy = hy - 4.4 + lut * 2;
  c.strokeStyle = '#1a120a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(tygx + 5, tygy + 4); c.lineTo(handx - 0.5, handy + 1.5); c.stroke();
  // benet och stöveln
  var fx = 2.6 - lut * 3, fy = -17;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = 4.1; c.beginPath(); c.moveTo(hx, hy + 1); c.lineTo(4.4, -24.4); c.lineTo(fx, fy); c.stroke();
  c.strokeStyle = nr % 3 ? '#d9cfb6' : '#5a4a36'; c.lineWidth = 2.9; c.beginPath(); c.moveTo(hx, hy + 1); c.lineTo(4.4, -24.4); c.stroke();
  c.strokeStyle = '#2c1d10'; c.lineWidth = 2.7; c.beginPath(); c.moveTo(4.4, -24.4); c.lineTo(fx, fy); c.stroke();
  c.fillStyle = '#1c130b'; c.beginPath(); c.ellipse(fx + 1.2, fy + 0.7, 2.4, 1.2, -0.15, 0, TAU); c.fill();
  // ponchon
  c.beginPath(); c.moveTo(sx - 3.5, sy + 0.5); c.lineTo(sx + 3.3, sy + 0.3); c.lineTo(hx + 6.6 + lut * 3, hy + 0.2); c.lineTo(hx + 4.8, hy + 2.8); c.lineTo(hx - 5, hy + 2.3); c.lineTo(hx - 6 - lut * 2, hy - 0.6); c.closePath(); fyll(c, po[0]); drag(c, KONTUR, 0.8);
  c.strokeStyle = po[1]; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 5.2, hy - 1.5); c.lineTo(hx + 5.8 + lut * 2, hy - 1.2); c.stroke();
  c.lineWidth = 0.6; c.beginPath(); c.moveTo(hx - 4.8, hy - 3.2); c.lineTo(hx + 5.2 + lut * 2, hy - 2.9); c.stroke();
  // armen
  c.lineCap = 'round'; c.strokeStyle = KONTUR; c.lineWidth = 2.9; c.beginPath(); c.moveTo(sx + 1.6, sy + 2); c.lineTo(handx, handy); c.stroke();
  c.strokeStyle = po[0]; c.lineWidth = 1.8; c.beginPath(); c.moveTo(sx + 1.6, sy + 2); c.lineTo(handx, handy); c.stroke();
  c.fillStyle = '#b9895c'; c.beginPath(); c.arc(handx, handy, 1.1, 0, TAU); c.fill();
  // huvudet: hatt eller pannband
  var kx = sx + 3.4 * Math.sin(lut) + 0.5, ky = sy - 3.2 * Math.cos(lut);
  c.beginPath(); c.arc(kx, ky, 2.5, 0, TAU); fyll(c, nr % 4 === 1 ? '#a8774c' : '#bd8f62'); drag(c, KONTUR, 0.7);
  c.fillStyle = '#1b120a'; c.beginPath(); c.arc(kx - 0.2, ky + 0.2, 2.5, 0.5, 2.9); c.fill();                       // håret och skägget
  if (nr % 3 === 2) { c.strokeStyle = '#b33a2e'; c.lineWidth = 1; c.beginPath(); c.moveTo(kx - 2.4, ky - 0.9); c.lineTo(kx + 2.4, ky - 1.1); c.stroke(); c.fillStyle = '#1b120a'; c.beginPath(); c.arc(kx, ky - 0.8, 2.5, Math.PI, TAU); c.fill(); c.strokeStyle = '#b33a2e'; c.beginPath(); c.moveTo(kx - 2.5, ky - 0.9); c.lineTo(kx + 2.5, ky - 1.1); c.stroke(); }
  else { c.beginPath(); c.ellipse(kx + 0.3, ky - 1.7, 4.7, 1.15, -0.05, 0, TAU); fyll(c, nr % 2 ? '#2a1d12' : '#16100a'); drag(c, KONTUR, 0.5); c.beginPath(); c.moveTo(kx - 2.2, ky - 1.9); c.quadraticCurveTo(kx, ky - 5.6, kx + 2.4, ky - 2); c.closePath(); fyll(c, nr % 2 ? '#2a1d12' : '#16100a'); drag(c, KONTUR, 0.5); }
}
// Lansen hålls i handen på hitsidan och målas därför ovanpå, för varje bild. o.lans: 0 rest, 1 fälld.
function lansen(c, o) {
  var nr = o.nr, t = o.t, lut = lutning(o.gang), handx = -1.5 + 5.2 + lut * 5, handy = -30.5 - 4.4 + lut * 2, gu = gung(o.gang, o.fas);
  var la = U.lerp(0.1 + Math.sin(t * 0.9 + nr) * 0.03, 1.42, U.mjuk(o.lans || 0)), ldx = Math.sin(la), ldy = -Math.cos(la);
  c.save(); c.translate(0, gu[0]); c.rotate(gu[1]);
  var bx = handx - 9.5 * ldx, by = handy - 9.5 * ldy, tx = handx + 25 * ldx, ty = handy + 25 * ldy, vx = handx + 20 * ldx, vy = handy + 20 * ldy, va = Math.sin(t * 7 + nr * 1.9), n0 = -ldy, n1 = ldx;
  c.lineCap = 'butt'; c.strokeStyle = KONTUR; c.lineWidth = 1.7; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke();
  c.strokeStyle = '#b08a52'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke();
  c.beginPath(); c.moveTo(tx - n0 * 1, ty - n1 * 1); c.lineTo(tx + ldx * 4, ty + ldy * 4); c.lineTo(tx + n0 * 1, ty + n1 * 1); c.closePath(); fyll(c, '#d9dde2'); drag(c, KONTUR, 0.5);
  // vimpeln fladdrar bakåt, bort från färdriktningen
  var fl = o.gang === 3 ? 1 : 0.55, wx = -1 * (7 + va * 0.8) * fl - 2, wy = 1.5 + va * 1.2 + (1 - fl) * 3;
  c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx + wx, vy + wy - 1.6); c.lineTo(vx + wx * 0.72, vy + wy + 0.6); c.lineTo(vx + wx, vy + wy + 2.8); c.lineTo(vx - ldx * 3.4, vy - ldy * 3.4); c.closePath(); fyll(c, nr % 2 ? '#a8322a' : '#e6dcc0'); drag(c, KONTUR, 0.5);
  c.fillStyle = '#b9895c'; c.beginPath(); c.arc(handx, handy, 1.2, 0, TAU); c.fill();
  c.restore();
}
// Färdiga bilder av det som har många streck: en häst med ryttare i varje steg av gången, och fotsoldaten i varje ställning.
// De målas första gången de behövs, i den största skala bilden använder, och stämplas sedan.
var UTS = 7, STEG = 8;
function forrad(M, namn, giltig) { var F = M._pf || (M._pf = {}); if (!F[namn] || F[namn].k !== giltig) F[namn] = { k: giltig, b: {} }; return F[namn].b; }
function hastbild(M, kpx, o) {
  var b = forrad(M, 'hast', kpx), id = 'h' + o.nr + ':' + o.gang + ':' + Math.round(o.fas * STEG);
  if (!b[id]) { var d = U.duk(68 * kpx, 54 * kpx), x = d.getContext('2d'); x.translate(36 * kpx, 50 * kpx); x.scale(kpx, kpx); hast(x, { nr: o.nr, gang: o.gang, fas: o.fas, t: o.nr * 1.7 }); b[id] = d; }
  return b[id];
}
// (x, y) är marken under bålen och k skalan (1 = fyrtio pixlar lång). kmax är den största skala som förekommer i bilden.
function ekipage(c, M, x, y, k, kmax, o) {
  o.nr = o.nr % UTS; o.fas = o.gang ? (Math.floor(o.fas * STEG) % STEG) / STEG : 0;
  c.fillStyle = 'rgba(30,22,10,0.28)'; c.beginPath(); c.ellipse(x - 1 * k, y + 0.6 * k, 17 * k, 2.6 * k, 0, 0, TAU); c.fill();
  c.drawImage(hastbild(M, Math.ceil(kmax * M.dpr * 8) / 8, o), x - 36 * k, y - 50 * k, 68 * k, 54 * k);
  c.save(); c.translate(x, y); c.scale(k, k); lansen(c, o); c.restore();
}
function soldatbild(M, kpx, o) {
  var steg = o.lage === 'sikta' ? (o.rekyl ? 'r' : 's') : 'l' + Math.round(o.k * 5), b = forrad(M, 'soldat', kpx), id = 's' + (o.nr % 3 ? 1 : 0) + steg;
  if (!b[id]) { var d = U.duk(29 * kpx, 38 * kpx), x = d.getContext('2d'); x.translate(9 * kpx, 36 * kpx); x.scale(kpx, kpx); soldat(x, { nr: o.nr % 3 ? 1 : 0, lage: o.lage, rekyl: o.rekyl, k: Math.round(o.k * 5) / 5 }); b[id] = d; }
  return b[id];
}

// ── fotsoldaten ── ritad vänd åt höger; den som ställer upp honom vänder bilden
function soldat(c, o) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = KONTUR; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-0.9, -11.5); c.lineTo(-2.8, -0.9); c.moveTo(0.9, -11.5); c.lineTo(3.2, -0.9); c.stroke();
  c.strokeStyle = '#c9c1aa'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-0.9, -11.5); c.lineTo(-2.8, -0.9); c.stroke();
  c.strokeStyle = '#ece6d4'; c.beginPath(); c.moveTo(0.9, -11.5); c.lineTo(3.2, -0.9); c.stroke();
  c.fillStyle = '#17100a'; c.beginPath(); c.ellipse(-2.3, -0.4, 2.1, 1.05, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(3.9, -0.4, 2.1, 1.05, 0, 0, TAU); c.fill();
  var sikta = o.lage === 'sikta';
  // geväret bakom kroppen när det laddas
  if (!sikta) {
    c.strokeStyle = KONTUR; c.lineWidth = 1.9; c.beginPath(); c.moveTo(5.2, -0.6); c.lineTo(4, -23); c.stroke(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(5.2, -0.6); c.lineTo(4.4, -13); c.stroke();
    c.strokeStyle = '#9aa0a6'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(4.4, -13); c.lineTo(4, -23); c.stroke();
    var rk = o.k, ry = -23 - 2 - rk * 7; c.strokeStyle = '#d9dde2'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(4, -22); c.lineTo(3.9, ry); c.stroke();
  }
  // rocken
  var gr = c.createLinearGradient(-3.5, 0, 4, 0); gr.addColorStop(0, '#1f3768'); gr.addColorStop(0.6, '#2b4b8c'); gr.addColorStop(1, '#22407a');
  c.beginPath(); c.moveTo(-2.8, -20.3); c.lineTo(2.7, -20.3); c.lineTo(3.4, -13); c.lineTo(4.1, -9.4); c.lineTo(-3.8, -9.4); c.lineTo(-3.1, -13); c.closePath(); fyll(c, gr); drag(c, KONTUR, 0.8);
  c.strokeStyle = '#efe9d8'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-2.4, -19.8); c.lineTo(3, -12.2); c.moveTo(2.4, -19.8); c.lineTo(-2.8, -12.4); c.stroke();
  c.fillStyle = '#120d08'; c.fillRect(-4.6, -13.6, 2.2, 2.8); c.fillStyle = '#1a1a1a'; c.fillRect(-3.6, -11.6, 7.6, 0.9);
  // huvudet och mössan
  c.beginPath(); c.arc(0.5, -22.9, 2.3, 0, TAU); fyll(c, o.nr % 3 ? '#c49a6c' : '#a9794e'); drag(c, KONTUR, 0.7);
  c.beginPath(); c.moveTo(-2, -23.7); c.lineTo(-1.6, -26.4); c.lineTo(2.3, -26.7); c.lineTo(2.7, -23.9); c.closePath(); fyll(c, '#1d3260'); drag(c, KONTUR, 0.7);
  c.strokeStyle = '#b4332a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-1.9, -24.2); c.lineTo(2.7, -24.4); c.stroke();
  c.strokeStyle = KONTUR; c.lineWidth = 1.1; c.beginPath(); c.moveTo(2.4, -23.8); c.lineTo(4.6, -23.3); c.stroke();
  if (sikta) {
    var ry2 = o.rekyl || 0;
    c.strokeStyle = KONTUR; c.lineWidth = 2; c.beginPath(); c.moveTo(-1.6 - ry2, -18.9); c.lineTo(13 - ry2, -19.6); c.stroke();
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1.6 - ry2, -18.9); c.lineTo(6 - ry2, -19.3); c.stroke();
    c.strokeStyle = '#9aa0a6'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(6 - ry2, -19.3); c.lineTo(13 - ry2, -19.6); c.stroke();
    c.strokeStyle = '#e4e8ec'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(13 - ry2, -19.6); c.lineTo(16.6 - ry2, -19.8); c.stroke();
    c.strokeStyle = KONTUR; c.lineWidth = 2.5; c.beginPath(); c.moveTo(2.2, -19.4); c.lineTo(7 - ry2, -18.9); c.moveTo(-1.8, -19.3); c.lineTo(-0.6, -16.4); c.lineTo(2.4 - ry2, -18.4); c.stroke();
    c.strokeStyle = '#2b4b8c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(2.2, -19.4); c.lineTo(7 - ry2, -18.9); c.moveTo(-1.8, -19.3); c.lineTo(-0.6, -16.4); c.lineTo(2.4 - ry2, -18.4); c.stroke();
  } else {
    var hy2 = -23 - 2 - o.k * 7;
    c.strokeStyle = KONTUR; c.lineWidth = 2.5; c.beginPath(); c.moveTo(2, -19.4); c.lineTo(4.4, -17 + (hy2 + 26) * 0.5); c.lineTo(4, hy2 + 1); c.moveTo(-1.8, -19.3); c.lineTo(1.2, -15.4); c.lineTo(4.3, -14.6); c.stroke();
    c.strokeStyle = '#2b4b8c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(2, -19.4); c.lineTo(4.4, -17 + (hy2 + 26) * 0.5); c.lineTo(4, hy2 + 1); c.moveTo(-1.8, -19.3); c.lineTo(1.2, -15.4); c.lineTo(4.3, -14.6); c.stroke();
    c.fillStyle = '#b9895c'; c.beginPath(); c.arc(4, hy2 + 1, 0.9, 0, TAU); c.fill();
  }
}

// ── landskapet ──
function as(c, B, hz, hojd, fro, farg, sno) {
  var r = U.rng(fro), f1 = 0.6 + r() * 0.7, f2 = 1.6 + r() * 1.2, f3 = 4 + r() * 3, p1 = r() * 6, p2 = r() * 6, p3 = r() * 6, n = 80, i, x, y, pts = [];
  for (i = 0; i <= n; i++) { x = B * i / n; y = hz - hojd * (0.42 + 0.3 * Math.sin(i / n * 6.3 * f1 + p1) + 0.18 * Math.sin(i / n * 6.3 * f2 + p2) + 0.08 * Math.sin(i / n * 6.3 * f3 + p3) + 0.05 * (r() - 0.5)); pts.push([x, Math.min(hz, y)]); }
  c.beginPath(); c.moveTo(0, hz + 1); pts.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(B, hz + 1); c.closePath(); fyll(c, farg);
  c.save(); c.clip();
  if (sno) { var lin = hz - hojd * 0.7, sg = c.createLinearGradient(0, hz - hojd, 0, lin + hojd * 0.1); sg.addColorStop(0, sno); sg.addColorStop(0.8, sno); sg.addColorStop(1, 'rgba(246,244,238,0)'); c.fillStyle = sg; c.beginPath(); c.moveTo(0, 0); c.lineTo(B, 0); c.lineTo(B, lin); for (i = 24; i >= 0; i--) c.lineTo(B * i / 24, lin + (i % 2 ? hojd * 0.07 : -hojd * 0.02) + r() * hojd * 0.05); c.closePath(); c.fill(); }
  c.restore();
}
function tuva(c, x, y, h, r, farg) { c.strokeStyle = farg; c.lineCap = 'round'; for (var k = 0; k < 6; k++) { var a = (r() - 0.5) * 1.3; c.lineWidth = Math.max(0.6, h * 0.09); c.beginPath(); c.moveTo(x + (r() - 0.5) * h * 0.3, y); c.quadraticCurveTo(x + a * h * 0.3, y - h * 0.6, x + a * h * 0.75, y - h * (0.7 + r() * 0.35)); c.stroke(); } }
function plym(c, x, y, h, r) { tuva(c, x, y, h * 0.7, r, '#6f7a3a'); c.lineCap = 'round'; for (var k = 0; k < 3; k++) { var a = (r() - 0.5) * 0.7; c.strokeStyle = '#8a7a4a'; c.lineWidth = Math.max(0.5, h * 0.04); c.beginPath(); c.moveTo(x, y); c.lineTo(x + a * h, y - h); c.stroke(); c.strokeStyle = 'rgba(240,230,200,0.9)'; c.lineWidth = Math.max(1, h * 0.13); c.beginPath(); c.moveTo(x + a * h * 0.8, y - h * 0.8); c.lineTo(x + a * h * 1.08, y - h * 1.12); c.stroke(); } }
function slatt(c, B, H, hz, s, fro, topp, botten) {
  var g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, topp); g.addColorStop(0.35, bland(topp, botten, 0.45)); g.addColorStop(1, botten); c.fillStyle = g; c.fillRect(0, hz, B, H - hz);
  var r = U.rng(fro), i, y, x, dj;
  // skiftningar i gräset: breda stråk som blir smalare mot horisonten
  for (i = 0; i < 60; i++) { dj = Math.pow(r(), 1.5); y = hz + 3 * s + dj * (H - hz); moln(c, r() * B, y, (50 + 230 * dj) * s * (0.5 + r()), (3 + 16 * dj) * s, 0.3, r() < 0.5 ? '112,98,44' : '244,230,172'); }
  // strån
  for (i = 0; i < 420; i++) { dj = Math.pow(r(), 1.3); y = hz + 4 * s + dj * (H - hz - 4 * s); x = r() * B; var h = (2 + 9 * dj) * s; c.strokeStyle = r() < 0.6 ? 'rgba(92,84,38,' + (0.25 + 0.35 * dj) + ')' : 'rgba(226,206,140,' + (0.25 + 0.3 * dj) + ')'; c.lineWidth = Math.max(0.5, (0.5 + dj) * s * 0.7); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.3) * h * 0.5, y - h); c.stroke(); }
}
function ombu(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(30,24,10,0.25)'; c.beginPath(); c.ellipse(2, 0.5, 20, 3, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-3, -3, -3, -10); c.lineTo(-5, -16); c.lineTo(-1.5, -13); c.lineTo(0, -18); c.lineTo(2, -13); c.lineTo(5.5, -16); c.lineTo(3.2, -10); c.quadraticCurveTo(3.5, -3, 8, 0); c.closePath(); fyll(c, '#5a4630'); drag(c, KONTUR, 0.8);
  [[-9, -19, 8], [8, -19, 8.5], [0, -24, 9.5], [-15, -15, 5.5], [15, -15, 6], [-4, -17, 7], [5, -17, 7]].forEach(function (b, i) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); fyll(c, i % 2 ? '#3f5a2a' : '#4a6a30'); });
  c.strokeStyle = KONTUR; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -24, 9.5, 3.5, 5.9); c.stroke(); c.beginPath(); c.arc(-9, -19, 8, 2.6, 4.4); c.stroke(); c.beginPath(); c.arc(8, -19, 8.5, 5, 6.9); c.stroke(); c.beginPath(); c.arc(-15, -15, 5.5, 1.8, 4.2); c.stroke(); c.beginPath(); c.arc(15, -15, 6, 5.2, 7.6); c.stroke();
  [[-6, -24, 4], [6, -25, 4], [0, -29, 4.5], [-13, -18, 3]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); fyll(c, 'rgba(150,180,80,0.35)'); });
  c.restore();
}
function trad(c, x, y, k, fro) {      // algarrobo: låg, bred och taggig
  var r = U.rng(fro); c.save(); c.translate(x, y); c.scale(k, k);
  c.strokeStyle = '#3a2a1a'; c.lineCap = 'round'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(1, -5, -1, -9); c.moveTo(0, -5); c.lineTo(4, -10); c.moveTo(-0.5, -7); c.lineTo(-5, -11); c.stroke();
  for (var i = 0; i < 9; i++) { c.beginPath(); c.ellipse((r() - 0.5) * 16, -11 - r() * 4, 4 + r() * 3, 2 + r() * 1.5, 0, 0, TAU); fyll(c, r() < 0.5 ? '#55612e' : '#66713a'); }
  c.restore();
}
function estancia(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(30,24,10,0.22)'; c.beginPath(); c.ellipse(0, 0.6, 24, 3, 0, 0, TAU); c.fill();
  // huset av soltorkat tegel, med halmtak
  c.beginPath(); c.rect(-20, -12, 20, 12); fyll(c, '#cdaa78'); drag(c, KONTUR, 0.8); c.beginPath(); c.moveTo(0, -12); c.lineTo(5, -14.5); c.lineTo(5, -2); c.lineTo(0, 0); c.closePath(); fyll(c, '#a88758'); drag(c, KONTUR, 0.8);
  c.beginPath(); c.moveTo(-22, -11.5); c.lineTo(-17, -17); c.lineTo(3, -17.5); c.lineTo(7, -14); c.lineTo(1, -11.5); c.closePath(); fyll(c, '#8a6c3c'); drag(c, KONTUR, 0.8);
  c.strokeStyle = 'rgba(60,44,20,0.6)'; c.lineWidth = 0.5; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-20 + i * 3.6, -11.8); c.lineTo(-16 + i * 3.5, -16.8); c.stroke(); }
  c.fillStyle = '#2a1c10'; c.fillRect(-12.5, -8, 4, 8); c.fillRect(-18, -8.5, 2.6, 2.6);
  // brunnen med vindspel och en enda hink
  c.beginPath(); c.ellipse(15, -1, 5, 1.8, 0, 0, TAU); fyll(c, '#8f8a7c'); drag(c, KONTUR, 0.7); c.beginPath(); c.rect(10, -5, 10, 4); fyll(c, '#a39d8c'); drag(c, KONTUR, 0.7); c.beginPath(); c.ellipse(15, -5, 5, 1.8, 0, 0, TAU); fyll(c, '#2a2a26'); drag(c, KONTUR, 0.7);
  c.strokeStyle = KONTUR; c.lineWidth = 1.3; c.beginPath(); c.moveTo(10.5, -4); c.lineTo(10.5, -15); c.moveTo(19.5, -4); c.lineTo(19.5, -15); c.moveTo(9.5, -14.5); c.lineTo(20.5, -14.5); c.stroke();
  c.strokeStyle = '#7a5a34'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(10.5, -4); c.lineTo(10.5, -15); c.moveTo(19.5, -4); c.lineTo(19.5, -15); c.moveTo(9.5, -14.5); c.lineTo(20.5, -14.5); c.stroke();
  c.strokeStyle = '#d9cfa8'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(15, -14.5); c.lineTo(15, -9); c.stroke(); c.beginPath(); c.rect(13.6, -9, 2.8, 2.6); fyll(c, '#6a4a2a'); drag(c, KONTUR, 0.5);
  // fållan
  c.strokeStyle = '#5a4428'; c.lineWidth = 0.9; for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 + i * 4.5, 1 - i * 0.3); c.lineTo(-40 + i * 4.5, -5 - i * 0.3); c.stroke(); } c.beginPath(); c.moveTo(-41, -3.6); c.lineTo(-21, -5); c.moveTo(-41, -1.6); c.lineTo(-21, -3); c.stroke();
  c.restore();
}
function backen(c, x, hz, y, s) {
  // vattnet kommer ner från bergen och breder ut sig i en grund spegel intill vägen
  c.beginPath(); c.moveTo(x + 30 * s, hz + 1.5 * s); c.bezierCurveTo(x + 18 * s, hz + 8 * s, x + 34 * s, hz + 14 * s, x + 16 * s, hz + 20 * s); c.bezierCurveTo(x - 14 * s, hz + 26 * s, x - 34 * s, y - 14 * s, x - 30 * s, y - 7 * s);
  c.bezierCurveTo(x - 24 * s, y - 1 * s, x + 28 * s, y - 1 * s, x + 36 * s, y - 8 * s); c.bezierCurveTo(x + 42 * s, y - 16 * s, x + 26 * s, hz + 24 * s, x + 30 * s, hz + 18 * s); c.bezierCurveTo(x + 40 * s, hz + 12 * s, x + 26 * s, hz + 8 * s, x + 33 * s, hz + 1.5 * s); c.closePath();
  var g = c.createLinearGradient(0, hz, 0, y); g.addColorStop(0, '#b9d0d8'); g.addColorStop(0.5, '#6ea3bd'); g.addColorStop(1, '#3f7d9e'); fyll(c, g); drag(c, 'rgba(70,74,44,0.7)', Math.max(0.8, s));
  c.strokeStyle = 'rgba(244,250,252,0.75)'; c.lineWidth = Math.max(0.6, 0.8 * s); c.lineCap = 'round';
  [[-18, -8, 12], [-4, -5, 16], [8, -11, 10], [-12, -13, 8], [18, -6, 9], [22, hz - y + 12, 4]].forEach(function (v) { c.beginPath(); c.moveTo(x + v[0] * s, y + v[1] * s); c.lineTo(x + (v[0] + v[2]) * s, y + (v[1] - 0.4) * s); c.stroke(); });
  var r = U.rng(41), i; for (i = 0; i < 12; i++) { var a = i / 12, xx = x + (-32 + a * 70) * s, yy = y - (2 + Math.sin(a * 3.1) * 3 + (i % 3)) * s; tuva(c, xx, yy, (4.5 + r() * 3.5) * s, r, i % 3 ? '#4f6f2e' : '#6f8a3a'); }
  c.fillStyle = '#8a8474'; [[-22, -3, 2.2], [9, -2, 2.6], [30, -5, 2]].forEach(function (v) { c.beginPath(); c.ellipse(x + v[0] * s, y + v[1] * s, v[2] * s, v[2] * 0.6 * s, 0, 0, TAU); c.fill(); });
}
function saltet(c, xa, xb, hz, y, s) {
  // den vita slätten ligger som ett blekt band från vägen bort mot horisonten, utan skarpa kanter
  var r = U.rng(77), i, b = xb - xa, mx = (xa + xb) / 2;
  for (i = 0; i < 5; i++) moln(c, mx + (i - 2) * b * 0.13, U.lerp(hz + 12 * s, y + 2 * s, (i % 3) / 2), b * (0.5 - (i % 2) * 0.08), (16 + (i % 3) * 5) * s, 0.9, '250,246,232');
  moln(c, mx, hz + 6 * s, b * 0.62, 7 * s, 0.8, '244,238,220'); moln(c, mx, y + 1 * s, b * 0.6, 9 * s, 0.9, '252,249,238');
  c.strokeStyle = 'rgba(150,140,112,0.5)'; c.lineWidth = Math.max(0.5, 0.6 * s);
  for (i = 0; i < 26; i++) { var dj = Math.pow(r(), 0.8), py = U.lerp(hz + 8 * s, y + 4 * s, dj), px = xa + (0.12 + r() * 0.7) * b, l = (3 + 8 * dj) * s; c.beginPath(); c.moveTo(px, py); c.lineTo(px + l, py + (r() - 0.5) * 1.5 * s); c.lineTo(px + l * 1.4, py + (0.6 + dj * 2.6) * s); c.moveTo(px + l, py); c.lineTo(px + l * 1.5, py - (0.4 + dj * 1.8) * s); c.stroke(); }
  for (i = 0; i < 4; i++) { var bx = xa + (0.1 + r() * 0.8) * b, by = hz + (12 + r() * 20) * s; c.strokeStyle = '#6a5a3a'; c.lineWidth = Math.max(0.6, 0.7 * s); for (var k2 = 0; k2 < 5; k2++) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (r() - 0.5) * 6 * s, by - (2 + r() * 4) * s); c.stroke(); } }
}
function snar(c, x, y, k, fro) { var r = U.rng(fro); for (var i = 0; i < 5; i++) { var bx = x + (r() - 0.5) * 22 * k, by = y + (r() - 0.5) * 3 * k; c.beginPath(); c.ellipse(bx, by - 3 * k, (4 + r() * 3) * k, (2.4 + r() * 1.5) * k, 0, 0, TAU); fyll(c, r() < 0.5 ? '#5a5a2c' : '#6c6a34'); c.strokeStyle = '#3a3218'; c.lineWidth = Math.max(0.5, 0.6 * k); for (var j = 0; j < 4; j++) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (r() - 0.5) * 8 * k, by - (3 + r() * 5) * k); c.stroke(); } } }

function landRitt(c, M, hz, s, x0, x1, vy) {
  var B = M.B, H = M.H, i, r = U.rng(9);
  as(c, B, hz, 46 * s, 3, '#a9b0c6', 'rgba(246,244,238,0.8)'); as(c, B, hz, 30 * s, 11, '#968f8f'); as(c, B, hz, 15 * s, 23, '#8f8560');
  var dis = c.createLinearGradient(0, hz - 30 * s, 0, hz + 4); dis.addColorStop(0, 'rgba(236,224,190,0)'); dis.addColorStop(1, 'rgba(236,224,190,0.55)'); c.fillStyle = dis; c.fillRect(0, hz - 30 * s, B, 30 * s + 4);
  slatt(c, B, H, hz, s, 5, '#d6c684', '#6b5f30');
  var seg = (x1 - x0) / ETAPPER.length;
  // den öppna pampan: ett ombúträd och gräsplymer
  ombu(c, x0 + seg * 0.2, vy - 9 * s, 0.95 * s); for (i = 0; i < 7; i++) plym(c, x0 + seg * (0.02 + r() * 0.95), vy + (r() < 0.5 ? -(6 + r() * 14) : (9 + r() * 30)) * s, (7 + r() * 5) * s, r);
  // bäcken, saltöknen, estancian och törnsnåren på sista sträckan
  saltet(c, x0 + seg * 2, x0 + seg * 3, hz, vy, s);
  backen(c, x0 + seg * 1.5, hz, vy, s);
  estancia(c, x0 + seg * 3.5 + 6 * s, vy - 11 * s, 0.82 * s); trad(c, x0 + seg * 3.5 - 44 * s, vy - 13 * s, 1.1 * s, 5);
  for (i = 0; i < 4; i++) snar(c, x0 + seg * (4.1 + i * 0.24), vy + (i % 2 ? -(8 + i * 2) : 13 + i * 5) * s, (0.8 + (i % 2 ? 0 : 0.5)) * s, 60 + i);
  trad(c, x0 + seg * 4.7, vy - 10 * s, 1 * s, 9);
  // vägen: en upptrampad led med hjulspår
  var vg = c.createLinearGradient(0, vy - 6 * s, 0, vy + 7 * s); vg.addColorStop(0, 'rgba(226,204,150,0)'); vg.addColorStop(0.5, 'rgba(226,204,150,0.75)'); vg.addColorStop(1, 'rgba(226,204,150,0)'); c.fillStyle = vg; c.fillRect(x0 - 30 * s, vy - 6 * s, x1 - x0 + 60 * s, 13 * s);
  c.strokeStyle = 'rgba(110,86,44,0.35)'; c.lineWidth = Math.max(0.6, 0.8 * s); c.beginPath(); c.moveTo(x0 - 30 * s, vy - 2 * s); c.lineTo(x1 + 30 * s, vy - 2 * s); c.moveTo(x0 - 30 * s, vy + 2.5 * s); c.lineTo(x1 + 30 * s, vy + 2.5 * s); c.stroke();
  // närmast: högt gräs i förgrunden
  var r2 = U.rng(31); for (i = 0; i < 26; i++) { var gx = r2() * B, gy = H - r2() * (H - vy - 70 * s) * 0.6; if (gy > vy + 60 * s) plym(c, gx, gy, (12 + r2() * 12) * s, r2); }
}
function ritaRitt(M, c, hz, s, t) {
  var S = M.s, B = M.B, H = M.H, i, R = S.R, x0 = B * 0.08, x1 = B * 0.92, vy = hz + 46 * s, dag = U.mjuk(Math.min(1, S.vag * 2.4));
  // himlen går från gryning till full dag medan ritten pågår
  var g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, bland('#4f6c9a', '#5b93c8', dag)); g.addColorStop(0.6, bland('#c4a7a6', '#a8c6dd', dag)); g.addColorStop(1, bland('#f5c88c', '#ece3c2', dag)); c.fillStyle = g; c.fillRect(0, 0, B, hz + 2);
  var sx = B * (0.14 + 0.7 * S.vag), sy = hz - (0.08 + 0.74 * Math.sin(Math.min(1, S.vag * 1.25 + 0.04) * Math.PI * 0.62)) * hz;
  U.glod(c, sx, sy, 90 * s, bland('#ffcf8a', '#fff4cf', dag).replace('rgb(', '').replace(')', ''), 0.55); c.fillStyle = bland('#ffd9a0', '#fff1c4', dag); c.beginPath(); c.arc(sx, sy, 15 * s, 0, TAU); c.fill();
  for (i = 0; i < 6; i++) { var mx = ((i * 0.23 + 0.07) * B + t * (3 + i) * s) % (B * 1.3) - B * 0.15, my0 = hz * (0.14 + (i * 0.37 % 1) * 0.46), ma = 0.5 + 0.2 * (i % 2); dammoln(c, M, mx, my0, (90 + i * 22) * s, (9 + (i % 3) * 3) * s, ma, '255,250,240'); dammoln(c, M, mx + 46 * s, my0 + 5 * s, (60 + i * 12) * s, (6 + (i % 2) * 2) * s, ma, '255,246,232'); dammoln(c, M, mx - 30 * s, my0 + 3 * s, (40 + i * 8) * s, (5 + (i % 2) * 2) * s, ma * 0.8, '255,250,240'); }
  c.drawImage(duk(M, 'ritt', function (x) { landRitt(x, M, hz, s, x0, x1, vy); }), 0, 0, B, H);
  // dammpelaren i söder syns när sista sträckan är kvar
  if (S.etapp >= 4) for (i = 0; i < 6; i++) dammoln(c, M, x1 + (8 + Math.sin(t * 0.5 + i) * 3 + i * 2.5) * s, hz - (4 + i * 9) * s, (10 + i * 4) * s, (9 + i * 2.5) * s, 0.5 - i * 0.06, '206,188,150');
  // hettan över saltet
  if (!lugn()) { c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = Math.max(0.6, s); var seg = (x1 - x0) / ETAPPER.length; for (i = 0; i < 4; i++) { var wy = vy - (10 + i * 5) * s, wx = x0 + seg * 2.1; c.beginPath(); for (var k = 0; k <= 16; k++) c.lineTo(wx + seg * 0.8 * k / 16, wy + Math.sin(k * 1.1 + t * 2.2 + i * 1.7) * 1.3 * s); c.stroke(); } }
  // etapperna: samma märken och samma ord som förut
  c.strokeStyle = '#4a3a1c'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x0, vy); c.lineTo(x1, vy); c.stroke(); c.setLineDash([]);
  ETAPPER.forEach(function (e, k) {
    var x = U.lerp(x0, x1, (k + 0.5) / ETAPPER.length), rr = (e.typ === 'vatten' ? 7 : 10) * s; c.fillStyle = 'rgba(30,22,10,0.3)'; c.beginPath(); c.ellipse(x, vy + rr * 0.8, rr * 1.1, rr * 0.35, 0, 0, TAU); c.fill();
    c.fillStyle = e.typ === 'vatten' ? '#4f8fb0' : e.hetta > 1.5 ? '#f3ecd8' : '#7a8a3c'; c.beginPath(); c.arc(x, vy, rr, 0, TAU); c.fill(); c.strokeStyle = k === S.etapp ? '#fff' : '#3a2c14'; c.lineWidth = k === S.etapp ? 2.5 : 1.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(x - rr * 0.3, vy - rr * 0.35, rr * 0.35, 0, TAU); c.fill();
    c.fillStyle = '#2a2010'; c.font = Math.max(11, 12 * s) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillText(e.typ === 'vatten' ? 'vatten' : e.leguas + ' leguas', x, vy + 26 * s);
  });
  // ryttarna: fem hästar på led. Gångarten är den som senast valdes
  var rx = U.lerp(x0, x1, S.vag), ror = Math.abs((S.vagMal || 0) - S.vag) > 0.004, gang = !ror ? 0 : /^Galopp/.test(S.sist) ? 3 : /^Trav/.test(S.sist) ? 2 : 1, k2 = Math.max(0.6, 1.02 * s), takt = gang === 3 ? 2.3 : gang === 2 ? 1.7 : 0.95;
  if (ror) for (i = 0; i < 6; i++) dammoln(c, M, rx - (58 + i * 15 + ((t * 30) % 15)) * k2, vy - (3 + i * 1.6) * k2, (12 + i * 4) * k2, (6 + i * 2) * k2, (gang === 1 ? 0.22 : 0.42) * (1 - i / 7));
  [4, 2, 0, 3, 1].forEach(function (n) { ekipage(c, M, rx - n * 12.5 * k2, vy + (n % 2 ? 3 : -2.5) * k2, k2 * (n % 2 ? 1.04 : 0.96), k2 * 1.04, { nr: n + 1, gang: gang, fas: (t * takt + n * 0.37) % 1, t: t, lans: 0 }); });
  // mätarna
  var my = hz + 92 * s, namn = [['Ork', R.ork / 100, R.ork < 35 ? '#d9584a' : '#9fbf5a'], ['Vatten', R.vatten / 100, R.vatten < 30 ? '#d9584a' : '#5a9fd0'], ['Tid', Math.min(1, R.tid / 12), R.tid > 9.5 ? '#d9584a' : R.tid > 8 ? '#e0b040' : '#d0b060']];
  namn.forEach(function (n, k) { var bx = B * 0.1 + k * B * 0.28, bw = B * 0.24; c.fillStyle = 'rgba(0,0,0,0.45)'; U.rund(c, bx, my, bw, 10 * s, 4); c.fill(); c.fillStyle = n[2]; U.rund(c, bx, my, Math.max(3, bw * n[1]), 10 * s, 4); c.fill(); c.fillStyle = '#2a2010'; c.font = Math.max(11, 13 * s) + 'px Georgia, serif'; c.textAlign = 'left'; c.fillText(n[0] + (k === 2 ? ': ' + String(Math.round(R.tid * 10) / 10).replace('.', ',') + ' h' : ''), bx, my - 5 * s); });
  c.fillStyle = 'rgba(42,32,16,0.75)'; c.font = 'italic ' + Math.max(10.5, 11.5 * s) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillText('Inom åtta timmar väljer ni mark. Efter nio och en halv står kolonnen redan uppställd.', B / 2, my + 34 * s);
  M.status(R.ryttare + ' ryttare');
}
function landStrid(c, M, hz, s, gy) {
  var B = M.B, H = M.H, i, r = U.rng(17);
  var g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#5f92c4'); g.addColorStop(0.62, '#b1cbdb'); g.addColorStop(1, '#ecdfb8'); c.fillStyle = g; c.fillRect(0, 0, B, hz + 2);
  U.glod(c, B * 0.8, hz * 0.3, 100 * s, '255,240,196', 0.6); c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(B * 0.8, hz * 0.3, 17 * s, 0, TAU); c.fill();
  for (i = 0; i < 6; i++) { var mx = (i * 0.21 + 0.03) * B, my0 = hz * (0.13 + (i * 0.37 % 1) * 0.44), ma = 0.55 + 0.2 * (i % 2); moln(c, mx, my0, (100 + i * 22) * s, (10 + (i % 3) * 3) * s, ma, '255,250,240'); moln(c, mx + 50 * s, my0 + 5 * s, (64 + i * 12) * s, (6 + (i % 2) * 2) * s, ma, '255,246,232'); moln(c, mx - 34 * s, my0 + 3 * s, (44 + i * 8) * s, (5 + (i % 2) * 2) * s, ma * 0.8, '255,250,240'); }
  as(c, B, hz, 40 * s, 4, '#a3acc4', 'rgba(246,244,238,0.8)'); as(c, B, hz, 24 * s, 12, '#958d8a'); as(c, B, hz, 11 * s, 26, '#8d8358');
  var dis = c.createLinearGradient(0, hz - 26 * s, 0, hz + 4); dis.addColorStop(0, 'rgba(236,224,190,0)'); dis.addColorStop(1, 'rgba(236,224,190,0.55)'); c.fillStyle = dis; c.fillRect(0, hz - 26 * s, B, 26 * s + 4);
  slatt(c, B, H, hz, s, 6, '#d3c27e', '#695c2e');
  // Pozo de Vargas: brunnen och några träd långt bort
  trad(c, B * 0.56, hz + 5 * s, 0.9 * s, 3); trad(c, B * 0.62, hz + 7 * s, 1.2 * s, 8); trad(c, B * 0.3, hz + 4 * s, 0.7 * s, 14); trad(c, B * 0.93, hz + 6 * s, 1 * s, 21);
  c.fillStyle = '#8f8a7c'; c.fillRect(B * 0.588, hz + 5 * s, 6 * s, 3 * s); c.strokeStyle = '#4a3a22'; c.lineWidth = Math.max(0.7, s * 0.9); c.beginPath(); c.moveTo(B * 0.588, hz + 5 * s); c.lineTo(B * 0.588, hz - 2 * s); c.lineTo(B * 0.588 + 6 * s, hz - 2 * s); c.lineTo(B * 0.588 + 6 * s, hz + 5 * s); c.stroke();
  // den nedtrampade marken mellan linjerna
  var tr = c.createLinearGradient(0, gy - 30 * s, 0, gy + 46 * s); tr.addColorStop(0, 'rgba(214,194,140,0)'); tr.addColorStop(0.5, 'rgba(214,194,140,0.5)'); tr.addColorStop(1, 'rgba(214,194,140,0)'); c.fillStyle = tr; c.fillRect(0, gy - 30 * s, B, 76 * s);
  for (i = 0; i < 16; i++) { var px = r() * B, py = gy - 36 * s + r() * 8 * s; if (px > B * 0.8) continue; plym(c, px, py, (5 + r() * 4) * s, r); }
  for (i = 0; i < 22; i++) { var qx = r() * B, qy = gy + (44 + r() * 60) * s; if (qy < H) plym(c, qx, qy, (10 + r() * 12) * s, r); }
  for (i = 0; i < 6; i++) snar(c, r() * B, gy + (48 + r() * 30) * s, (0.8 + r() * 0.6) * s, 90 + i);
}
function ritaStrid(M, c, hz, t) {
  var S = M.s, B = M.B, H = M.H, s = Math.max(0.8, Math.min(B / 360, H / 520)), b = S.B, gy = hz + 70 * s, fx = B * 0.86, d = damm(M), fs = s * (M.portratt ? 1.15 : 1.6), i;
  c.drawImage(duk(M, 'strid', function (x) { landStrid(x, M, hz, s, gy); }), 0, 0, B, H);
  // gevärslinjen: fjorton man i två led, sedda snett från sidan
  var sedan = b.laddat ? 99 : b.ladd * b.laddtid, mynningar = [];
  // fanan bakom linjen
  var fax = Math.min(fx + 52 * s, B - 5), fay = gy - 14 * s, fh = 52 * fs * 0.8, fw = 17 * fs * 0.8, va = lugn() ? 0.4 : t * 3;
  c.strokeStyle = KONTUR; c.lineWidth = Math.max(1.2, 1.5 * fs * 0.6); c.beginPath(); c.moveTo(fax, fay); c.lineTo(fax, fay - fh); c.stroke(); c.strokeStyle = '#8a6a3a'; c.lineWidth = Math.max(0.7, 0.8 * fs * 0.6); c.beginPath(); c.moveTo(fax, fay); c.lineTo(fax, fay - fh); c.stroke();
  [['#8ec1e6', 0], ['#f4f1e6', 1], ['#8ec1e6', 2]].forEach(function (rr) { var y0 = fay - fh + rr[1] * fw * 0.2, y1 = y0 + fw * 0.2; c.beginPath(); c.moveTo(fax, y0); for (var q = 1; q <= 6; q++) c.lineTo(fax - fw * q / 6, y0 + Math.sin(va + q * 0.9) * fw * 0.05 * q / 3); for (q = 6; q >= 0; q--) c.lineTo(fax - fw * q / 6, y1 + Math.sin(va + q * 0.9) * fw * 0.05 * q / 3); c.closePath(); fyll(c, rr[0]); });
  c.strokeStyle = KONTUR; c.lineWidth = Math.max(0.5, 0.35 * fs); c.beginPath(); c.moveTo(fax, fay - fh); for (var q = 1; q <= 6; q++) c.lineTo(fax - fw * q / 6, fay - fh + Math.sin(va + q * 0.9) * fw * 0.05 * q / 3); for (q = 6; q >= 0; q--) c.lineTo(fax - fw * q / 6, fay - fh + fw * 0.6 + Math.sin(va + q * 0.9) * fw * 0.05 * q / 3); c.stroke();
  for (i = 0; i < 14; i++) {
    var ix = fx - 8 * s + (13 - i) * 3.4 * s + (i % 2) * 9 * s, iy = gy - 12 * s + i * 5 * s, k = fs * (0.92 + 0.26 * i / 13), sikta = b.laddat || sedan < 0.3;
    c.fillStyle = 'rgba(30,22,10,0.25)'; c.beginPath(); c.ellipse(ix, iy + 0.5 * k, 6 * k, 1.6 * k, 0, 0, TAU); c.fill();
    c.save(); c.translate(ix, iy); c.scale(-k, k); c.drawImage(soldatbild(M, Math.ceil(fs * 1.18 * M.dpr * 8) / 8, { nr: i, lage: sikta ? 'sikta' : 'ladda', k: lugn() ? (i * 0.37) % 1 : 0.5 + 0.5 * Math.sin(t * 5.5 + i * 1.7), rekyl: sikta && !b.laddat ? 1.4 : 0 }), -9, -36, 29, 38); c.restore();
    mynningar.push([ix - 16.6 * k, iy - 19.8 * k, k]);
  }
  if (b.blixt) mynningar.forEach(function (m, n) { if (n % 2 && b.blixt < 0.2) return; U.glod(c, m[0] - 3 * m[2], m[1], 12 * m[2], '255,226,140', Math.min(1, b.blixt * 3.4)); c.fillStyle = 'rgba(255,246,210,' + Math.min(1, b.blixt * 4) + ')'; c.beginPath(); c.moveTo(m[0], m[1] - 1.2 * m[2]); c.lineTo(m[0] - 9 * m[2], m[1]); c.lineTo(m[0], m[1] + 1.2 * m[2]); c.closePath(); c.fill(); });
  // lansiärerna: så många i bild som förut, en för var fjärde ryttare
  var n = Math.max(0, Math.round(b.ryttare / 4)), bred = (M.portratt ? 15 : 20) * fs, lxv = U.lerp(B * (M.portratt ? 0.46 : 0.26), fx - 28 * fs, U.klam(b.pos, 0, 1)), ordn = [];
  for (i = 0; i < n; i++) ordn.push(i); ordn.sort(function (a, e) { return Math.floor(a / 5) - Math.floor(e / 5) || (e % 5) - (a % 5); });
  if (b.anfall && !b.slut) for (i = 0; i < 7; i++) dammoln(c, M, lxv - 4 * bred - (20 + i * 15 + ((lugn() ? 0 : t * 50) % 15)) * fs, gy + (2 - i * 2.2) * s, (16 + i * 5) * fs, (8 + i * 2.5) * fs, 0.5 * (1 - i / 8));
  ordn.forEach(function (j) {
    var kol = j % 5, rad = Math.floor(j / 5), kk = fs * (0.86 + 0.09 * rad), hx = lxv - kol * bred - (rad % 2) * 7 * fs, hy = gy - 16 * s + rad * 15 * s, stilla = b.slut === 'fram';
    ekipage(c, M, hx, hy, kk, fs * 1.04, { nr: j, gang: b.anfall && !stilla ? 3 : 0, fas: (t * 2.4 + j * 0.37) % 1, t: t, lans: b.anfall ? Math.min(1, 0.35 + b.pos * 2.2) : 0 });
  });
  // krutröken stiger från linjen efter salvan
  if (!b.laddat && sedan < 3.4) mynningar.forEach(function (m, n2) { if (n2 % 2) return; var a = sedan / 3.4; moln(c, m[0] - (8 + a * 26) * m[2], m[1] - a * 16 * m[2], (9 + a * 26) * m[2], (7 + a * 17) * m[2], 0.7 * (1 - a), '236,236,232'); });
  // dammet: driver med vinden mot fienden när man står rätt. Tätheten är densamma som reglerna räknar med
  for (i = 0; i < 9; i++) { var dx = ((b.tid * 34 * b.vind + i * 0.13 * B) % (B * 1.1)) - B * 0.05, dy = gy - 40 * s + (i % 3) * 22 * s; dammoln(c, M, dx, dy, 104 * s, 40 * s, 1.05 * d, i % 2 ? '240,226,188' : '228,208,162'); if (i % 3 === 0) dammoln(c, M, dx + 30 * s, dy - 30 * s, 80 * s, 34 * s, 0.75 * d * d, '244,232,198'); if (i % 2) dammoln(c, M, ((b.tid * 21 * b.vind + i * 0.17 * B) % (B * 1.2)) - B * 0.1, dy + 12 * s, 130 * s, 30 * s, 0.6 * d, '214,192,144'); }
  var sl = c.createLinearGradient(0, gy - 74 * s, 0, gy + 52 * s); sl.addColorStop(0, 'rgba(230,214,170,0)'); sl.addColorStop(0.28, 'rgba(230,214,170,' + 0.5 * d + ')'); sl.addColorStop(0.78, 'rgba(226,208,160,' + 0.5 * d + ')'); sl.addColorStop(1, 'rgba(226,208,160,0)'); c.fillStyle = sl; c.fillRect(0, gy - 74 * s, B, 126 * s);
  // laddstocken: en mätare över linjen
  var bw = 90 * s; c.fillStyle = 'rgba(0,0,0,0.5)'; U.rund(c, fx - bw + 20 * s, gy - 62 * s, bw, 8 * s, 4); c.fill(); c.fillStyle = b.laddat ? '#d9584a' : '#9fbf5a'; U.rund(c, fx - bw + 20 * s, gy - 62 * s, Math.max(3, bw * (b.laddat ? 1 : b.ladd)), 8 * s, 4); c.fill();
  c.fillStyle = '#2a2010'; c.font = Math.max(10.5, 12 * s) + 'px Georgia, serif'; c.textAlign = 'right'; c.fillText(b.laddat ? Txt('laddat') : Txt('laddar om'), fx + 20 * s, gy - 67 * s);
  M.status(b.anfall ? Txt('Anfall!') : Txt('Vänta på dammet'));
}
function rita(M, c) {
  var S = M.s, hz = M.H * (M.portratt ? 0.3 : 0.42), s = Math.max(0.7, Math.min(M.B / 560, M.H / 640)), t = lugn() ? 0 : M.t;
  if (!S.B) ritaRitt(M, c, hz, s, t); else ritaStrid(M, c, hz, t);
}

var DEF = {
  id: 'pampan', titel: Txt('Ner till pampan'),
  intro: ['April 1867. I Argentinas västra provinser har Felipe Varela rest fem tusen montoneros mot kriget, under fanan "Union Americana". Regeringen skickar en kolonn för att krossa honom.', 'Elitstyrkan rider med hans förtrupp. Först gäller det att hinna före. Sedan gäller det lansar mot gevär.'],
  hjalp: ['Ritten: välj gångart för varje sträcka. Galopp tär på orken, mest i hettan. En törstig häst hämtar sig inte.', 'Den som är först på plats får vinden i ryggen.', 'Striden: ett gevär måste laddas om efter varje salva. Locka fram salvan när dammet ligger tätt, och anfall genast.', 'Trötta hästar behöver längre tid över fältet än fienden behöver för att ladda.'],
  init: function (M) {
    M.s = { fas: 'ritt', etapp: 0, R: { tid: 0, ork: 85, vatten: 80, ryttare: 60, logg: [] }, sist: '', marg: Mo.marg(M.krig, 'takeda'), vag: 0 };
    M.ljud.slinga('vind', 500, 0.5, 'lowpass'); M.ljud.styrka('vind', 0.05, 1);
    if (!M.under._pam) { M.under._pam = true; M.under.addEventListener('click', function (ev) {
      var k = ev.target.closest('[data-p]'), S = M.s; if (!k || M.paus) return; var v = k.getAttribute('data-p'); M.ljud.start(); M.ljud.klick();
      if (S.fas === 'ritt') {
        var e = ETAPPER[S.etapp], fore = { ork: S.R.ork, n: S.R.logg.length }; rid(S.R, e, e.typ === 'vatten' ? v === 'ja' : v);
        S.sist = e.typ === 'vatten' ? (v === 'ja' ? 'Hästarna dricker länge. Det syns på dem efteråt.' : 'Ni rider förbi vattnet.') : GANG[v].namn + ' över ' + e.namn.toLowerCase() + '. ' + (S.R.logg.length > fore.n ? S.R.logg[S.R.logg.length - 1] : S.R.ork < fore.ork - 20 ? 'Hästarna är löddriga.' : S.R.ork > fore.ork ? 'Hästarna hämtar andan.' : 'Det går bra.');
        S.etapp++; S.vagMal = S.etapp / ETAPPER.length; for (var i = 0; i < 3; i++) M.ljud.brus(0.08, 200, 0.8, 0.14, i * 0.16, 'lowpass'); rittPanel(M);
      } else if (S.fas === 'framme' && v === 'strid') stridStart(M);
      else if (S.fas === 'strid') { var b = S.B; if (b.anfall || b.slut) return;
        if (v === 'locka') { if (b.laddat) salva(M, 'lock'); else M.toast(Txt('De laddar redan. Rid!'), 1.6); }
        else if (v === 'anfall') { b.anfall = true; stridPanel(M); M.ljud.ton(300, 500, 0.5, 'sawtooth', 0.06); } }
    }); }
    M.dom('');
  },
  // telefonen: ritten är struken. Varela säger hur det går till, och sedan börjar striden.
  borja: function (M) { var S = M.s; S.R = { tid: 7.5, ork: 88, vatten: 80, ryttare: 60, logg: [] }; S.etapp = ETAPPER.length; S.vag = S.vagMal = 1; framme(M); var R = S.R; S.t0 = M.t; S.B = { ryttare: R.ryttare, start: R.ryttare, pos: 0, anfall: false, laddat: true, ladd: 0, laddtid: (S.lage === 'sent' ? 3.4 : 7.5) * (S.marg || 1), kors: (4 + (100 - R.ork) * 0.04) / (S.marg || 1), vind: S.lage === 'forst' ? 1 : S.lage === 'jamnt' ? 0.65 : 0.25, lock: 0, tid: 0, salvor: 0, slut: null, blixt: 0 }; },
  steg: function (M, dt) {
    var S = M.s; if (S.fas !== 'strid') { S.vag += ((S.vagMal || 0) - S.vag) * Math.min(1, dt * 1.5); return; }
    var b = S.B; if (b.slut) { b.efter += dt; if (b.efter > 1.6) stridSlut(M); return; }
    b.tid += dt; if (b.blixt) b.blixt = Math.max(0, b.blixt - dt);
    if (!b.laddat) { b.ladd += dt / b.laddtid; if (b.ladd >= 1) { b.laddat = true; M.ljud.klang(0.6); } }
    if (b.anfall) {
      b.pos += dt / b.kors; if (Math.floor(b.tid * 6) !== Math.floor((b.tid - dt) * 6)) M.ljud.brus(0.06, 180, 0.8, 0.16, 0, 'lowpass');
      if (b.laddat && b.pos > 0.25 && b.pos < 0.97 && (damm(M) < 0.6 || b.pos > 0.7)) { salva(M, 'anfall'); if (b.ryttare < b.start * 0.3) { b.slut = 'bruten'; b.efter = 0; M.dom(''); return; } }
      if (b.pos >= 1) { b.slut = 'fram'; b.efter = 0; M.dom(''); M.ljud.klang(1); M.ljud.klang(0.8); return; }
    }
    if (b.tid > 75 && !b.anfall) { b.slut = 'tid'; b.efter = 0; M.dom(''); return; }
    var e = document.getElementById('pm-rad'); if (e) { var lagd = b.laddat ? (damm(M) > 0.5 ? Txt('Dammet skymmer er. Locka fram salvan nu!') : Txt('Gevären är laddade. Vänta på dammet.')) : b.anfall ? Txt('Rid!') : (1 - b.ladd) * b.laddtid > b.kors - 0.6 ? Txt('De laddar om. Anfall nu!') : Txt('För sent, de är snart klara.'); if (e.textContent !== lagd) e.textContent = lagd; M.status(Txt('{0} ryttare kvar', b.ryttare)); var a1 = M.under.querySelector('[data-p=anfall]'), l1 = M.under.querySelector('[data-p=locka]'), nu = !b.laddat && !b.anfall && (1 - b.ladd) * b.laddtid > b.kors - 0.6; if (a1) a1.classList.toggle('pm-nu', nu); if (l1) l1.classList.toggle('pm-nu', b.laddat && !b.anfall && damm(M) > 0.5); }
  },
  rita: function (M, c) { rita(M, c); }
};
Mo.spel.pampan = function (opt) { return Mo.scen(DEF, opt); };
Mo.spel.pampan._ritt = ritt; Mo.spel.pampan._lage = lage;
})();
