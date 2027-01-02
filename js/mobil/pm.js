/* Paraguay 1864 för telefonen – startsidan och vägen från spel till spel (js/mobil/pm.js).
   Startsidan ligger i #pm. PM.stopp(id) visar ett spels egen sida, PM.kor(id) startar det, och när det är slut leder det vidare till nästa.
   Det som är spelat sparas i webbläsaren (pm_v1), så att den som kliver ur kan fortsätta hemma på samma telefon. */
(function () {
'use strict';
var PM = window.PM, FT = window.FT, NYCKEL = 'pm_v1', q = location.search, TEST = /[?&]test=1/.test(q);
document.documentElement.classList.add('pm');
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function $(id) { return document.getElementById(id); }
var L = { klara: {}, sist: null };
try { var sp = JSON.parse(localStorage.getItem(NYCKEL)); if (sp && sp.klara) L = sp; } catch (e) {}
function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(L)); } catch (e) {} }
// Anonym statistik till adminappen: hur långt ett besök kommer. klaraNu = hur många spel som spelats klart under besöket.
var klaraNu = 0;
// Den som kommer från bilderboken är redan räknad där.
var FRANBOK = /[?&]fran=bok/.test(q);
function steg(namn) { if (!TEST && !FRANBOK && window.Tratt) window.Tratt.steg(namn); }
function nyttBesok() { klaraNu = 0; if (!TEST && !FRANBOK && window.Tratt) { window.Tratt.start('pm'); steg('oppnad'); } }
nyttBesok();
function ljudPa() { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } }
// nästa spel som inte är spelat, i resans ordning efter det senaste
function nasta(efter) {
  var R = PM.RESA, i = R.indexOf(efter), k, id;
  for (k = 1; k <= R.length; k++) { id = R[(i + k) % R.length]; if (!L.klara[id] && id !== efter) return id; }
  return null;
}

// ═════════ Skärmen: helskärm, och telefonen får inte somna ═════════
var las = null, nu = null;      // nu = spelet som spelas
PM.vakna = function () {
  if (TEST) return;
  var d = document.documentElement;
  try { if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(rikta, function () {}); else rikta(); } catch (e) {}
  try { if (navigator.wakeLock && !las) navigator.wakeLock.request('screen').then(function (l) { las = l; l.addEventListener('release', function () { las = null; }); }, function () {}); } catch (e) {}
};
function rikta() {
  var o = screen.orientation, vill = nu && PM.STOPP[nu].ligg ? 'landscape' : 'portrait';
  try { if (o && o.lock && document.fullscreenElement) o.lock(vill).catch(function () {}); } catch (e) {}
}
function ligg(pa) { document.body.classList.toggle('pm-ligg', !!pa); $('pm-vrid').classList.toggle('syns', !!pa); }

