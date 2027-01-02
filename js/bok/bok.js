/* Medan vi väntar på tåget – boken: bladen, rösten, innehållet och sista bladet.
   Sidorna står i bok_data.js, texterna i text_<språk>.js, småspelen i bok_spel.js och bok_spel2.js, ljuden i bok_ljud.js. */
(function () {
'use strict';
var BOK = window.BOK, T = BOK.T, U = BOK.U, SID = BOK.SIDOR, KOD = Sprak.kod, NYCKEL = 'bok_v1', q = location.search, TEST = /[?&]test=1/.test(q);
var $ = function (id) { return document.getElementById(id); }, rot = $('bok'), rad, tag, blad = null, i = -1, bytT = 0, oppen = false, lager = null, spelar = false;
var L = { i: 0, res: {}, rals: null, sett: 0 }; try { var s0 = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); for (var k0 in s0) L[k0] = s0[k0]; } catch (e) {}
if (!(L.i >= 0 && L.i < SID.length)) L.i = 0;
var rost = true; try { rost = localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) {}
function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(L)); } catch (e) {} }
function el(t, k, x) { var e = document.createElement(t); if (k) e.className = k; if (x !== undefined) e.textContent = x; return e; }
function kn(k, x, f) { var b = el('button', k, x); b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); f(e); }); return b; }
function steg(n) { if (!TEST && window.Tratt) Tratt.steg(n); }
var spar_data = navigator.connection && navigator.connection.saveData;
// Franskans luft före ; : ! ? och innanför « » får inte bli en ny rad. Lika många tecken, så röstens tider stämmer.
function luft(s) { return s.replace(/ ([;:!?»–])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
var IKON = {
  fram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" aria-hidden="true"><path d="M8 3.5 17 12l-9 8.5"/></svg>', bak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" aria-hidden="true"><path d="M16 3.5 7 12l9 8.5"/></svg>',
  inne: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="M3 5.5h18M3 12h18M3 18.5h12"/></svg>', stang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20"/></svg>',
  ljud: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9h4l6-5.5v17L6 15H2z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="M15.5 8.2c1.7 2 1.7 5.6 0 7.6M18.6 5.2c3.4 3.6 3.4 10 0 13.6"/></svg>', tyst: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9h4l6-5.5v17L6 15H2z"/><path fill="none" stroke="currentColor" stroke-width="2.6" d="m15 9 6.5 6.5M21.5 9 15 15.5"/></svg>',
  tag: '<svg viewBox="0 0 34 24" aria-hidden="true"><path fill="#9c3526" d="M2 7h9v11H2z"/><path fill="#1c1714" d="M1 5h11v2.4H1zM11 11h15v7H11zM22.5 3h4l-1 8h-2zM3 21.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0zM12 21.5a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 0 1-5.2 0zM20 21.5a2.6 2.6 0 1 1 5.2 0 2.6 2.6 0 0 1-5.2 0zM26 18l5.5 3.6H24zM2 17h25v2H2z"/><path fill="#efe5cf" d="M4 9h5v4H4z"/><path fill="#c98f3c" d="M15 8.5h3.4V11H15z"/></svg>'
};
// Märkena, snidade: ett öga, ett brev och ett öra
var MARK = {
  oga: '<svg viewBox="0 0 34 24" aria-hidden="true"><path fill="#1c1714" d="M1 12.5C7 3 27 3 33 12.5 27 22 7 22 1 12.5z"/><path fill="#efe5cf" d="M6 12.5c5-5.6 17-5.6 22 0-5 5.6-17 5.6-22 0z"/><circle cx="17" cy="12.3" r="4.9" fill="#3f6273"/><circle cx="17" cy="12.3" r="2.2" fill="#1c1714"/><path stroke="#1c1714" stroke-width="1.8" d="M5 5.5 7.5 8M11 2l1.3 3.2M17 .8V4M23 2l-1.3 3.2M29 5.5 26.5 8"/></svg>',
  brev: '<svg viewBox="0 0 34 24" aria-hidden="true"><path fill="#1c1714" d="M2 2h30v20H2z"/><path fill="#efe5cf" d="M4.4 4.4h25.2v15.2H4.4z"/><path fill="none" stroke="#1c1714" stroke-width="2" d="m4 4.5 13 9.5 13-9.5M4 19.6l9-8M30 19.6l-9-8"/><circle cx="17" cy="14" r="3.3" fill="#9c3526"/></svg>',
  ora: '<svg viewBox="0 0 34 24" aria-hidden="true"><path fill="#1c1714" d="M17 .6c6.2 0 9.6 4.2 9.6 8.9 0 4.7-3.8 5.8-5.2 9.4-1 2.7-2.7 4.5-5.4 4.5-3 0-5-2-5-4.800V9.500C8 4.8 11 .6 17 .6z"/><path fill="none" stroke="#efe5cf" stroke-width="1.9" stroke-linecap="round" d="M11.5 11V9.200c0-3.2 2.2-5.4 5.4-5.400s6 2.3 6 5.5-2.7 4-4.2 7.2"/><path fill="none" stroke="#efe5cf" stroke-width="1.9" stroke-linecap="round" d="M14.5 10.800c0-2 .9-3.4 2.6-3.400s2.6 1.2 2.4 2.800c-.2 1.8-2.4 2-2.6 4.3"/></svg>'
};

// ═════════ Rösten ═════════
var ljud = new Audio(), hamtat = {}, lasNu = null, lasram = 0; ljud.preload = 'auto';
function fil(k) { return 'bok/rost/' + KOD + '/' + k.replace(/[:.]/g, '_') + '.mp3'; }
window.Rost = {
  las: function (k, o) {
    Rost.tyst(); o = o || {}; lasNu = { k: k, o: o }; if (!rost) { if (o.utan) o.utan(); return; }
    var j = lasNu; ljud.src = hamtat[k] || fil(k); var p = ljud.play(); if (p && p.catch) p.catch(function () { if (lasNu === j && o.utan) o.utan(); });
  },
  tyst: function () { lasNu = null; cancelAnimationFrame(lasram); if (!ljud.paused) ljud.pause(); if (window.LJUD) LJUD.rost(false); },
  hamta: function (k) { if (!rost || hamtat[k] || spar_data || location.protocol === 'file:') return; hamtat[k] = ''; fetch(fil(k)).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { if (b) hamtat[k] = URL.createObjectURL(b); else delete hamtat[k]; }).catch(function () { delete hamtat[k]; }); },
  nu: function () { return lasNu && lasNu.k; }
};
ljud.addEventListener('playing', function () { LJUD.rost(true); var j = lasNu; if (!j || !j.o.tid) return; cancelAnimationFrame(lasram); (function varv() { if (lasNu !== j) return; lasram = requestAnimationFrame(varv); j.o.tid(ljud.currentTime); })(); });
ljud.addEventListener('ended', function () { LJUD.rost(false); cancelAnimationFrame(lasram); var j = lasNu; if (j && j.o.slut) j.o.slut(); });
ljud.addEventListener('error', function () { var j = lasNu; if (j && ljud.src && j.o.utan) j.o.utan(); });

// ═════════ Ett blad ═════════
function nyckel(s) { if (!s.v) return s.id; var r = L.res[s.v] || 'o', k = s.id + ':' + r; return T[k] !== undefined ? k : s.id; }
function bildfil(s) { return s.typ === 'spel' ? 'bok/spel/' + s.bild + '.webp' : 'bok/bild/' + (s.bild || s.id) + '.webp'; }
function forhall(s) { return s.rals ? 900 / 1140 : s.id === 's02' ? 900 / 620 : s.typ === 'spel' ? 900 / 1000 : 900 / 960; }
function ralsbild(c, lucka) { var g = c.getContext('2d'), b = BokSpel.bild('g_rals'), P = L.rals && L.res.rals ? L.rals : BOK.RALS(), r = BokSpel.rit; c.width = 900; c.height = 1140; function rita() { g.setTransform(1, 0, 0, 1, 0, -108); g.drawImage(b, 0, 0, 900, 1300); r.rals(g, P, lucka); r.orter(g, lucka ? 0 : 2); if (!lucka) r.tag(g, P, P.length - 1.2, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillRect(9, 9, 882, 1122); g.globalCompositeOperation = 'source-over'; } if (BokSpel.klar(b)) rita(); else b.addEventListener('load', rita); var lo = BokSpel.bild('g_lok'), va = BokSpel.bild('g_vagn'); if (!lucka) [lo, va].forEach(function (x) { if (!BokSpel.klar(x)) x.addEventListener('load', function () { if (BokSpel.klar(b)) rita(); }); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (BokSpel.klar(b)) rita(); }); }
function stycken(p, k, utan) {      // texten delad där rösten andas, så att raden som läses kan markeras
  var s = luft(utan || T[k]), R = BOK.R[k], ut = [], n = 0; if (R) R[1].forEach(function (d) { if (d[1] > n) p.appendChild(document.createTextNode(s.slice(n, d[1]))); var e = el('span', '', s.slice(d[1], d[2])); ut.push([d[0], e]); p.appendChild(e); n = d[2]; });
  if (n < s.length) p.appendChild(document.createTextNode(s.slice(n))); return ut;
}
function byggBlad(n) {
  var s = SID[n], b = el('section', 'blad'), k = nyckel(s); b.dataset.typ = s.typ || 'sida'; b.dataset.id = s.id; b.S = s;
  if (s.typ === 'sant') { byggSant(b); return b; }
  var ram = el('div', 'bild'), und = el('div', 'under'); b.ram = ram; b.und = und;
  if (s.rals) { var c = el('canvas'); ralsbild(c, s.rals === 2); ram.appendChild(c); }
  else { var im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = bildfil(s); im.draggable = false; if (s.typ === 'spel') { im.style.objectFit = 'cover'; im.style.objectPosition = s.spel === 'rals' ? '50% 60%' : s.spel === 'band' ? '50% 70%' : '50% 75%'; } if (s.typ !== 'tryck') ram.appendChild(im); else b.im = im; }
  if (s.typ === 'tryck') byggTryck(b);
  if (s.film && !spar_data && !matchMedia('(prefers-reduced-motion: reduce)').matches) { var v = el('video'); v.muted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.loop = s.id !== 's44'; v.preload = 'auto'; v.src = 'bok/film/' + s.id + '.mp4'; v.addEventListener('playing', function () { v.classList.add('gar'); }); ram.appendChild(v); b.film = v; if (s.id === 's44') { im.style.visibility = 'hidden'; var vis = function () { if (!v.classList.contains('gar')) im.style.visibility = ''; }; v.addEventListener('error', vis); setTimeout(vis, 3500); } }      // stillbilden är tågets sista ruta, så den får inte synas först
  if (s.kap !== undefined) { var h = el('h2', 'rub'); if (s.kap) h.appendChild(el('small', '', U.kapitel.replace('{0}', s.kap))); h.appendChild(document.createTextNode(T['k' + s.kap])); und.appendChild(h); }
  if (s.m) { var m = el('div', 'mk'); m.innerHTML = MARK[s.m]; m.appendChild(el('span', '', U['m_' + s.m])); und.appendChild(m); }
  if (s.typ === 'tom') { ram.setAttribute('role', 'img'); ram.setAttribute('aria-label', U.tyst); }
  else { var p = el('p', 'txt'); b.bitar = stycken(p, k); und.appendChild(p); b.p = p; }
  if (s.typ === 'spel') { var r = el('div', 'spelknappar'); r.appendChild(kn('knapp', U.dintur, function () { spela(s); })); r.appendChild(kn('lank', U.hoppa, function () { ga(1); })); und.appendChild(r); ram.addEventListener('click', function (e) { e.stopPropagation(); if (performance.now() - bytT > 400) spela(s); }); ram.style.cursor = 'pointer'; }
  b.appendChild(ram); b.appendChild(und); return b;
}
// Störst möjliga text som ändå lämnar bilden minst 92 procent av bredden. Annars får bilden krympa lite.
function passa(b) {
  if (!b || !b.ram) return; var s = b.S, f = forhall(s), cs = getComputedStyle(b), W = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), ligg = innerWidth > innerHeight, st, h, w, p = b.und, bredd;
  if (ligg) { h = H; w = Math.min(h * f, W * .56); h = w / f; b.ram.style.width = Math.floor(w) + 'px'; b.ram.style.height = Math.floor(h) + 'px'; for (st = innerHeight > 620 ? 25 : 21; st > 15; st--) { p.style.fontSize = st + 'px'; if (p.scrollHeight <= H) break; } return; }
  if (s.typ === 'tom') { w = Math.min(W, H * f); b.ram.style.width = w + 'px'; b.ram.style.height = w / f + 'px'; b.style.justifyContent = 'center'; p.style.display = 'none'; return; }
  p.style.flex = 'none'; for (st = innerWidth > 600 ? 26 : 22; st >= 16; st--) { p.style.fontSize = st + 'px'; h = H - p.offsetHeight - 4; w = Math.min(W, h * f); bredd = w / W; if (bredd >= .985 || st === 16 || (bredd >= .9 && st <= 20) || (bredd >= .82 && st <= 18)) break; }
  p.style.flex = ''; b.ram.style.width = Math.floor(w) + 'px'; b.ram.style.height = Math.floor(w / f) + 'px';
}

// ═════════ Bläddra ═════════
function visa(n, rikt) {
  n = Math.max(0, Math.min(SID.length - 1, n)); var gammal = blad, ny = byggBlad(n); Rost.tyst(); i = n; L.i = n; if (n > L.sett) L.sett = n; spara(); bytT = performance.now();
  if (rikt < 0 && gammal) { ny.classList.add('bak'); rot.insertBefore(ny, $('rad')); } else rot.insertBefore(ny, gammal || $('rad'));
  passa(ny); if (gammal) { if (rikt >= 0) gammal.classList.add('fram'); if (gammal.film) gammal.film.pause(); setTimeout(function () { gammal.remove(); ny.classList.remove('bak'); if (gammal.film) { gammal.film.removeAttribute('src'); gammal.film.load(); } }, 680); Ljud.en('blad', .16); } blad = ny;
  var s = SID[n], f = $('b-fram'); f.classList.remove('redo'); f.disabled = n === SID.length - 1; $('b-bak').disabled = false; f.style.visibility = s.typ === 'spel' ? 'hidden' : ''; tag.style.left = (n / (SID.length - 1) * 100) + '%';
  Ljud.scen(s.ljud || ''); Ljud.musik(s.musik ? 'tema' : null, 0, s.musik); if (s.en) s.en.split(' ').forEach(function (x) { x = x.split(':'); var j = n; setTimeout(function () { if (i === j && !spelar) Ljud.en(x[0], +x[1]); }, 500 + (+x[2] || 0) * 1000); });
  if (ny.film) { var p = ny.film.play(); if (p && p.catch) p.catch(function () {}); }
  setTimeout(function () { if (i === n && !spelar && !lager) las(); }, gammal ? 620 : 250); forbered(n + 1); forbered(n + 2);
}
function las() {
  var b = blad, s = b.S, redo = function () { if (blad === b && !(s.typ === 'tryck' && b.k !== 's22') && !$('b-fram').disabled) $('b-fram').classList.add('redo'); }; if (s.typ === 'tom') { setTimeout(redo, 6000); return; } if (s.typ === 'sant') return;
  var sist = null, B = b.bitar; Rost.las(b.k || nyckel(s), { tid: function (t) { var nu = null; B.forEach(function (x) { if (t >= x[0] - .06) nu = x[1]; }); if (nu !== sist) { if (sist) sist.classList.remove('nu'); if (nu) nu.classList.add('nu'); sist = nu; } }, slut: function () { if (sist) sist.classList.remove('nu'); redo(); }, utan: function () { setTimeout(redo, 2600); } });
}
function forbered(n) { var s = SID[n]; if (!s) return; if (s.typ !== 'sant') { if (!s.rals) new Image().src = bildfil(s); else ['g_rals', 'g_lok', 'g_vagn'].forEach(BokSpel.bild); if (s.typ !== 'tom') Rost.hamta(nyckel(s)); } if (s.spel) { BokSpel.ladda(s.spel); Rost.hamta(s.spel + '.gor'); } if (n === i + 1 && s.ljud) setTimeout(function () { Ljud.varm(s.ljud); }, 1500); }
// Telefonens bakåtknapp: varje blad framåt lägger en post i historiken, så att bakåt alltid har någonstans att gå
var poster = 0; function post() { try { history.pushState({ bok: 1 }, ''); poster++; } catch (e) {} }
function ga(d) { if (!oppen || spelar) return; if (performance.now() - bytT < 400) return; if (i + d < 0) { stangBok(); return; } if (d > 0 && blad.k === 's22' && blad.S.typ === 'tryck') d = 2; if (d < 0 && SID[i + d].id === 's22' && L.res.tryck) d = -2; if (i + d >= SID.length) return; if (d > 0) post(); visa(i + d, d); }

// Svep och piltangent framåt startar spelet på en spelsida, så att ingen sveper förbi det utan att märka det
function fram(d) { if (d > 0 && oppen && !spelar && blad && blad.S.typ === 'spel') { if (performance.now() - bytT > 400) spela(blad.S); } else ga(d); }

// ═════════ Småspelen ═════════
function spela(s) {
  if (spelar) return; spelar = true; post(); Rost.tyst(); Ljud.start();
  BokSpel.starta(s.spel, function (res, data) {
    spelar = false; if (res === 'bak') { las(); return; } var forsta = !L.res[s.spel]; if (res) { L.res[s.spel] = res; if (data && s.spel === 'rals') L.rals = data; spara(); if (forsta) { L.kl = (L.kl || 0) + 1; spara(); if ([1, 2, 4].indexOf(L.kl) >= 0) steg('klar_' + L.kl); } }
    visa(i + 1, 1);
  });
  for (var k in T) if (k.indexOf(s.spel + '.') === 0 && !/\.in$/.test(k)) Rost.hamta(k);
}
// Gnid fram trycket: pappret ligger på den insvärtade stocken
function byggTryck(b) {
  var c = el('canvas'), m = document.createElement('canvas'), g, mg = m.getContext('2d'), ner = false, l = null, n = 0, klart = false, im = b.im, R = BokSpel, t0 = 0, ram = 0, ruta = new Uint8Array(18 * 20), rod = true, klartT = 0, bestalld = false; c.width = 900; c.height = 960; m.width = 450; m.height = 480; g = c.getContext('2d'); c.style.touchAction = 'none'; b.ram.appendChild(c);
  function rita() { g.clearRect(0, 0, 900, 960); if (R.klar(im) && im.naturalWidth) { g.globalCompositeOperation = 'source-over'; g.drawImage(m, 0, 0, 900, 960); g.globalCompositeOperation = 'source-in'; g.drawImage(im, 0, 0, 900, 960); g.globalCompositeOperation = 'destination-over'; } g.fillStyle = '#f4ecd9'; g.fillRect(16, 16, 868, 928); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(28,23,20,.35)'; g.lineWidth = 2; g.strokeRect(16, 16, 868, 928); }
  function gnid(x, y) { var r = 62, a = l || [x, y], d = Math.hypot(x - a[0], y - a[1]), k = Math.max(1, Math.ceil(d / 12)), j, z; l = [x, y]; for (j = 1; j <= k; j++) { var cx = (a[0] + (x - a[0]) * j / k) / 2, cy = (a[1] + (y - a[1]) * j / k) / 2; for (z = 0; z < 26; z++) { var v = Math.random() * 6.283, q = Math.sqrt(Math.random()) * r, e = 3 + Math.random() * 7; mg.globalAlpha = .55 + Math.random() * .45; mg.fillRect(cx + Math.cos(v) * q - e / 2, cy + Math.sin(v) * q - 1.5, e, 3 + Math.random() * 4); } for (var gx = Math.max(0, Math.floor((cx * 2 - 90) / 50)); gx <= Math.min(17, (cx * 2 + 90) / 50); gx++) for (var gy = Math.max(0, Math.floor((cy * 2 - 90) / 48)); gy <= Math.min(19, (cy * 2 + 90) / 48); gy++) { var id = gy * 18 + gx; if (ruta[id] < 3) { ruta[id]++; if (ruta[id] === 2) n++; } } } if (d > 0 && performance.now() - t0 > 210) { t0 = performance.now(); Ljud.en('gnid', .22); } if (!bestalld) { bestalld = true; requestAnimationFrame(function () { bestalld = false; if (!klart) rita(); }); } if (n > 360 * .76) klar(); }
  function klar() { if (klart) return; klart = true; klartT = performance.now(); rod = false; L.res.tryck = 'ja'; spara(); var u = 0; (function varv() { u += .05; mg.globalAlpha = .16; mg.fillRect(0, 0, 450, 480); rita(); if (u < 1.6) requestAnimationFrame(varv); })(); setTimeout(function () { if (blad !== b) return; b.p.textContent = ''; b.k = 's22'; b.bitar = stycken(b.p, 's22'); passa(b); las(); }, 900); }
  function pk(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 900, (e.clientY - r.top) / r.height * 960]; }
  c.addEventListener('pointerdown', function (e) { if (klart) { if (performance.now() - klartT < 2500) { klartT = Math.max(klartT, performance.now() - 1500); e.stopPropagation(); } return; } e.stopPropagation(); e.preventDefault(); ner = true; rod = false; l = null; Ljud.start(); try { c.setPointerCapture(e.pointerId); } catch (x) {} var p = pk(e); gnid(p[0], p[1]); }); c.addEventListener('pointermove', function (e) { if (!ner || klart) return; var p = pk(e); gnid(p[0], p[1]); }); ['pointerup', 'pointercancel'].forEach(function (t) { c.addEventListener(t, function (e) { if (ner) { e.stopPropagation(); ner = false; } }); });
  c.addEventListener('touchstart', function (e) { if (!klart) e.preventDefault(); }, { passive: false }); im.addEventListener('load', rita); rita();
  // handen visar
  (function visaHand(t) { if (!b.isConnected && ram > 30) return; ram++; if (!rod) return; requestAnimationFrame(visaHand); if (blad !== b || !t) return; rita(); var u = t / 1000 % 2.6 / 2.6, S = { k: c.clientWidth / 900 || .4, px: function (n) { return n / this.k; } }; R.rit.hand(S, g, 450 + Math.sin(u * 6.283 * 2) * 190, 380 + u * 240, true); })();
}

// ═════════ Sista bladet ═════════
function byggSant(b) {
  b.classList.add('sant'); b.appendChild(el('h2', '', T.v0)); var ol = el('ol'); for (var n = 1; n <= 9; n++) ol.appendChild(el('li', '', luft(T['v' + n]))); b.appendChild(ol);
  b.appendChild(el('h3', '', U.lasmer)); var d = el('div', 'bocker');
  [['https://library.oapen.org/bitstream/20.500.12657/57503/1/9781552388105.pdf', 'Thomas Whigham: The Road to Armageddon', U.lm1], ['https://archive.org/details/warinparaguaywit00thom', 'George Thompson: The War in Paraguay, 1869', U.lm2], ['https://www.redalyc.org/journal/600/60082265008/60082265008.pdf', 'Barbara Potthast', U.lm3]].forEach(function (x) { var a = el('a', '', x[1]); a.href = x[0]; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('small', '', x[2])); d.appendChild(a); }); b.appendChild(d); b.appendChild(el('p', 'smatt', U.rosten + ' ' + U.stat));
  var hal = el('div'), v = el('div', 'val'); b.appendChild(hal);
  function betyg() { if (!b.isConnected || hal.firstChild || !window.Betyg) return; var r = Betyg.ruta({ spel: 'pm', rubrik: U.betyg, nyckel: 'bok_betyg' }); if (r) hal.appendChild(r); }
  function ladda(f, klart) { var s = document.createElement('script'); s.src = f; s.onload = klart; document.head.appendChild(s); }
  setTimeout(function () { if (window.Betyg) betyg(); else if (KOD === 'sv') ladda('js/mobil/betyg.js', betyg); else ladda('js/mobil/sprak_texter.js', function () { ladda('js/mobil/betyg.js', betyg); }); }, 500);
  var svar = el('p', 'svar'); svar.setAttribute('role', 'status'); v.appendChild(kn('knapp', U.fler, function () { location.href = 'spel.html?fran=bok'; })); v.appendChild(el('p', 'smatt', U.flertext)); v.appendChild(kn('knapp lugn', U.hem, function () { dela(svar); })); v.appendChild(svar); v.appendChild(kn('knapp lugn', U.omigen, function () { L = { i: 0, res: {}, rals: null, sett: L.sett, kl: L.kl }; spara(); visa(0, -1); })); b.appendChild(v);
}
function dela(svar) { var a = location.origin + location.pathname.replace(/index\.html$/, ''); if (navigator.share) { navigator.share({ title: T.titel, url: a }).catch(function () {}); return; } (navigator.clipboard ? navigator.clipboard.writeText(a) : Promise.reject()).then(function () { svar.textContent = U.kopierad; }, function () { svar.textContent = a; }); }

