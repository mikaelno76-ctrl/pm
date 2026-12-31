/* Åskstenen – floden, reglerna. Ren logik utan grafik, så att den går att provspela i Node (test/askstenen_test.js).
   Vår strand ligger vid z = 0 och den andra vid z = -FL.L. Strömmen går mot +x. dj = djup (0 yta, 1 nere).

   Reglerna i korthet:
   - Kajmaner ligger vid ytan. Dyk under dem. Blir man gripen: hugg snabbt med kniven.
   - Pirajer jagar i stim där vattnet kokar och fåglarna cirklar. Simma runt. Djupare är inte säkrare.
   - Drivande stockar slår. Dyk under dem.
   - Bakom stenarna är strömmen svag. Där hämtar man andan och orken.
   - Kniven räcker till en gräns: varje kamp kostar kraft och ork. */
(function (root) {
'use strict';
var FL = {};
if (typeof module !== 'undefined' && module.exports) module.exports = FL; else root.AV.FlodLogik = FL;
FL.L = 92; FL.REP = 112;
FL.TRAD = { x: 9, z: -92 };
function kl(v, a, b) { return v < a ? a : v > b ? b : v; }
FL.strom = function (S, x, z) {
  var d = -z, v = 0.6 * (0.28 + 1.15 * Math.exp(-Math.pow((d - 50) / 21, 2)));      // telefonen: snällare ström
  S.sten.forEach(function (s) { var dx = x - s.x, dz = z - s.z; if (dx > -s.r * 0.4 && dx < 9 && Math.abs(dz) < s.r * 1.15) v *= 1 - 0.85 * kl(1 - dx / 9, 0, 1) * kl(1.5 - Math.abs(dz) / s.r, 0, 1); });
  return v;
};
FL.ny = function (r) {
  var S = { x: 0, z: -3, dj: 0, vx: 0, vz: 0, luft: 1, kraft: 1, ork: 1, blod: 0, t: 0, fas: 'sim', kaj: [], stim: [], stock: [], sten: [], h: [], grepp: null, knivT: 0, hugg: 0, bett: 0, orsak: '', halv: false, nara: false, rop: {}, rikt: -Math.PI / 2, r: r, stockT: 4 };
  // stenar: viloplatser på vägen
  [[-9, 20], [6, 37], [-4, 55], [10, 71], [-15, 44], [19, 58]].forEach(function (p) { S.sten.push({ x: p[0] + (r() - 0.5) * 6, z: -p[1] + (r() - 0.5) * 4, r: 1.5 + r() * 0.9 }); });
  // pirajstim: tre på tre olika avstånd, omväxlande sidor
  var sid = r() < 0.5 ? -1 : 1;
  [30, 54, 74].forEach(function (d, i) { S.stim.push({ x: sid * (i % 2 ? -1 : 1) * (3 + r() * 6) + 3, z: -d - r() * 4, r: 4.2 + r() * 1.1, hx: 0, hz: 0, f: r() * 9, jag: 0 }); });
  S.stim.forEach(function (s) { s.hx = s.x; s.hz = s.z; });
  [19, 33, 46, 62, 78].forEach(function (d, i) { S.kaj.push({ x: (i % 2 ? 1 : -1) * sid * (3 + r() * 10), z: -d - r() * 5, a: r() * 6.28, v: 0, l: 'ligg', t: 0, id: i, st: 0.85 + r() * 0.35, syn: 6.6 + r() * 1.4, y: 0 }); });
  return S;
};
function hand(S, typ, o) { o = o || {}; o.typ = typ; S.h.push(o); }
function ropa(S, k, sek) { if (S.rop[k] && S.t - S.rop[k] < (sek || 9)) return; if (S.rop.sist && S.t - S.rop.sist < 1.6) return; S.rop[k] = S.rop.sist = S.t; hand(S, 'rop', { vad: k }); }
function skada(S, v, orsak) { v *= 0.75; S.kraft -= v; S.blod = Math.min(1, S.blod + v * 2.2); S.orsak = orsak; if (S.kraft <= 0 && S.fas !== 'dod') { S.kraft = 0; S.fas = 'dod'; hand(S, 'dod', { orsak: orsak }); } }
// i: { fram, sid, dyk, spurt, kniv (nytt tryck) }
FL.steg = function (S, i, dt) {
  if (S.fas === 'dod' || S.fas === 'framme') return;
  S.t += dt; if (S.knivT > 0) S.knivT -= dt;
  S.blod = Math.max(0, S.blod - dt * 0.06);
  // ── gripen av en kajman ──
  if (S.grepp) {
    var g = S.grepp; g.t += dt; g.v = Math.max(0, g.v - dt * 0.16);
    S.luft = Math.max(0, S.luft - dt * 0.055); S.dj += (0.55 + 0.25 * Math.sin(g.t * 5) - S.dj) * dt * 4;
    S.x += FL.strom(S, S.x, S.z) * 0.6 * dt; S.vx = S.vz = 0;
    skada(S, dt * 0.052, 'kaj'); S.ork = Math.max(0, S.ork - dt * 0.03);
    if (i.kniv) { S.knivT = 0.22; g.v += 0.15 + 0.07 * S.ork; hand(S, 'hugg'); }
    if (S.fas !== 'dod' && g.v >= 1) { S.hugg++; g.k.l = 'flyr'; g.k.t = 0; S.grepp = null; S.ork = Math.max(0, S.ork - 0.16); hand(S, 'fri'); }
    else if (S.fas !== 'dod' && g.t > 4.6) { skada(S, 0.14, 'kaj'); g.k.l = 'flyr'; g.k.t = 0; S.grepp = null; hand(S, 'slapp'); }
    if (S.fas === 'dod') return;
  }
  var ner = i.dyk && S.luft > 0.02 && !S.tvang, spurt = i.spurt && S.ork > 0.04 && !S.grepp;
  if (!S.grepp) {
    if (S.luft <= 0.02 && !S.tvang) { S.tvang = 1.1; skada(S, 0.07, 'luft'); hand(S, 'kippa'); ropa(S, 'luft', 12); if (S.fas === 'dod') return; }
    if (S.tvang) { S.tvang -= dt; if (S.tvang <= 0) S.tvang = 0; }
    var fore = S.dj; S.dj += ((ner ? 1 : 0) - S.dj) * Math.min(1, dt * (ner ? 3.1 : 2.6));
    if (fore < 0.3 && S.dj >= 0.3) hand(S, 'dyk'); if (fore > 0.3 && S.dj <= 0.3) hand(S, 'upp');
    if (S.dj > 0.3) S.luft = Math.max(0, S.luft - dt / (spurt ? 4.6 : 7.2)); else S.luft = Math.min(1, S.luft + dt / 2.6);
    if (spurt) S.ork = Math.max(0, S.ork - dt * 0.13); else S.ork = Math.min(1, S.ork + dt * (FL.strom(S, S.x, S.z) < 0.35 ? 0.16 : 0.05));
    var v = (spurt ? 3.1 : 2.6) * (0.72 + 0.28 * S.kraft) * (S.ork < 0.05 ? 0.8 : 1), mx = i.sid * v, mz = -i.fram * v * (i.fram < 0 ? 0.6 : 1);
    S.vx += (mx - S.vx) * Math.min(1, dt * 3.2); S.vz += (mz - S.vz) * Math.min(1, dt * 3.2);
    var st = FL.strom(S, S.x, S.z) * (1 - 0.45 * S.dj);
    S.x += (S.vx + st) * dt; S.z += S.vz * dt; S.st = st;
    if (Math.hypot(S.vx, S.vz) > 0.4) { var a = Math.atan2(S.vz, S.vx), dA = a - S.rikt; while (dA > Math.PI) dA -= 6.2832; while (dA < -Math.PI) dA += 6.2832; S.rikt += dA * Math.min(1, dt * 3.5); }
    // huggen i vattnet: skrämmer en nära kajman, sprider pirajer en stund
    if (i.kniv && S.knivT <= 0) {
      if (S.ork > 0.08) { S.knivT = 0.4; S.ork -= 0.085; hand(S, 'hugg'); S.kaj.forEach(function (k) { if (k.l === 'anfall' && Math.hypot(k.x - S.x, k.z - S.z) < 3) { k.l = 'flyr'; k.t = 0; S.hugg++; hand(S, 'nos'); } }); S.stim.forEach(function (s) { if (Math.hypot(s.x - S.x, s.z - S.z) < s.r + 0.5) s.skramd = 0.9; }); }
      else hand(S, 'trott');
    }
  }
  if (S.z > -1.5) { S.z = -1.5; S.vz = 0; }
  // repet räcker så långt det räcker
  var rl = Math.hypot(S.x, S.z); if (rl > FL.REP) { S.x *= FL.REP / rl; S.z *= FL.REP / rl; }
  if (S.x < -34) S.x = -34; if (S.x > 46) S.x = 46;
  S.sten.forEach(function (s) { var dx = S.x - s.x, dz = S.z - s.z, d = Math.hypot(dx, dz), m = s.r + 0.45; if (d < m && d > 0.001) { S.x = s.x + dx / d * m; S.z = s.z + dz / d * m; } });
  var d = -S.z;
  if (d > 46 && !S.halv) { S.halv = true; hand(S, 'rop', { vad: 'halv' }); } if (d > 78 && !S.nara) { S.nara = true; hand(S, 'rop', { vad: 'nara' }); }
  // ── kajmanerna ──
  var stor = spurt ? 1.45 : 1;
  S.kaj.forEach(function (k) {
    k.t += dt; var dx = S.x - k.x, dz = S.z - k.z, av = Math.hypot(dx, dz) || 0.01, fart = 0, ma = k.a;
    if (k.l === 'ligg') {
      fart = 0.32; ma = k.a + Math.sin(k.t * 0.3 + k.id) * 0.4 * dt; if (Math.abs(k.x) > 22) ma = Math.atan2(0, -k.x);
      if (av < 15 && dz < 2 && S.dj < 0.4) ropa(S, dx > 4 ? 'kajV' : dx < -4 ? 'kajH' : 'kajF', 11);
      if (!S.grepp && ((S.dj < 0.45 && av < k.syn * stor * (1 + S.blod * 0.35)) || (S.dj >= 0.45 && av < 1.0))) { k.l = 'anfall'; k.t = 0; hand(S, 'anfall', { k: k, sida: dx }); }
    } else if (k.l === 'anfall') {
      fart = 2.95; ma = Math.atan2(dz, dx);
      if (S.dj > 0.55) { k.miss = (k.miss || 0) + dt; if (k.miss > 0.55) { k.l = 'letar'; k.t = 0; k.miss = 0; hand(S, 'tappad', { k: k }); } } else k.miss = 0;
      if (av < 1.35 && S.dj < 0.5 && !S.grepp) { k.l = 'biter'; k.t = 0; S.bett++; S.grepp = { k: k, t: 0, v: 0 }; skada(S, 0.1, 'kaj'); hand(S, 'grepp', { k: k }); ropa(S, 'grepp', 2); }
      if (k.t > 7) { k.l = 'letar'; k.t = 0; }
    } else if (k.l === 'biter') { k.x += (S.x + 0.9 * Math.cos(k.a + 3.14) - k.x) * Math.min(1, dt * 9); k.z += (S.z + 0.9 * Math.sin(k.a + 3.14) - k.z) * Math.min(1, dt * 9); k.y = -S.dj * 1.5; ma = k.a + dt * 1.1; if (!S.grepp || S.grepp.k !== k) { k.l = 'flyr'; k.t = 0; } }
    else if (k.l === 'letar') { fart = 0.8; ma = k.a + dt * 0.8; if (k.t > 3.2) { k.l = 'ligg'; k.t = 0; } }
    else if (k.l === 'flyr') { fart = 2.4; ma = Math.atan2(-dz, -dx); if (k.t > 5) { k.l = 'borta'; } }
    else if (k.l === 'borta') { k.y = -3; return; }
    var da = ma - k.a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; k.a += kl(da, -2.3 * dt, 2.3 * dt); k.v += (fart - k.v) * Math.min(1, dt * 2.5);
    if (k.l !== 'biter') { k.x += Math.cos(k.a) * k.v * dt; k.z += Math.sin(k.a) * k.v * dt; k.y += ((k.l === 'flyr' ? -1.6 : 0) - k.y) * Math.min(1, dt * 1.6); }
    if (k.z > -7) k.z = -7; if (k.z < -FL.L + 4) k.z = -FL.L + 4;
    S.sten.forEach(function (s) { var ex = k.x - s.x, ez = k.z - s.z, e = Math.hypot(ex, ez), m = s.r + 1; if (e < m && e > 0.001) { k.x = s.x + ex / e * m; k.z = s.z + ez / e * m; } });
  });
  // ── pirajerna ──
  S.iStim = 0;
  S.stim.forEach(function (s) {
    s.f += dt; if (s.skramd > 0) s.skramd -= dt;
    var dx = S.x - s.x, dz = S.z - s.z, av = Math.hypot(dx, dz) || 0.01, lukt = 6 + 20 * S.blod;
    if (av < 17 && dz < 3 && av > s.r) ropa(S, dx > 4 ? 'pirV' : dx < -4 ? 'pirH' : 'pirF', 13);
    var tx = s.hx + Math.sin(s.f * 0.21) * 3, tz = s.hz + Math.cos(s.f * 0.17) * 2, f = 0.7; s.jag = 0;
    if (av < s.r + lukt && S.blod > 0.12) { tx = S.x; tz = S.z; f = 0.75 + S.blod * 0.75; s.jag = 1; if (av > s.r + 2) ropa(S, 'blod', 16); }
    var mx = tx - s.x, mz = tz - s.z, ml = Math.hypot(mx, mz) || 1; if (ml > 0.1) { s.x += mx / ml * Math.min(f * dt, ml); s.z += mz / ml * Math.min(f * dt, ml); }
    if (av < s.r) { var k = (s.skramd > 0 ? 0.35 : 1) * (0.6 + 0.4 * (1 - av / s.r)); S.iStim = Math.max(S.iStim, k); skada(S, dt * 0.125 * k * (S.dj > 0.5 ? 1.2 : 1), 'pir'); if (!s.inne) { s.inne = true; hand(S, 'pirajer'); } } else s.inne = false;
  });
  // ── stockarna ──
  S.stockT -= dt; if (S.stockT <= 0 && S.stock.length < 4) { S.stockT = 5 + S.r() * 5; S.stock.push({ x: S.x - 26 - S.r() * 6, z: S.z - 1 - S.r() * 9, a: (S.r() - 0.5) * 1.2 + 1.57, l: 4 + S.r() * 2.4, t: 0, rop: false }); }
  S.stock = S.stock.filter(function (k) { return k.x < 60; });
  S.stock.forEach(function (k) {
    k.x += (FL.strom(S, k.x, k.z) * 1.05 + 1.1) * dt; k.a += dt * 0.03; k.t += dt;
    var dx = S.x - k.x, dz = S.z - k.z, ca = Math.cos(k.a), sa = Math.sin(k.a), u = kl(dx * ca + dz * sa, -k.l / 2, k.l / 2), av = Math.hypot(dx - u * ca, dz - u * sa);
    if (!k.rop && dx > 0 && dx < 11 && Math.abs(dz) < k.l * 0.7 + 1) { k.rop = true; ropa(S, 'stockV', 6); }
    if (av < 0.62 && S.dj < 0.45 && !k.slog && !S.grepp) { k.slog = true; skada(S, 0.13, 'stock'); S.vx += 2.2; hand(S, 'stock'); }
  });
  if (S.fas !== 'dod' && S.z <= -FL.L + 1.2) { S.fas = 'framme'; hand(S, 'framme'); }
};
})(typeof globalThis !== 'undefined' ? globalThis : this);