// ═════════ Små bilder till det fingret ska göra ═════════
var P = 'fill="none" stroke="#f0d48a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"', HAND = '<path d="M20 42c-4-4-8-8-9-11-1-2 2-4 4-2l4 4V17c0-4 6-4 6 0v9c1-2 5-2 5 1 2-2 5-1 5 2 2-1 4 0 4 3v2c0 5-3 8-6 9z" ' + P + '/>';
var BILD = {
  tryck: HAND + '<path d="M13 14a10 10 0 0 1 18 0" ' + P + '/>',
  dra: HAND + '<path d="M3 9h12M3 9l4-4M3 9l4 4M43 9H31M43 9l-4-4M43 9l-4 4" ' + P + '/>',
  hall: HAND + '<circle cx="22" cy="14" r="10" ' + P + ' stroke-dasharray="4 5"/>',
  lyssna: '<path d="M7 18v10h7l9 8V10l-9 8zM29 17c3 4 3 8 0 12M34 11c6 7 6 17 0 24" ' + P + '/>',
  val: '<rect x="6" y="8" width="34" height="11" rx="4" ' + P + '/><rect x="6" y="27" width="34" height="11" rx="4" fill="#4a7a38" stroke="#9cc97f" stroke-width="2.6"/>',
  tid: '<circle cx="23" cy="25" r="15" ' + P + '/><path d="M23 16v9l6 5M19 4h8" ' + P + '/>'
};
PM.gor = function (id) {
  var g = PM.STOPP[id] && PM.STOPP[id].gor; if (!g) return '';
  return '<ul class="pm-gor">' + g.map(function (r) { return '<li><svg viewBox="0 0 46 46" aria-hidden="true">' + (BILD[r[0]] || BILD.tryck) + '</svg><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>';
};
PM.nuNamn = function () { return nu && PM.STOPP[nu] ? PM.STOPP[nu].namn : ''; };
PM.nuGor = function () { return nu ? PM.gor(nu) : ''; };
// Startkortet i ett moment som startas utan spelets egen sida
PM.startkort = function (def, e) { var s = PM.STOPP[nu] || {}; return '<h2>' + e(s.namn || def.titel) + '</h2><p>' + e(s.ett || (def.intro || [])[0] || '') + '</p>' + PM.nuGor(); };

// ═════════ Startsidan ═════════
function kort(id) {
  var s = PM.STOPP[id];
  return '<button class="pm-kort' + (L.klara[id] ? ' klar' : '') + '" data-stopp="' + id + '"><img src="bild/' + id + '.jpg" alt="" loading="lazy"><b>' + esc(s.namn) + '</b><span' + (s.vuxen ? ' class="pm-18"' : '') + '>' + esc(s.slag) + '</span><em>' + s.min + ' min</em></button>';
}
PM.hem = function () {
  nu = null; ligg(false); var m = $('pm-mellan'); if (m) m.remove(); if (FT.Tal) FT.Tal.tyst();
  var n = Object.keys(L.klara).length, id = n ? nasta(L.sist) : PM.RESA[0], s = id && PM.STOPP[id];
  $('pm').innerHTML = Txt('<header class="pm-hjalte"><div id="pm-sprak"></div><h1>Paraguay 1864</h1><p>Korta spel ur ett krig som få har hört talas om. Rösterna talar spanska, texten är svensk.</p></header><div class="pm-inne">{0}<div class="pm-ljudrad"><button class="pm-knapp mitt" data-a="ljud">{1}</button></div><button class="pm-knapp pm-bok" data-a="bok"><img src="bok/mini/k1.webp" alt="" width="64" height="64"><span>Bilderboken<small>Hela kriget som berättelse, med sju små spel</small></span></button><h2>Alla spel</h2><div class="pm-rutnat">{2}</div><p class="pm-fot">Kriget pågick 1864 till 1870, och Paraguay miste en stor del av sitt folk. Personerna i elitstyrkan är påhittade.</p><p class="pm-fot">Anonym statistik: sidan räknar bara hur långt man kommer och om man trycker på länken till Relationspiloten. Inga kakor, inget namn, inget klockslag.</p><div class="pm-lankar">{3}{4}</div></div>', s ? '<button class="pm-knapp gron stor" data-a="spela" data-id="' + id + '">' + (n ? Txt('Fortsätt') : Txt('Spela')) + '<small>' + esc(s.namn) + ', ' + s.min + ' min</small></button>' : Txt('<p class="pm-alla">Du har spelat allihop. Välj en favorit och slå dig själv.</p>'), ljudPa() ? Txt('🔊 Ljudet är på') : Txt('🔇 Ljudet är av'), PM.LISTA.map(kort).join(''), navigator.share ? Txt('<button class="pm-lank" data-a="dela">Skicka länken till mig själv</button>') : '', n ? Txt('<button class="pm-lank" data-a="ny">Ny spelare, börja om</button>') : '');
  $('pm-sprak').appendChild(window.Sprak.flaggor());
  $('pm').style.display = ''; scrollTo(0, 0);
};
$('pm').addEventListener('click', function (ev) {
  var b = ev.target.closest('button'), a; if (!b) return; a = b.dataset.a;
  if (a === 'ljud') { try { localStorage.setItem('falttag_resa_ljud', ljudPa() ? 'av' : 'pa'); } catch (e) {} b.textContent = ljudPa() ? Txt('🔊 Ljudet är på') : Txt('🔇 Ljudet är av'); return; }
  if (a === 'bok') { location.href = './'; return; }
  if (a === 'dela') { try { navigator.share({ title: 'Paraguay 1864', url: location.href.split('?')[0] }).catch(function () {}); } catch (e) {} return; }
  PM.vakna();
  if (a === 'ny') { L = { klara: {}, sist: null }; spara(); try { localStorage.removeItem('pm_betyg'); } catch (e) {} nyttBesok(); PM.hem(); } else PM.stopp(a === 'spela' ? b.dataset.id : b.dataset.stopp);
});

// ═════════ Ett spels egen sida: bild, en mening, vad fingret gör, Spela ═════════
PM.stopp = function (id, efter) {      // efter = spelet man just har spelat klart
  var g = $('pm-mellan'); if (g) g.remove(); ligg(false); nu = null; bak();
  var d = document.createElement('div'), s = PM.STOPP[id], I = PM.INTRO[id]; d.id = 'pm-mellan'; d.setAttribute('role', 'dialog');
  if (!s) d.innerHTML = Txt('<div class="pm-bild" style="background-image:url(bild/duellen.jpg)"></div><div class="pm-ner"><h2>Det var alla</h2><p>Tack för sällskapet genom Paraguay. Vill du spela något en gång till finns allt kvar på startsidan.</p><button class="pm-knapp gron mitt" data-a="hem">Till startsidan</button></div>');
  else d.innerHTML = Txt('<div class="pm-bild" style="background-image:url(bild/{0}.jpg)"></div><div class="pm-ner"><p class="pm-stopp">{1}, {2} min</p><h2>{3}</h2><p class="pm-ett" aria-live="polite">{4}</p>{5}<button class="pm-knapp gron mitt" data-a="spela">{6}</button><div class="pm-tva">{7}<button class="pm-knapp" data-a="hem">Alla spel</button></div></div>', id, esc(s.slag), s.min, esc(s.namn), esc(s.ett), PM.gor(id), s.vuxen ? Txt('Jag är över 18, spela') : Txt('Spela'), I ? Txt('<button class="pm-knapp" data-a="beratta">Berätta först</button>') : '');
  if (s) steg('valde');
  // Rutan om Relationspiloten: efter lögnarspelet, där den tar betygets plats, och på sidan när allt är spelat. Aldrig efter död och sorg.
  var tips = window.RpRuta && efter && (!s ? Txt('Du har fäktats med ord och letat efter en lögnare. Hur lätt är du själv att läsa?') : efter === 'logn' ? Txt('Tre rådgivare och en lögnare. Hur lätt är du själv att läsa?') : '');
  var betyg = efter && !(tips && s) && window.Betyg && window.Betyg.ruta({ spel: 'pm', rubrik: Txt('Vad ger du spelen hittills?'), nyckel: 'pm_betyg' });
  if (betyg) d.querySelector('.pm-ner').appendChild(betyg);
  if (tips) d.querySelector('.pm-ner').appendChild(window.RpRuta({ text: tips, steg: steg, knapp: 'pm-knapp mitt', lugn: 'pm-knapp mitt' }));
  document.body.appendChild(d); $('pm').style.display = 'none';
  d.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'), a = b && b.dataset.a;
    if (d.classList.contains('berattar') && a !== 'spela') { berNasta(); return; } if (!b) return; PM.vakna();
    if (a === 'spela') PM.kor(id); else if (a === 'beratta') { d.classList.add('berattar'); d.querySelector('[data-a=spela]').textContent = Txt('Spela nu'); ber = -1; berNasta(); } else PM.hem();
  });
  // Bakgrunden, inläst: ett stycke i taget i takt med rösten. Ett tryck går vidare, och efter sista stycket börjar spelet.
  var ber = -1;
  function berNasta() {
    ber++; if (FT.Tal) FT.Tal.tyst(); if (!d.isConnected) return; if (ber >= I.length) return PM.kor(id);
    var p = d.querySelector('.pm-ett'), har = ber; p.textContent = I[ber][1];
    if (FT.Tal) FT.Tal.spela(I[ber][0]).then(function (ok) { if (ok && har === ber && d.isConnected) setTimeout(function () { if (har === ber && d.isConnected) berNasta(); }, 500); });
  }
  // spelets filer hämtas medan spelaren läser
  if (s && s.typ === 'mo') setTimeout(function () { FT.Mo.ladda(s.spel || id).catch(function () {}); }, 300);
  else if (s && (s.typ === 'av' || s.typ === 'match')) setTimeout(function () { if (window.AV) AV.ladda(function () {}).catch(function () {}); }, 300);
};
function klar(res) {
  var id = nu; nu = null; ligg(false); if (!id) return PM.hem();
  if (res) { L.klara[id] = 1; L.sist = id; spara(); klaraNu++; if (klaraNu === 1 || klaraNu === 2 || klaraNu === 4) steg('klar_' + klaraNu); PM.stopp(nasta(id), id); } else PM.hem();
}
PM.klar = klar;
PM.nastaText = function () { var n = nu && nasta(nu); return n ? Txt('Nästa: {0} ›', PM.STOPP[n].namn) : Txt('Vidare ›'); };
function krig() {
  return { mot: { egen: 0, fiende: -1 }, tunn: 1, sp: { teknik: 3, dipl: 5, folk: 3 }, flag: {}, res: {}, lage: 0, tek: {}, arg: [], elit: { niva: { rojas: 3, villalba: 3, bloom: 3, gomez: 3, takeda: 3 }, skadad: null, saker: [], xp: {} }, upp: {}, val: {} };
}
PM.kor = function (id) {
  var s = PM.STOPP[id]; if (!s) return PM.hem();
  nu = id; steg('valde'); steg('start'); var m = $('pm-mellan'); if (m) m.remove(); if (FT.Tal) FT.Tal.tyst(); $('pm').style.display = 'none'; ligg(s.ligg); rikta(); bak();
  if (s.typ === 'prolog') FT.Krita.prolog({ knapp: Txt('Vidare ›'), klar: function () { klar({}); } });
  else if (s.typ === 'sida') { L.sist = id; spara(); location.href = s.url; }
  else if (s.typ === 'jakt') FT.Jakt.starta(klar);
  else if (s.typ === 'av') AV.starta({ fritt: true, bara: 'flod', klar: function (r) { klar(r); } });
  else if (s.typ === 'match') AV.starta({ fritt: true, strid: true, hjalte: 'bloom', ovning: PM.MATCH, titel: s.namn, klar: function (r) { klar(r); } });
  else {
    var o = { fritt: true, krig: krig(), direkt: true, knapp: PM.nastaText(), lamnaText: Txt('Alla spel'), klar: function (r) { if (r) klar(r); else { nu = null; ligg(false); PM.hem(); } } };
    if (s.extra) for (var k in s.extra) o[k] = s.extra[k];
    FT.Mo.starta(s.spel || id, o);
  }
};
// ═════════ Telefonens bakåtknapp: paus i ett spel, startsidan annars. Den får aldrig kasta ut spelaren. ═════════
var lagd = false;
function bak() { if (lagd || TEST) return; try { history.pushState({ pm: 1 }, ''); lagd = true; } catch (e) {} }
addEventListener('popstate', function () {
  lagd = false;
  if (nu) { bak(); var p = document.querySelector('#mo [data-mo=paus], #av-paus'); if (p && !document.querySelector('.mo-lager')) p.click(); else if (nu === 'jakt') { $('j-ut').click(); } }
  else if ($('pm-mellan')) PM.hem();
});
var d = /[?&]spel=([a-z_]+)/.exec(q); PM.hem(); if (d && PM.STOPP[d[1]]) { if (/[?&]direkt=1/.test(q)) PM.kor(d[1]); else PM.stopp(d[1]); }
})();