// ═════════ Innehållet ═════════
function innehall() {
  if (lager) return; post(); Rost.tyst(); var d = el('div', 'lager'), t = el('div', 'lag-topp'), x = kn('', '', stangLager); x.innerHTML = IKON.stang; x.setAttribute('aria-label', U.stang); t.appendChild(el('h2', '', U.innehall)); t.appendChild(x); d.appendChild(t); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', U.innehall);
  SID.forEach(function (s, n) { if (s.kap === undefined) return; var slut = n; while (slut + 1 < SID.length && SID[slut + 1].kap === undefined) slut++; var b = kn('kap' + (i >= n && i <= slut ? ' har' : ''), '', function () { stangLager(true); visa(n, n < i ? -1 : 1); }), im = el('img'), o = el('div'); im.src = 'bok/mini/k' + s.kap + '.webp'; im.alt = ''; im.loading = 'lazy'; if (s.kap) o.appendChild(el('small', '', U.kapitel.replace('{0}', s.kap))); o.appendChild(el('b', '', T['k' + s.kap])); b.appendChild(im); b.appendChild(o); for (var m = n; m <= slut; m++) if (SID[m].spel || SID[m].typ === 'tryck') { var h = el('img', 'hand'); h.src = 'bok/spel/g_hand.webp'; h.alt = ''; b.appendChild(h); break; } d.appendChild(b); });
  var v = el('div', 'val'), svar = el('p', 'svar'); v.appendChild(kn('knapp lugn', T.v0, function () { stangLager(true); visa(SID.length - 1, 1); })); v.appendChild(kn('knapp lugn', U.fler, function () { location.href = 'spel.html?fran=bok'; })); v.appendChild(kn('knapp lugn', U.hem, function () { dela(svar); })); v.appendChild(svar); v.appendChild(Sprak.flaggor()); d.appendChild(v);
  rot.appendChild(d); lager = d; x.focus({ preventScroll: true });
}
function stangLager(tyst) { if (!lager) return; lager.remove(); lager = null; if (tyst !== true && blad) las(); }

