/* Fälttåget – kajmanjakt en kväll vid lagunen. Tre roller som måste samarbeta:
   facklan bländar kajmanen, lazon fångar den, fisgan (harpunen) avslutar dragkampen.
   FT.Jakt.starta(klar) – klar({ fangst, skadade }) anropas när jakten är slut. */
(function () {
'use strict';
var FT = window.FT, JA = FT.Jakt = {};
function $(id) { return document.getElementById(id); }
function ljud(n) { if (FT.Ljud && FT.Ljud[n]) FT.Ljud[n](); }
var TEST = /[?&]test=1/.test(location.search);
var J = null, klar = null, dpr = 1, cw = 0, ch = 0, senast = 0, rnd = Math.random;

function nyKajman() { return { x: 0.15 + rnd() * 0.75, d: 0.18 + rnd() * 0.55, vx: (rnd() - 0.5) * 0.02, liv: 5 + rnd() * 5, t: 0, bland: 0, morkTid: 0, stat: 'simmar', id: rnd() }; }
JA.starta = function (cb) {
  klar = cb;
  J = { tid: 0, fackla: 70, sikte: 0.5, kaj: [nyKajman()], fas: 'sok', mal: null, kast: null, spann: 0.5, slack: 0, yta: 0, ytaFonster: 0, traffar: 0, fangst: 0, skadade: 0, meddelande: Txt('Dra facklans ljus till ögonen i mörkret. Håll det kvar där.'), medT: 0, stat: { blandade: 0, kast: 0, satt: 0, fisga: 0, fisgaTraff: 0, tappadeLjus: 0 }, fx: [], slut: false };
  J.miss = 0; $('s-jakt').style.display = ''; storlek(); knappar(); senast = performance.now();
  if (!TEST) requestAnimationFrame(loop);
};
function medd(t) { J.meddelande = t; J.medT = J.tid; }
function storlek() {
  var box = $('j-box'); dpr = Math.min(window.devicePixelRatio || 1, 2.5); cw = box.clientWidth; ch = box.clientHeight;
  var d = $('j-duk'); d.width = Math.round(cw * dpr); d.height = Math.round(ch * dpr); d.style.width = cw + 'px'; d.style.height = ch + 'px';
}
// vattnet: y från 0.12 (bortre stranden) till 0.8 (vår strand) av höjden
function vy(d) { return ch * (0.16 + d * 0.62); }
function vx(x, d) { return cw * (0.5 + (x - 0.5) * (0.7 + d * 0.5)); }
function belyst(k) { return Math.abs(k.x - J.sikte) < 0.12 + k.d * 0.03; }      // telefonen: bredare ljus

JA.steg = function (dt) {
  if (!J || J.slut) return;
  J.tid += dt; J.fackla -= dt;
  if (J.fas === 'sok' || J.fas === 'kast') {
    J.kaj.forEach(function (k) {
      k.t += dt;
      if (k.stat === 'simmar' || k.stat === 'bland') {
        if (belyst(k)) { k.bland = Math.min(1, k.bland + dt / 0.9); k.morkTid = 0; if (k.bland >= 1 && k.stat !== 'bland') { k.stat = 'bland'; J.stat.blandade++; medd(Txt('Den ligger blixtstilla. Kasta lazon!')); knappar(); ljud('klick'); } }
        else { k.morkTid += dt; if (k.stat === 'bland' && k.morkTid > 1.4) { k.stat = 'dyker'; k.t = 0; J.stat.tappadeLjus++; medd(Txt('Facklan gled undan. Kajmanen vaknade och dök.')); } else if (k.stat === 'simmar') k.bland = Math.max(0, k.bland - dt * 0.5); }
        if (k.stat === 'simmar') { k.x += k.vx * dt; if (k.t > k.liv) { k.stat = 'dyker'; k.t = 0; } }
      } else if (k.stat === 'dyker' && k.t > 0.6) k.stat = 'borta';
    });
    J.kaj = J.kaj.filter(function (k) { return k.stat !== 'borta'; });
    if (J.kaj.length < 3 && rnd() < dt * 0.35) J.kaj.push(nyKajman());
    if (J.kast) {
      J.kast.t += dt;
      if (J.kast.t > 1.5) { J.kast = null; J.fas = 'sok'; medd(Txt('För sent. Lazon föll platt i vattnet.')); ljud('fel'); knappar(); }
    }
  } else if (J.fas === 'drag') {
    J.spann = 0.6 + 0.12 * Math.sin(J.tid * 2.3);      // telefonen: lazomannen håller repet själv, så att det bara finns en knapp
    if (J.miss >= 3) { J.miss = 0; slapp(Txt('Den slet sig loss. Vänta tills den bryter ytan nästa gång.')); ljud('fel'); return; }
    J.yta -= dt;
    if (J.yta <= 0 && J.ytaFonster <= 0) { J.ytaFonster = 1.0; J.yta = 1.9 + rnd() * 1.3; J.fx.push({ t: 'plask', x: J.mal.x, d: J.mal.d, t0: J.tid }); ljud('klang'); }
    if (J.ytaFonster > 0) J.ytaFonster -= dt;
  }
  if (J.fackla <= 0 || J.fangst >= 3 || J.skadade >= 2) avsluta();
};
function slapp(t) { J.kaj = J.kaj.filter(function (k) { return k !== J.mal; }); J.fas = 'sok'; J.mal = null; J.spann = 0.5; medd(t); knappar(); }
function avsluta() {
  if (J.slut) return; J.slut = true; J.fas = 'slut';
  var P = window.PM; $('j-res').innerHTML = '<h2>' + (J.fangst ? Txt('{0} i natt', J.fangst === 1 ? Txt('En kajman') : J.fangst === 2 ? Txt('Två kajmaner') : Txt('Tre kajmaner')) : Txt('Tomhänta')) + '</h2><p>' + (J.fangst ? Txt('Utan ljuset ingen lazo, utan lazon ingen fisga. Tre man, ett jobb.') : Txt('Tre man som inte jobbar ihop kommer hem leriga och hungriga.')) + '</p>'; $('j-klar').textContent = P && P.nastaText ? P.nastaText() : Txt('Vidare ›');
  knappar(); ljud(J.fangst ? 'fanfar' : 'sorg');
}
// ── Handlingar ──
JA.kasta = function () {
  if (!J || J.slut) return;
  if (J.fas === 'sok') {
    var k = J.kaj.filter(function (x) { return x.stat === 'bland'; })[0]; if (!k) return;
    J.fas = 'kast'; J.kast = { k: k, t: 0 }; J.stat.kast++; medd(Txt('Lazon snurrar. Släpp när ringen blir grön!')); knappar(); ljud('klick');
  } else if (J.fas === 'kast') {
    var tt = J.kast.t, bra = Math.abs(tt - 0.8) < 0.32, k2 = J.kast.k, ljus = k2.stat === 'bland' && belyst(k2);
    J.kast = null;
    if (bra && ljus) { J.fas = 'drag'; J.mal = k2; k2.stat = 'fast'; J.kaj = J.kaj.filter(function (x) { return x === k2; }); J.spann = 0.55; J.yta = 1.2; J.ytaFonster = 0; J.traffar = 0; J.miss = 0; J.stat.satt++; medd(Txt('Lazon satt! Stöt med fisgan när det plaskar.')); ljud('klang'); }
    else { J.fas = 'sok'; k2.stat = 'dyker'; k2.t = 0; medd(!ljus ? Txt('Lazon flög ut i mörkret. Facklan lyste inte längre på kajmanen.') : tt < 0.8 ? Txt('För tidigt. Lazon gick över huvudet på den.') : Txt('För sent. Lazon slog i vattnet och kajmanen dök.')); ljud('fel'); }
    knappar();
  }
};
JA.hall = function () { if (J && J.fas === 'drag') { J.spann = Math.min(1.1, J.spann + 0.11); ljud('klick'); } };
JA.fisga = function () {
  if (!J || J.fas !== 'drag') return;
  J.stat.fisga++;
  if (J.ytaFonster > 0 && J.spann > 0.3 && J.spann < 0.9) {
    J.traffar++; J.stat.fisgaTraff++; J.ytaFonster = 0; J.fx.push({ t: 'traff', x: J.mal.x, d: J.mal.d, t0: J.tid }); ljud('small');
    if (J.traffar >= 2) { J.fangst++; J.kaj = J.kaj.filter(function (k) { return k !== J.mal; }); J.fas = 'sok'; J.mal = null; medd(Txt('Fångad! Kajmanen dras upp på stranden. {0}', J.fangst < 3 && J.fackla > 8 ? Txt('Facklan räcker en stund till.') : '')); ljud('flagga'); knappar(); }
    else medd(Txt('Träff! En gång till.'));
  } else if (J.ytaFonster > 0) { medd(Txt('Repet var inte spänt. Fisgan gled av pansaret.')); J.spann -= 0.1; }
  else { J.miss++; medd(Txt('Tomt vatten. Vänta tills det plaskar.')); ljud('fel'); }
};
function knappar() {
  var f = J.fas, b = $('j-stor'), klarBland = J.kaj.some(function (k) { return k.stat === 'bland'; }), nu = f === 'kast' ? Math.abs(J.kast.t - 0.8) < 0.32 : f === 'drag' ? J.ytaFonster > 0 : klarBland;
  var t = f === 'kast' ? Txt('Släpp!') : f === 'drag' ? Txt('Stöt!') : Txt('Kasta lazon'); if (b.textContent !== t) b.textContent = t;
  b.style.display = f === 'slut' ? 'none' : ''; b.disabled = f === 'sok' && !klarBland; b.classList.toggle('pm-nu', nu); $('j-text').textContent = J.meddelande;
  $('j-slut').style.display = f === 'slut' ? '' : 'none'; $('j-ut').style.display = f === 'slut' ? 'none' : '';
}
function loop() {
  if (!J) return;
  var nu = performance.now(), dt = Math.min(0.05, (nu - senast) / 1000); senast = nu;
  JA.steg(dt); rita();
  if (J && !J.slut) knappar();
  if ($('s-jakt').style.display !== 'none') requestAnimationFrame(loop);
}

// ── Ritning ──
function rita() {
  var d = $('j-duk'), c = d.getContext('2d'), t = J.tid, i;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  var g = c.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#05070f'); g.addColorStop(0.18, '#0c1424'); g.addColorStop(0.2, '#0a1018'); g.addColorStop(0.8, '#0d1a22'); g.addColorStop(0.81, '#1a140c'); g.addColorStop(1, '#0e0a06');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(cw * 0.76, ch * 0.07, ch * 0.026, 0, 7); c.fill();
  for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(t * 2 + i)) + ')'; c.fillRect((i * 97) % cw, (i * 53) % (ch * 0.14), 1.2, 1.2); }
  c.fillStyle = '#04060a'; c.beginPath(); c.moveTo(0, ch * 0.17); for (var x = 0; x <= cw; x += 10) c.lineTo(x, ch * 0.16 - Math.abs(Math.sin(x * 0.07)) * ch * 0.04 - Math.abs(Math.sin(x * 0.013)) * ch * 0.03); c.lineTo(cw, ch * 0.17); c.fill();
  c.strokeStyle = 'rgba(244,236,208,0.25)'; c.lineWidth = 2; for (i = 0; i < 8; i++) { var yy = ch * (0.22 + i * 0.05), xx = cw * 0.76 + Math.sin(t * 1.5 + i) * 8; c.beginPath(); c.moveTo(xx - 14 + i * 2, yy); c.lineTo(xx + 14 - i * 2, yy); c.stroke(); }
  // facklans ljuskägla
  var fx = cw * 0.18, fy = ch * 0.84, mx = vx(J.sikte, 0.45), my = vy(0.45);
  c.save(); c.globalCompositeOperation = 'lighter';
  var lg = c.createRadialGradient(mx, my, 4, mx, my, cw * 0.14); lg.addColorStop(0, 'rgba(255,190,90,0.38)'); lg.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = lg; c.beginPath(); c.ellipse(mx, my, cw * 0.14, ch * 0.3, 0, 0, 7); c.fill();
  var tx = fx + 15 * Math.max(0.9, ch / 360), ty = fy - 50 * Math.max(0.9, ch / 360), dx = mx - tx, dy = my - ty, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, br = cw * 0.11;
  var kg = c.createLinearGradient(tx, ty, mx, my); kg.addColorStop(0, 'rgba(255,180,80,0.16)'); kg.addColorStop(1, 'rgba(255,160,70,0.04)');
  c.fillStyle = kg; c.beginPath(); c.moveTo(tx, ty); c.lineTo(mx + nx * br, my + ny * br); c.lineTo(mx - nx * br, my - ny * br); c.closePath(); c.fill();
  c.restore();
  // vass
  c.strokeStyle = '#1d2a18'; c.lineWidth = 2; for (x = 0; x < cw; x += 7) { var h = 10 + (x * 13 % 23); c.beginPath(); c.moveTo(x, ch * 0.81); c.lineTo(x + Math.sin(t + x) * 3, ch * 0.81 - h); c.stroke(); }
  // kajmaner
  J.kaj.forEach(function (k) {
    var px = vx(k.x, k.d), py = vy(k.d), s = (0.5 + k.d * 0.8) * Math.max(1, Math.min(1.7, ch / 330)), lit = belyst(k), syn = k.stat === 'dyker' ? Math.max(0, 1 - k.t / 0.6) : 1;
    if (k.stat === 'fast') { px += Math.sin(t * 14) * 6 * s; py += ch * 0.05 * Math.min(1, (J.tid % 100) * 0); }
    if (lit || k.stat === 'fast') { c.fillStyle = 'rgba(86,96,58,' + 0.9 * syn + ')'; c.beginPath(); c.ellipse(px, py + 3 * s, 40 * s, 6 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(px + 30 * s, py + 1 * s); c.lineTo(px + 64 * s, py + 3 * s); c.lineTo(px + 30 * s, py + 7 * s); c.fill(); }
    var gl = (lit ? 1 : 0.25 + 0.15 * Math.sin(t * 3 + k.id * 9)) * syn;
    c.fillStyle = 'rgba(255,' + (lit ? 60 : 110) + ',30,' + gl + ')'; c.shadowColor = 'rgba(255,60,20,' + gl + ')'; c.shadowBlur = lit ? 14 : 6;
    c.beginPath(); c.arc(px - 6 * s, py - 2 * s, 2.6 * s, 0, 7); c.arc(px + 6 * s, py - 2 * s, 2.6 * s, 0, 7); c.fill(); c.shadowBlur = 0;
    if (k.stat === 'bland' || (k.stat === 'simmar' && k.bland > 0)) { c.strokeStyle = '#ffe07a'; c.lineWidth = 3; c.beginPath(); c.arc(px, py - 2 * s, 18 * s, -Math.PI / 2, -Math.PI / 2 + k.bland * 6.283); c.stroke(); }
    if (J.kast && J.kast.k === k) { var rr = Math.max(14, 22 * s + (0.8 - J.kast.t) * 90 * s), ok = Math.abs(J.kast.t - 0.8) < 0.32; c.strokeStyle = ok ? '#8fe07a' : '#f4ecd0'; c.lineWidth = ok ? 6 : 3.5; c.beginPath(); c.arc(px, py - 2 * s, rr, 0, 7); c.stroke(); }
    if (k.stat === 'fast') {
      c.strokeStyle = '#d8c79a'; c.lineWidth = 2; c.beginPath(); c.moveTo(cw * 0.4, ch * 0.8); c.quadraticCurveTo((cw * 0.4 + px) / 2, Math.max(py, ch * 0.8) + 30 * (1 - J.spann), px, py); c.stroke();
      if (J.ytaFonster > 0) { c.strokeStyle = 'rgba(255,240,200,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 30 * s + Math.sin(t * 20) * 4, 0, 7); c.stroke(); }
    }
  });
  J.fx.forEach(function (f) { var a = J.tid - f.t0; if (a > 0.8) return; var px = vx(f.x, f.d), py = vy(f.d); c.strokeStyle = f.t === 'traff' ? 'rgba(255,220,120,' + (1 - a / 0.8) + ')' : 'rgba(220,240,250,' + (1 - a / 0.8) + ')'; c.lineWidth = 2; for (var k = 0; k < 3; k++) { c.beginPath(); c.ellipse(px, py + 4, 10 + a * 70 + k * 10, 3 + a * 12, 0, 0, 7); c.stroke(); } });
  // vår strand och de tre männen
  c.fillStyle = '#0c0905'; c.fillRect(0, ch * 0.81, cw, ch * 0.19);
  function man(x, y, s, roll) {
    c.fillStyle = '#050403'; c.beginPath(); c.arc(x, y - 34 * s, 5 * s, 0, 7); c.fill(); c.fillRect(x - 5 * s, y - 29 * s, 10 * s, 18 * s); c.fillRect(x - 5 * s, y - 11 * s, 4 * s, 11 * s); c.fillRect(x + 1 * s, y - 11 * s, 4 * s, 11 * s);
    c.fillStyle = 'rgba(255,230,180,0.75)'; c.font = '500 15px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(roll, x, y + 20);
  }
  var ms = Math.max(0.9, ch / 360);
  man(fx, fy, ms, Txt('Facklan')); man(cw * 0.4, fy, ms, Txt('Lazon')); man(cw * 0.62, fy, ms, Txt('Fisgan'));
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx + 4, fy - 24 * ms); c.lineTo(fx + 14 * ms, fy - 46 * ms); c.stroke();
  var fl = 1 + Math.sin(t * 17) * 0.15; c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(fx + 15 * ms, fy - 50 * ms, 5 * ms * fl, 9 * ms * fl, 0, 0, 7); c.fill(); c.fillStyle = '#fff1a8'; c.beginPath(); c.ellipse(fx + 15 * ms, fy - 49 * ms, 2.5 * ms, 5 * ms, 0, 0, 7); c.fill();
  c.strokeStyle = '#6b5233'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cw * 0.62 + 4, fy - 22 * ms); c.lineTo(cw * 0.62 + 30 * ms, fy - 70 * ms); c.stroke();
  // telefonen: facklans tid som en stapel, resten står i text under bilden
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(12, 14, 170, 28); c.fillStyle = J.fackla > 20 ? '#ffb347' : '#d0604a'; c.fillRect(14, 16, 166 * Math.max(0, J.fackla / 70), 24);
  c.fillStyle = '#1a1208'; c.font = '600 16px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(Txt('Facklan'), 22, 29); c.fillStyle = '#ffe9b0'; c.fillText(Txt('{0} av 3', J.fangst), 194, 29); c.textBaseline = 'alphabetic';
}
function sikta(e) {
  if (!J || J.slut) return;
  var b = $('j-duk').getBoundingClientRect(), px = (e.clientX - b.left) / cw;
  J.sikte = Math.max(0.05, Math.min(0.95, 0.5 + (px - 0.5) / 0.92));
}
JA.init = function () {
  var d = $('j-duk'); if (!d) return;
  d.addEventListener('pointerdown', function (e) { try { d.setPointerCapture(e.pointerId); } catch (x) {} sikta(e); });
  d.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') sikta(e); });
  $('j-stor').addEventListener('pointerdown', function (e) { e.preventDefault(); if (!J || J.slut) return; if (J.fas === 'drag') JA.fisga(); else JA.kasta(); if (J) knappar(); });      // telefonen: en knapp, och den svarar när fingret går ner
  function ut(r) { J = null; $('s-jakt').style.display = 'none'; var cb = klar; if (cb) cb(r); }
  $('j-klar').onclick = function () { ut({ fangst: J.fangst, skadade: J.skadade }); };
  $('j-igen').onclick = function () { JA.starta(klar); }; $('j-alla').onclick = $('j-ut').onclick = function () { ut(null); };
  window.addEventListener('resize', function () { if (J) storlek(); });
};
JA._J = function () { return J; };
JA._rita = function () { rita(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', JA.init); else JA.init();
})();
