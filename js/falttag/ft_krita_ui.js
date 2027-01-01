/* Fälttåget – kritan på skärmen: spelar prologen i helskärm med text och röst, och ritar
   stationen på slutskärmen. Finns det inspelat tal (ljud/tal) följer bilderna rösten,
   annars går de i lästakt. Mellanslag, högerpil eller ett tryck går vidare, Esc hoppar över. */
(function () {
'use strict';
var FT = window.FT, Kr = FT.Krita;
var q = location.search, TEST = /[?&]test=1/.test(q);
function lugnt() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function ljudPa() { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } }
function text(id) { if (id === 'krig_prolog_1') return FT.Krig.PROLOG_SLUT; var r = FT.TAL && FT.TAL.rad(id); return r ? Txt(r.text) : ''; }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function upplosning(B, H, dpr) { var px = Math.min(B, H * 1.6) * dpr; return Math.max(1, Math.min(2, px / 1480)); }

// Spelar ett manus: lista med { id, kam, kamP, tid, lang, gor(T, D) }
Kr.visa = function (manus, opt) {
  opt = opt || {};
  if (document.getElementById('krita')) return null;
  var lugn = opt.lugn == null ? lugnt() : opt.lugn, d = document.createElement('div'); d.id = 'krita'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', opt.namn || Txt('Prologen'));
  d.innerHTML = Txt('<canvas id="kt-duk" aria-hidden="true"></canvas><div id="kt-text" aria-live="polite"><p></p></div><div id="kt-topp"><button id="kt-ljud" class="kt-knapp"></button><button id="kt-over" class="kt-knapp">Hoppa över ›</button></div><div id="kt-tips">Tryck för att gå vidare</div><button id="kt-klar" class="knapp gron">{0}</button>', esc(opt.knapp || Txt('Börja kriget ›')));
  document.body.appendChild(d);
  function $(i) { return d.querySelector('#' + i); }
  var cv = $('kt-duk'), p = d.querySelector('#kt-text p'), L = Kr.ljud(ljudPa() && !opt.tyst); L.start();
  var B = innerWidth, H = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  var T = Kr.tavla(cv, { paneler: 3, res: opt.res || upplosning(B, H, dpr), lugn: lugn, ljud: L }), i = -1, slut = false, kt = 0, D = 0, rost = null, sist = 0, raf = 0, over = false;
  function matt() {
    B = innerWidth; H = innerHeight; T.portratt = H > B;
    var t = T.portratt ? Math.max(196, H * 0.27) : Math.max(92, Math.min(190, H * 0.2)), topp = T.portratt ? 58 : Math.min(40, H * 0.05);
    d.style.setProperty('--kt-h', Math.round(t) + 'px'); d.classList.toggle('smal', T.portratt);
    T.storlek(B, H, dpr, { x: 6, y: topp, b: B - 12, h: H - t - topp - (T.portratt ? 20 : 14) });
  }
  matt();
  function lage(r) { return T.portratt && r.kamP ? r.kamP : r.kam; }
  function langd(s) { return Math.max(4, s.length / 13.2 + 0.8); }
  function nasta() {
    if (slut) return;
    if (i >= 0) { var l = T.ljud; T.ljud = null; T.fardigt(); T.ljud = l; }
    i++; if (FT.Tal) FT.Tal.tyst();
    if (i >= manus.length) { klar(); return; }
    var r = manus[i], s = text(r.id); D = langd(s) * (r.lang || 1); kt = 0; rost = null;
    T.kamera(lage(r), i === 0, r.tid); r.gor(T, D);
    p.classList.remove('pa'); var har = i; setTimeout(function () { if (i !== har || slut) return; p.textContent = s; p.classList.add('pa'); }, i ? 260 : 700);
    if (i === 1) $('kt-tips').classList.add('bort');
    if (FT.Tal && !opt.tyst && FT.Tal.finnsNu(r.id)) { rost = 'talar'; var nr = i; setTimeout(function () { if (i !== nr || slut) return; FT.Tal.spela(r.id).then(function (ok) { if (i === nr) rost = ok ? 'klar' : null; }); }, i ? 300 : 900); }
    if (i === manus.length - 1) { $('kt-over').style.display = 'none'; }
  }
  function klar() { i = manus.length; var b = $('kt-klar'); b.classList.add('pa'); d.classList.add('klar'); try { b.focus({ preventScroll: true }); } catch (e) {} }
  function stang() {
    if (slut) return; slut = true; cancelAnimationFrame(raf); if (FT.Tal) FT.Tal.tyst(); L.stang();
    removeEventListener('resize', matt); removeEventListener('keydown', tangent, true);
    d.classList.add('ut'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, lugn || TEST ? 0 : 500);
    if (opt.klar) opt.klar(over);
  }
  function steg(dt) {
    T.steg(dt); if (i >= manus.length) return; kt += dt;
    var t = D + 1.1; if (rost === 'talar') return; if (rost === 'klar') t = Math.max(D * 0.86, kt - 0.001);
    if (kt >= t && (rost !== 'klar' || (D = 0, kt > 0.7))) nasta();
  }
  function ram(ts) { if (slut) return; raf = requestAnimationFrame(ram); var dt = sist ? Math.min(0.12, (ts - sist) / 1000) : 0.016; sist = ts; while (dt > 0) { steg(Math.min(0.034, dt)); dt -= 0.034; } T.bild(); }
  function vidare() { if (i < manus.length) nasta(); }
  function tangent(ev) {
    if (ev.key === 'Escape') { over = true; stang(); } else if (ev.key === ' ' || ev.key === 'ArrowRight' || ev.key === 'Enter') { if (ev.target && ev.target.tagName === 'BUTTON' && ev.key !== 'ArrowRight') return; vidare(); } else if (ev.key !== 'Tab') return; else return;
    ev.preventDefault(); ev.stopPropagation();
  }
  addEventListener('resize', matt); addEventListener('keydown', tangent, true);
  function ljudKnapp() { var b = $('kt-ljud'); b.textContent = L.pa ? '🔊' : '🔇'; b.setAttribute('aria-label', L.pa ? Txt('Stäng av ljudet') : Txt('Slå på ljudet')); } ljudKnapp();
  d.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); ev.stopPropagation();
    if (!b) return vidare();
    if (b.id === 'kt-over') { over = true; stang(); } else if (b.id === 'kt-klar') stang();
    else if (b.id === 'kt-ljud') { L.tyst(L.pa); try { localStorage.setItem('falttag_resa_ljud', L.pa ? 'pa' : 'av'); } catch (e) {} if (!L.pa && FT.Tal) FT.Tal.tyst(); ljudKnapp(); }
  });
  nasta();
  if (!opt.stega) raf = requestAnimationFrame(ram);
  return { T: T, steg: function (n, dt) { for (var k = 0; k < n; k++) steg(dt || 1 / 30); T.bild(); }, nr: function () { return i; }, nasta: nasta, stang: stang, tid: function () { return [kt, D]; }, ljud: L };
};
Kr.prolog = function (opt) { opt = opt || {}; opt.namn = Txt('Prologen'); return Kr.visa(Kr.PROLOG(), opt); };