// ═════════ Omslaget ═════════
function omslag() {
  var o = el('div'), im = el('img'), t = el('div', 'om-topp'), b = el('div', 'om-botten'), r = el('div', 'rader'); o.id = 'omslag'; im.src = 'bok/bild/omslag.webp'; im.alt = ''; o.appendChild(im);
  if (!spar_data && !matchMedia('(prefers-reduced-motion: reduce)').matches) { var v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.autoplay = true; v.src = 'bok/film/omslag.mp4'; v.addEventListener('playing', function () { v.classList.add('gar'); }); o.appendChild(v); }
  t.appendChild(Sprak.flaggor()); var sk = el('div', 'skylt'); sk.appendChild(el('h1', '', T.titel)); sk.appendChild(el('p', '', T.undertitel)); t.appendChild(sk); o.appendChild(t);
  if (L.i > 0) { var s = L.i, k = 0; for (var n = 0; n <= s; n++) if (SID[n].kap !== undefined) k = SID[n].kap; r.appendChild(kn('knapp', U.fortsatt + (k ? ': ' + U.kapitel.replace('{0}', k).toLowerCase() : ''), function () { oppna(L.i); })); r.appendChild(kn('knapp lugn', U.borjan, function () { L.i = 0; L.res = {}; L.rals = null; oppna(0); })); } else r.appendChild(kn('knapp', U.oppna, function () { oppna(0); }));
  b.appendChild(r); b.appendChild(el('p', '', U.ljudtips)); b.appendChild(el('p', '', U.barn)); o.appendChild(b); rot.insertBefore(o, $('vrid')); return o;
}
function oppna(n) {
  if (oppen) return; oppen = true; var o = $('omslag'); Ljud.start(); ljud.src = fil(nyckel(SID[n])); try { var p = ljud.play(); if (p && p.catch) p.catch(function () {}); ljud.pause(); } catch (e) {}      // trycket låser upp ljudet på iPhone
  steg('start'); visa(n, 0); o.classList.add('fram'); Ljud.en('blad', .25); setTimeout(function () { o.remove(); }, 840); post(); vaken();
}
function stangBok() { if (!oppen) return; oppen = false; Rost.tyst(); Ljud.tyst(); var o = omslag(); o.style.animation = 'bak .6s cubic-bezier(.3,.3,.3,1) both'; if (blad) { var g = blad; blad = null; setTimeout(function () { g.remove(); }, 640); } i = -1; }
// Telefonens bakåtknapp går en sida tillbaka, aldrig ut ur boken mitt i
addEventListener('popstate', function () {
  poster = Math.max(0, poster - 1); if (!oppen) return;
  if (spelar) BokSpel.nu().ut('bak'); else if (lager) stangLager(); else if (i > 0) { bytT = 0; ga(-1); } else { stangBok(); return; }
  if (poster < 1) post();
});
var las_ = null; function vaken() { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (w) { las_ = w; }, function () {}); } catch (e) {} }
document.addEventListener('visibilitychange', function () { var h = document.hidden; Ljud.paus(h); if (h) { if (!ljud.paused) { ljud.pause(); ljud.vantar = true; } } else { if (ljud.vantar && lasNu) ljud.play().catch(function () {}); ljud.vantar = false; if (oppen) vaken(); if (blad && blad.film) blad.film.play().catch(function () {}); } });

