/* Fälttåget – spelar upp tal från ljud/tal/. Vilka repliker som har en ljudfil står i
   ljud/tal/manifest.json, som tts/gor_tal.py skriver. Saknas manifestet händer ingenting,
   så spelet fungerar likadant innan rösterna är gjorda.
   Knappar: FT.Tal.knapp(id) ger en dold "Läs upp"-knapp, FT.Tal.visaKnappar(rot) visar de
   knappar vars ljud finns. */
(function () {
'use strict';
var FT = window.FT = window.FT || {}, T = FT.Tal = {};
var q = location.search, TEST = /[?&]test=1/.test(q) && !/[?&]tal=1/.test(q);
var MAPP = 'ljud/tal/', sist = {}, aktiv = null, aktivId = null, foljdNu = null, lyss = [];
var manifest = null;
var laddat = TEST ? Promise.resolve({}) : fetch(MAPP + 'manifest.json', { cache: 'no-cache' })
  .then(function (r) { return r.ok ? r.json() : {}; })
  .catch(function () { return {}; })
  .then(function (m) { manifest = (m && m.rader) || {}; return manifest; });
function ljudPa() { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } }
function fil(id) { var r = manifest && manifest[id]; return r ? MAPP + (r.fil || (id + '.mp3')) : null; }
function meddela() { if (window.LJUD) window.LJUD.rost(!!aktivId); lyss.forEach(function (f) { try { f(aktivId); } catch (e) {} }); }
T.klar = laddat;
T.finns = function (id) { return laddat.then(function () { return !!fil(id); }); };
T.finnsNu = function (id) { return !!fil(id); };
T.spelar = function () { return aktivId; };
T.lyssna = function (f) { lyss.push(f); };
T.tyst = function () {
  if (foljdNu) { foljdNu.stopp = true; foljdNu = null; }
  if (aktiv) { try { aktiv.pause(); } catch (e) {} aktiv = null; }
  if (aktivId) { aktivId = null; meddela(); }
};
// Spela en replik. opt.vanta = minsta antal sekunder innan samma replik får spelas igen,
// opt.avbryt = tysta det som spelas nu, opt.inteOver = hoppa över om något redan spelas.
T.spela = function (id, opt) {
  opt = opt || {};
  return laddat.then(function () {
    var src = fil(id);
    if (!src || !ljudPa()) return false;
    var nu = Date.now() / 1000;
    if (opt.vanta && sist[id] && nu - sist[id] < opt.vanta) return false;
    if (aktiv && opt.inteOver) return false;
    sist[id] = nu;
    if (aktiv) { try { aktiv.pause(); } catch (e) {} }
    return new Promise(function (ok) {
      var a = new Audio(src), klar = false;
      function slut(v) { if (klar) return; klar = true; if (aktiv === a) { aktiv = null; aktivId = null; meddela(); } ok(v); }
      a.volume = opt.volym != null ? opt.volym : 1;
      aktiv = a; aktivId = id; meddela();
      a.onended = function () { slut(true); }; a.onerror = function () { slut(false); }; a.onpause = function () { if (!a.ended) slut(false); };
      a.play().catch(function () { slut(false); });
    });
  });
};
// Spela flera repliker i följd. vid(i, id) anropas när replik i börjar.
T.foljd = function (ids, vid) {
  T.tyst();
  var f = { stopp: false }; foljdNu = f;
  var i = 0;
  function nasta() {
    if (f.stopp || i >= ids.length) { if (foljdNu === f) foljdNu = null; return Promise.resolve(!f.stopp); }
    if (f.senast && f.senast[ids[i]] < Date.now()) { delete f.senast[ids[i]]; i++; return nasta(); }      // väntade för länge i kön: spelet har gått vidare
    if (vid) vid(i, ids[i]);
    return T.spela(ids[i]).then(function (ok) { if (!ok) f.stopp = true; i++; return new Promise(function (r) { setTimeout(r, 380); }); }).then(nasta);
  }
  f.klar = nasta();
  return f;
};
// En kö: repliker som läggs till medan något ur kön spelas kommer efteråt i stället för att avbryta.
var ko = null;
// farsk = så många sekunder en replik får vänta i kön innan den hoppas över (för moment som går i realtid).
T.ko = function (ids, farsk) {
  ids = (ids || []).filter(function (id) { return !!fil(id); }); if (!ids.length) return;
  if (ko && foljdNu === ko.f && !ko.f.stopp) { ids.forEach(function (id) { ko.ids.push(id); if (farsk) (ko.f.senast = ko.f.senast || {})[id] = Date.now() + farsk * 1000; }); return; }
  var lista = ids.slice(); ko = { ids: lista, f: T.foljd(lista) };
};
// Läs upp en rad som spelet visar, om den finns inspelad. Texten slås upp i ljud/tal/textindex.json.
var index = null, indexLaddas = null;
function norm(t) { return String(t).toLowerCase().replace(/[^a-z0-9åäöéñáíóúü]/g, ''); }
T.index = function () { return indexLaddas || (indexLaddas = fetch(MAPP + 'textindex.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (j) { index = window.Sprak && Sprak.kod !== 'sv' ? oversattIndex(j) : j; return j; })); };
// Ljudfilerna är märkta med den svenska texten. När spelet visas på ett annat språk byggs registret om med hjälp av
// språktabellen: varje svensk text som är inspelad, eller som innehåller inspelade meningar, pekar ut rösten även översatt.
function utanRoll(t) { return String(t).replace(/^[A-Z]:\s*/, ''); }
function citat(t) { return (String(t).match(/"([^"]*)"/g) || []).map(function (x) { return x.slice(1, -1); }); }
function oversattIndex(j) {
  var ut = {}, langa = Object.keys(j).filter(function (k) { return k.length >= 16; });
  function para(sv, ov) {
    sv = sv.replace(/\{\d+\}/g, ' '); ov = ov.replace(/\{\d+\}/g, ' ');
    var a = norm(sv), b = norm(ov); if (!a || !b || ut[b]) return; if (j[a]) { ut[b] = j[a]; return; }
    // inspelade meningar inne i ett längre stycke: samma meningar i översättningen, om de är lika många
    var A = sv.match(/[^.!?…]+[.!?…]+["”»]?\s*/g) || [], B = ov.match(/[^.!?…]+[.!?…]+["”»]?\s*/g) || [], traff = false, x, y;
    if (A.length > 1 && A.length === B.length) for (x = 0; x < A.length; x++) for (y = A.length; y > x; y--) {
      var n = norm(A.slice(x, y).join('')), m = norm(B.slice(x, y).join('')); if (j[n] && m) { if (!ut[m]) ut[m] = j[n]; traff = true; break; }
    }
    if (traff) return;
    var lang = null; langa.forEach(function (k) { if (a.indexOf(k) >= 0 && (!lang || k.length > lang.length)) lang = k; }); if (lang) ut[b] = j[lang];
  }
  Sprak.alla().forEach(function (r) { para(utanRoll(r[0]), utanRoll(r[1])); var p = citat(r[0]), q = citat(r[1]); if (p.length && p.length === q.length) p.forEach(function (x, i) { para(x, q[i]); }); });
  return ut;
}
T.idFor = function (text) { return index ? index[norm(text)] || null : null; };
// Ett stycke som är hopsatt av flera inspelade meningar: hitta dem som ingår, i den ordning de står.
var nycklar = null;
T.idsFor = function (text) {
  if (!index) return [];
  var n = norm(text), hel = index[n]; if (hel) return [hel];
  if (!nycklar) nycklar = Object.keys(index).filter(function (k) { return k.length >= 16; }).sort(function (a, b) { return b.length - a.length; });
  var tagna = [], ut = [];
  nycklar.forEach(function (k) { var i = n.indexOf(k); if (i < 0) return; if (tagna.some(function (t) { return i < t[1] && i + k.length > t[0]; })) return; tagna.push([i, i + k.length]); ut.push([i, index[k]]); });
  return ut.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
};
// opt.citat: läs bara det som står inom citattecken (repliken, inte berättaren runt omkring)
T.sagText = function (text, opt) {
  if (!text || !ljudPa()) return;
  var t = String(text); if (opt && opt.citat) { var c = (t.match(/"([^"]*)"/g) || []).map(function (x) { return x.slice(1, -1); }).join(' '); if (!c) return; t = c; }
  Promise.all([laddat, T.index()]).then(function () { T.ko(T.idsFor(t).filter(fil), opt && opt.farsk); });
};
// Flera stycken i följd. Bara de som finns inspelade läses, och det som redan spelas avbryts.
T.sagFlera = function (texter) {
  if (!texter || !texter.length || !ljudPa()) return;
  Promise.all([laddat, T.index()]).then(function () { var ids = []; texter.forEach(function (t) { T.idsFor(t).forEach(function (id) { if (fil(id)) ids.push(id); }); }); if (ids.length) { T.tyst(); T.ko(ids); } });
};
T.knapp = function (id, text) { return '<button class="tal-knapp" data-tal="' + id + '" style="display:none">🔊 ' + (text || Txt('Läs upp')) + '</button>'; };
T.visaKnappar = function (rot) {
  laddat.then(function () {
    (rot || document).querySelectorAll('[data-tal]').forEach(function (b) { b.style.display = fil(b.getAttribute('data-tal')) ? '' : 'none'; });
  });
};
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-tal]'); if (!b) return;
  ev.stopPropagation();
  var id = b.getAttribute('data-tal');
  if (aktivId === id) T.tyst(); else T.spela(id, { avbryt: true });
}, true);
T.lyssna(function (id) {
  document.querySelectorAll('[data-tal]').forEach(function (b) { var pa = b.getAttribute('data-tal') === id; b.classList.toggle('pa', pa); b.textContent = pa ? Txt('⏹ Tyst') : Txt('🔊 Läs upp'); });
});
})();