// Stationen på slutskärmen: ritar sig själv en gång och ligger sedan kvar (röken fortsätter en stund)
Kr.slutbild = function (el, typ, opt) {
  opt = opt || {}; if (!Kr.STATION[typ] || !el) return null;
  el.innerHTML = '<canvas class="kt-slut" role="img"></canvas><p class="kt-under"></p>';
  var flicka = !!opt.flicka && typ === 'mildare', cv = el.querySelector('canvas'), s = typ === 'exil' ? Txt('Klassrummet är tomt. En bänk står kvar, och dörren står på glänt.') : text('slut_station_' + typ) + (flicka ? ' ' + text('slut_station_flickan') : ''), lugn = opt.lugn == null ? lugnt() : opt.lugn; cv.setAttribute('aria-label', (typ === 'exil' ? Txt('Kritteckning av ett klassrum. ') : Txt('Kritteckning av stationen i Asunción. ')) + s);
  var L = opt.tyst || !ljudPa() ? null : Kr.ljud(true); if (L) L.start();
  var T = Kr.tavla(cv, { paneler: 1, bar: true, res: 1.1, lugn: lugn, ljud: L }), dpr = Math.min(2, window.devicePixelRatio || 1);
  // På en smal skärm går bilden närmare, utom när skyltarna ute i kanterna ska få plats
  function matt() {
    var b = (el.clientWidth || 640) - 18, nara = b < 520 && typ !== 'bordet' && typ !== 'exil', k = nara ? { x: 235, y: 95, b: 1130, h: 900 } : { x: 0, y: 0, b: 1600, h: 1000 }, h = Math.round(b * k.h / k.b);
    cv.style.height = (h + 18) + 'px'; T.kamera(k, true); T.storlek(b, h, dpr, { x: 0, y: 0, b: b, h: h });
  }
  matt();
  if (typ !== 'exil') Kr.stationen(T, 0.2, 5.2, { vaska: typ !== 'historia' });
  Kr.STATION[typ](T, { flicka: flicka });
  el.querySelector('p').textContent = s;
  var sist = 0, stopp = false, tyst = false; addEventListener('resize', matt);
  function sluta() { stopp = true; removeEventListener('resize', matt); if (L) L.stang(); }
  function ram(ts) { if (stopp) return; if (!cv.isConnected) return sluta(); requestAnimationFrame(ram); if (T.tid > 9 && !tyst) { tyst = true; if (L) L.stang(); T.ljud = null; el.classList.add('klar'); } if (T.tid > 10 && ts - sist < 70) return; var dt = sist ? Math.min(0.12, (ts - sist) / 1000) : 0.016; sist = ts; while (dt > 0) { T.steg(Math.min(0.034, dt)); dt -= 0.034; } if (cv.getBoundingClientRect().bottom > 0) T.bild(); }
  if (!opt.stega) requestAnimationFrame(ram);
  return { T: T, steg: function (n, dt) { for (var k = 0; k < n; k++) T.steg(dt || 1 / 30); T.bild(); }, sluta: sluta };
};
})();