// ═════════ Ramen ═════════
rad = el('nav'); rad.id = 'rad'; [['b-bak', 'bak', U.tillbaka, function () { ga(-1); }], ['b-inne', 'inne', U.innehall, innehall]].forEach(function (x) { var b = kn('', '', x[3]); b.id = x[0]; b.innerHTML = IKON[x[1]]; b.setAttribute('aria-label', x[2]); rad.appendChild(b); });
var sp = el('div'); sp.id = 'spar'; sp.setAttribute('aria-hidden', 'true'); tag = el('div'); tag.id = 'tag'; tag.innerHTML = IKON.tag; sp.appendChild(tag); rad.appendChild(sp);
var bl = kn('', '', function () { rost = !rost; try { localStorage.setItem('falttag_resa_ljud', rost ? 'pa' : 'av'); } catch (e) {} visaLjud(); if (rost) { Ljud.start(); las(); } else { Rost.tyst(); if (blad && blad.p) blad.p.querySelectorAll('.nu').forEach(function (e) { e.classList.remove('nu'); }); } }); bl.id = 'b-ljud'; function visaLjud() { bl.innerHTML = rost ? IKON.ljud : IKON.tyst; bl.setAttribute('aria-label', rost ? U.pa : U.av); bl.title = rost ? U.pa : U.av; } visaLjud(); rad.appendChild(bl);
var bf = kn('', '', function () { ga(1); }); bf.id = 'b-fram'; bf.innerHTML = IKON.fram; bf.setAttribute('aria-label', U.nasta); rad.appendChild(bf); rot.appendChild(rad);
var vr = el('div'); vr.id = 'vrid'; vr.setAttribute('role', 'status'); vr.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="#1c1714" stroke-width="3" aria-hidden="true"><rect x="15" y="5" width="18" height="33" rx="3"/><path d="M21 33h6M6 30c1 6 5 11 11 13M17 43l-5 1M17 43l-2-5" stroke="#9c3526"/></svg>'; vr.appendChild(el('div', '', U.vrid)); rot.appendChild(vr);
omslag(); document.title = T.titel;
// Tryck till höger bläddrar fram, till vänster bakåt. Svep går också.
var tr = null; rot.addEventListener('pointerdown', function (e) { if (!oppen || spelar || lager || e.target.closest('button,a,textarea,#rad')) { tr = null; return; } tr = { x: e.clientX, y: e.clientY, t: performance.now() }; });
rot.addEventListener('contextmenu', function (e) { if (!e.target.closest('a,textarea')) e.preventDefault(); });
rot.addEventListener('pointerup', function (e) { if (oppen) Ljud.start(); if (!tr) return; var dx = e.clientX - tr.x, dy = e.clientY - tr.y, dt = performance.now() - tr.t; tr = null; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) { fram(dx < 0 ? 1 : -1); return; } if (Math.abs(dx) > 12 || Math.abs(dy) > 12 || dt > 700) return; var t = blad && blad.S.typ; if (t === 'sant') return; if (t === 'spel') { if (e.clientX < innerWidth / 3 && !e.target.closest('.bild')) ga(-1); return; } ga(e.clientX < innerWidth / 3 ? -1 : 1); }); rot.addEventListener('pointercancel', function () { tr = null; });
addEventListener('keydown', function (e) { if (!oppen || spelar || /TEXTAREA|INPUT/.test(e.target.nodeName)) return; if (e.key === 'Escape' && lager) stangLager(); else if (lager) return; else if (e.key === 'ArrowRight' || e.key === 'PageDown') fram(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') ga(-1); });
var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { passa(blad); }, 60); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { passa(blad); });
if (!TEST && window.Tratt) { Tratt.start('pm'); steg('oppnad'); }
new Image().src = bildfil(SID[L.i]); setTimeout(function () { forbered(L.i); BokSpel.bild('g_hand'); }, 900);
var dk = /[?&]k=(\d+)/.exec(q); if (dk) SID.some(function (s, n) { if (s.kap === +dk[1]) { L.i = n; $('omslag').remove(); omslag(); return true; } });
if (TEST) window.BOKTEST = { visa: function (n, r) { if (typeof n === 'string') n = SID.findIndex(function (s) { return s.id === n; }); if (!oppen) { oppen = true; var o = $('omslag'); if (o) o.remove(); } visa(n, r === undefined ? 1 : r); }, L: L, sida: function () { return i; }, spela: function () { spela(SID[i]); }, antal: SID.length, oppna: oppna, passa: function () { passa(blad); }, blad: function () { return blad; } };
})();
