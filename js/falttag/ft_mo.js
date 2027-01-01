/* Fälttåget – momentskalet (ft_mo.js). Gemensam grund för krigets nyare moment:
   koleran, passagen vid Humaitá, kanoterna, festen som inte finns, sjukhuset i Piribebuy,
   samtalen (Mitre, freden, tältet) och ordern till den andra kolonnen.

   - FT.Mo.starta(spel, opt) laddar momentets filer vid behov och startar det ovanpå sidan.
     opt.klar(res) anropas när spelaren lämnar: res = { grad, data } eller null (avbrutet).
   - FT.Mo.scen(def, opt) är ett helskärmsmoment på en canvas med paus, hjälp, ljud,
     slutkort med betyg och teststeg (FT.Mo._test) när sidan körs med ?test=1.
   - FT.Mo.Ljud() är en liten synt (toner, brus och slingor), inga ljudfiler. */
(function () {
'use strict';
var FT = window.FT = window.FT || {}, Mo = FT.Mo = {};
var q = location.search, TEST = /[?&]test=1/.test(q);
Mo.TEST = TEST;
var BAS = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : 'js/falttag/'; })();
var PRAT = ['ft_hjarna.js', 'ft_prat_data.js', 'ft_prat.js'];
Mo.FILER = { febrar: ['ft_febrar.js', 'ft_febrar_ui.js'], officer: ['ft_hjarna.js', 'ft_officer.js', 'ft_officer_ui.js'], mitre: PRAT, fred: PRAT, talt: PRAT, sandebud: PRAT, kolera: ['ft_kolera.js', 'ft_kolera_ui.js'], passagen: ['ft_passagen.js'],
  kanoter: ['ft_hjarna.js', 'ft_bord_logik.js', 'ft_bord_rit.js', 'ft_bord.js', 'ft_kanoter.js'], festen: ['ft_fest_logik.js', 'ft_festen.js'], sjukhuset: ['ft_sjukhus_manus.js', 'ft_sjukhus_figur.js', 'ft_sjukhus.js'],
  acosta: ['ft_stilla.js'], kejsaren: ['ft_stilla.js'], natten: ['ft_saga.js', 'ft_natten.js'], bron: ['ft_saga.js', 'ft_bron.js'], typen: ['ft_saga.js', 'ft_typen.js'], brevet: ['ft_saga.js', 'ft_brevet.js'], krut: ['ft_saga.js', 'ft_krut_logik.js', 'ft_krut.js'], urquiza: ['ft_saga.js', 'ft_urquiza.js'], pampan: ['ft_saga.js', 'ft_pampan.js'], duellen: ['ft_saga.js', 'ft_duellen.js'], lappar: ['ft_saga.js', 'ft_lappar.js'], dolt: ['ft_tavlan.js'], chile: ['ft_saga.js', 'ft_hjarna.js', 'ft_febrar.js', 'ft_chile_manus.js', 'ft_chile_manus2.js', 'ft_chile_rit.js', 'ft_chile_rit2.js', 'ft_chile_order.js', 'ft_chile_lakare.js', 'ft_chile.js'] };
Mo.NAMN = { febrar: 'Febrarna i lägret', officer: 'Order till den andra kolonnen', mitre: 'Samtalet med Mitre', fred: 'Freden med Argentina', talt: 'Samtalet i tältet', kolera: 'Koleran', passagen: 'Passagen vid Humaitá',
  kanoter: 'Kanoterna mot pansarskeppen', festen: 'Festen som inte finns', sjukhuset: 'Sjukhuset i Piribebuy', acosta: 'Acosta Ñu', kejsaren: 'Kejsaren lyssnar', natten: 'Natten i Chacoskogen', bron: 'Bron vid Ytororó', typen: 'Den skumma typen i hamnen', brevet: 'Brevet till Caxias', krut: 'Krutförrådet i Tuyutí', urquiza: 'Urquiza i Entre Ríos', pampan: 'Ner till pampan', duellen: 'Duellen i palatset', lappar: 'Papperslapparna', dolt: 'Klassrummet', sandebud: 'Sändebudet', chile: 'Resan till Chile' };
Mo.spel = {};            // momentens startfunktioner, fylls av filerna: Mo.spel.kolera = function (opt) { … }
var laddade = {};
function laddaFil(f) {
  if (laddade[f]) return laddade[f];
  return laddade[f] = new Promise(function (ok, fel) { var s = document.createElement('script'); s.src = BAS + f; s.onload = ok; s.onerror = function () { delete laddade[f]; fel(new Error('Kunde inte ladda ' + f)); }; document.head.appendChild(s); });
}
Mo.ladda = function (spel) { return (Mo.FILER[spel] || []).reduce(function (p, f) { return p.then(function () { return laddaFil(f); }); }, Promise.resolve()); };
Mo.finns = function (spel) { return !!Mo.FILER[spel]; };
// opt: { nod, fritt, klar(res), krig: { mot, tek, flag, sp } }
Mo.starta = function (spel, opt) {
  opt = opt || {};
  if (FT.Tal) FT.Tal.tyst();
  var vanta = document.createElement('div'); vanta.id = 'mo-vanta'; vanta.textContent = (window.PM && PM.nuNamn && PM.nuNamn()) || Mo.NAMN[spel] || ''; document.body.appendChild(vanta);
  return Mo.ladda(spel).then(function () { vanta.remove(); if (!Mo.spel[spel]) throw new Error(Txt('Momentet {0} saknas', spel)); return Mo.spel[spel](opt); })
    .catch(function (e) {
      vanta.remove(); if (window.console) console.error(e);
      // dålig täckning eller en fil som saknas: säg det, och låt spelaren försöka igen
      var d = document.createElement('div'); d.id = 'mo-vanta'; d.setAttribute('role', 'alertdialog');
      d.innerHTML = Txt('<div class="mo-kort" style="font-style:normal"><h2>{0}</h2><p>Momentet gick inte att ladda. Det brukar bero på dålig täckning.</p><div class="mo-rad"><button class="mo-b gron" data-a="igen">Försök igen</button><button class="mo-b" data-a="bak">Tillbaka</button></div></div>', U.esc(Mo.NAMN[spel] || Txt('Momentet')));
      document.body.appendChild(d);
      d.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; d.remove(); if (b.getAttribute('data-a') === 'igen') Mo.starta(spel, opt); else if (opt.klar) opt.klar(null); });
    });
};

// ═════════ Små hjälpare ═════════
var U = Mo.U = {};
U.klam = function (v, a, b) { return v < a ? a : v > b ? b : v; };
U.lerp = function (a, b, t) { return a + (b - a) * t; };
U.mjuk = function (t) { t = U.klam(t, 0, 1); return t * t * (3 - 2 * t); };
U.rng = function (a) { a = a >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
U.esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
U.avst = function (ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); };
U.rund = function (c, x, y, b, h, r) { r = Math.min(r, b / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath(); };
U.glod = function (c, x, y, r, farg, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + farg + ',' + a + ')'); g.addColorStop(0.4, 'rgba(' + farg + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + farg + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
// text som bryts på bredden; returnerar höjden
U.text = function (c, s, x, y, bredd, rad) { var ord = String(s).split(' '), l = '', yy = y; for (var i = 0; i < ord.length; i++) { var p = l ? l + ' ' + ord[i] : ord[i]; if (l && c.measureText(p).width > bredd) { c.fillText(l, x, yy); l = ord[i]; yy += rad; } else l = p; } if (l) c.fillText(l, x, yy); return yy - y + rad; };
U.duk = function (b, h) { var d = document.createElement('canvas'); d.width = Math.max(1, Math.ceil(b)); d.height = Math.max(1, Math.ceil(h)); return d; };
// brusduk som går att lägga sida vid sida (papper, vatten, jord)
U.brus = function (n, fro, ljus, kontrast) { var d = U.duk(n, n), c = d.getContext('2d'), im = c.createImageData(n, n), r = U.rng(fro || 1); for (var i = 0; i < n * n; i++) { var v = (ljus == null ? 128 : ljus) + (r() - 0.5) * (kontrast == null ? 60 : kontrast); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255; } c.putImageData(im, 0, 0); return d; };
function ljudPa() { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } }

// ═════════ Ljud ═════════
// namn i momenten: [väv, styrka mot de gamla siffrorna, tak för diskanten]
var VAV = { regn: ['regn', 0.2, 11000], regn2: ['regnbas', 0.05], vind: ['vind', 0.16], natt: ['natt', 0.13], rum: ['rum', 0.08], sal: ['rum', 0.08], flod: ['flod', 0.17], hamn: ['flod', 0.13, 2600], back: ['back', 0.22, 4200], hav: ['hav', 0.24], eld: ['eld', 0.36], syrsor: ['syrsor', 0.12], bin: ['bin', 0.16], kedja: ['kedja', 0.16] };
Mo.Ljud = function () {
  var L = { pa: ljudPa() && !TEST }, ac = null, ut = null, brus = null, slingor = {};
  function start() {
    if (ac || !L.pa) return !!ac;
    try { ac = FT.Ljud && FT.Ljud.vack ? FT.Ljud.vack() : window.LJUD.ctx(); } catch (e) { ac = null; } if (!ac) return false;
    var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), r = U.rng(31); for (var i = 0; i < n; i++) d[i] = r() * 2 - 1; brus = b;
    ut = ac.createGain(); ut.gain.value = 0.9; ut.connect(window.LJUD.ut(ac)); return true;
  }
  L.start = start; L.ac = function () { return ac; }; L.ut = function () { return ut; };
  L.ton = function (f0, f1, dur, typ, vol, t0, inn) { if (!start()) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 || f0), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (inn || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(ut); o.start(t); o.stop(t + dur + 0.05); };
  L.brus = function (dur, frek, qv, vol, t0, typ) { if (!start()) return; var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); s.buffer = brus; f.type = typ || 'bandpass'; f.frequency.value = frek; f.Q.value = qv || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(ut); s.start(t, Math.random() * 1.5, dur + 0.05); };
  // Miljöljud som går runt och vars styrka kan ändras medan de går. Namnet väljer väv i ljudverkstaden (js/ljudbas.js), med den
  // styrka som gör att gamla siffror i momenten fortfarande stämmer. Okända namn blir filtrerat brus som förr.
  L.slinga = function (namn, frek, qv, typ) {
    if (slingor[namn] || !start()) return; var v = VAV[namn];
    if (v) { var x = window.LJUD.vav(ac, v[0], ut, v[2]); x.k = v[1]; x.vav = true; slingor[namn] = x; return; }
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = brus; s.loop = true; f.type = typ || 'bandpass'; f.frequency.value = frek; f.Q.value = qv || 0.7; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ut); s.start(0, Math.random()); slingor[namn] = { s: s, f: f, g: g, k: 1 };
  };
  L.styrka = function (namn, v, tid) { var x = slingor[namn]; if (x && ac) x.g.gain.setTargetAtTime(v * x.k, ac.currentTime, tid || 0.3); };
  L.frek = function (namn, f, tid) { var x = slingor[namn]; if (x && ac) x.f.frequency.setTargetAtTime(x.vav ? f * 4.2 : f, ac.currentTime, tid || 0.3); };
  function slag(namn, vol, t0) { if (start()) window.LJUD.slag(ac, window.LJUD.en(namn), Math.min(1, vol), { dit: ut, t0: t0 }); }
  L.slag = slag;
  L.kanon = function (v, t0) { slag('kanon', 0.34 * (v == null ? 1 : v), t0); };
  L.fjarran = function (v) { slag('fjarran', 0.34 * (v || 1)); };
  L.klang = function (v) { slag('klang', 0.17 * (v || 1)); };
  L.plask = function (v) { slag('plask', 0.26 * (v || 1)); };
  L.klick = function () { L.ton(660, 520, 0.05, 'triangle', 0.07); };
  L.bra = function () { [523, 659, 784].forEach(function (f, i) { L.ton(f, f, 0.18, 'triangle', 0.1, i * 0.1); }); };
  L.illa = function () { L.ton(200, 120, 0.25, 'square', 0.05); };
  L.tyst = function (v) { L.pa = !v; if (ut && ac) ut.gain.setTargetAtTime(v ? 0 : 0.9, ac.currentTime, 0.05); if (!v) start(); };
  L.stang = function () { if (!ac) return; try { ut.gain.setTargetAtTime(0, ac.currentTime, 0.12); var sl = slingor, u = ut; setTimeout(function () { try { for (var k in sl) sl[k].s.stop(); u.disconnect(); } catch (e) {} }, 600); } catch (e) {} slingor = {}; ac = null; ut = null; };
  return L;
};

// ═════════ Stilar ═════════
(function () {
  var s = document.createElement('style');
  s.textContent = '#mo,#mo-vanta{position:fixed;inset:0;z-index:99960;background:#0d0b08;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;font-family:Georgia,"Times New Roman",serif;color:#eadfc4}' +
    '#mo-vanta{display:flex;align-items:center;justify-content:center;font-size:20px;color:#c9b98e;font-style:italic}' +
    '#mo canvas.mo-duk{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.mo-topp{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 6px max(10px,env(safe-area-inset-left));background:linear-gradient(rgba(13,10,6,.86),rgba(13,10,6,0));pointer-events:none;font-size:14.5px;z-index:3}' +
    '.mo-topp b{color:#f0d48a;font-weight:normal;font-size:15.5px;white-space:nowrap}.mo-topp span{color:#e3d6b4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}' +
    '.mo-topp button{pointer-events:auto;background:rgba(20,15,9,.78);color:#eadfc4;border:1px solid rgba(234,223,196,.34);border-radius:8px;font-size:17px;min-width:44px;min-height:40px;font-family:inherit}' +
    '.mo-under{position:absolute;left:0;right:0;bottom:0;padding:8px max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));z-index:3;pointer-events:none}.mo-under>*{pointer-events:auto}' +
    '.mo-lager{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(8,6,4,.78);padding:16px;overflow-y:auto;touch-action:pan-y}' +
    '.mo-kort{max-width:560px;width:100%;background:linear-gradient(#3a2c18,#231a0e);border:1px solid #8a7444;border-radius:12px;padding:18px 20px 16px;box-shadow:0 12px 40px rgba(0,0,0,.6);max-height:calc(100% - 8px);overflow-y:auto;box-sizing:border-box}' +
    '.mo-kort h2{margin:0 0 4px;color:#f0d48a;font-size:23px;font-weight:normal}.mo-kort .mo-ettik{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#c9744a;margin-bottom:2px}' +
    '.mo-kort p{margin:9px 0;line-height:1.5;font-size:16px}.mo-kort ul{margin:8px 0;padding-left:20px;line-height:1.5;font-size:15.5px}.mo-kort li{margin:4px 0}' +
    '.mo-kort .mo-rad{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.mo-kort .mo-rad button{flex:1 1 auto}' +
    '.mo-b{background:linear-gradient(#6b5330,#4a3a20);color:#f6ead0;border:1px solid #a58a52;border-radius:8px;padding:11px 16px;font-size:16.5px;font-family:inherit;min-height:44px;cursor:pointer}.mo-b.gron{background:linear-gradient(#4f7a3c,#345527);border-color:#8fbf73}.mo-b.liten{padding:7px 12px;font-size:14.5px;min-height:38px}.mo-b:disabled{opacity:.45;cursor:default}' +
    '.mo-b:focus-visible,.mo-topp button:focus-visible{outline:2px solid #f3cf8a;outline-offset:2px}' +
    '.mo-medalj{display:inline-block;padding:3px 12px;border-radius:14px;font-size:15px;margin:4px 0 2px;border:1px solid}.mo-medalj.lysande{background:#6a5312;border-color:#f0d48a;color:#fff2c4}.mo-medalj.seger{background:#2f5a2a;border-color:#9fd08a;color:#e6f6da}.mo-medalj.taktisk{background:#3d4a5c;border-color:#a9bdd6;color:#e3ecf7}.mo-medalj.nederlag{background:#5c2620;border-color:#d99a8c;color:#f7dfda}' +
    '.mo-toast{position:absolute;left:50%;top:max(58px,calc(env(safe-area-inset-top) + 52px));transform:translateX(-50%);background:rgba(20,15,9,.9);border:1px solid #8a7444;border-radius:8px;padding:8px 14px;font-size:15.5px;z-index:4;max-width:min(92%,560px);text-align:center;pointer-events:none;transition:opacity .4s;line-height:1.4}' +
    '.mo-vrid{position:absolute;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);font-size:12.5px;color:#b9a87e;font-style:italic;z-index:2;pointer-events:none;white-space:nowrap}' +
    '#mo.mo-blad{overflow-y:auto;touch-action:pan-y;user-select:text;-webkit-user-select:text;background:radial-gradient(ellipse at top,#3a2c18,#17130d 70%)}' +
    '.mo-bladtopp{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 8px max(12px,env(safe-area-inset-left));background:#1c140a;border-bottom:1px solid #6b5330}.mo-bladtopp b{flex:1;color:#f0d48a;font-weight:normal;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.mo-bladinne{max-width:760px;margin:0 auto;padding:14px max(14px,env(safe-area-inset-right)) max(40px,calc(env(safe-area-inset-bottom) + 28px)) max(14px,env(safe-area-inset-left));font-size:16px;line-height:1.5}' +
    '.mo-bladinne h2{color:#f0d48a;font-weight:normal;font-size:22px;margin:16px 0 4px}.mo-bladinne h3{color:#e9cf8e;font-weight:normal;font-size:17px;margin:16px 0 4px;letter-spacing:.02em}.mo-bladinne p{margin:8px 0}' +
    '.mo-ruta{background:rgba(60,44,22,.55);border:1px solid #6b5330;border-radius:10px;padding:10px 14px;margin:10px 0}.mo-ruta ul{margin:6px 0;padding-left:20px}.mo-ruta li{margin:3px 0}' +
    '.mo-falt{width:100%;box-sizing:border-box;background:#1e1810;color:#f3e6c4;border:1px solid #8a7444;border-radius:8px;padding:10px;font-size:16px;font-family:inherit;line-height:1.45;resize:vertical}.mo-falt:focus{outline:2px solid #f3cf8a}' +
    '.mo-liten{font-size:13.5px;color:#c9b98e;font-style:italic}.mo-kn{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.mo-val{display:block;width:100%;text-align:left;margin:8px 0 0}.mo-val small{display:block;color:#d9c9a0;font-size:13.5px;font-style:italic;margin-top:3px}' +
    '@media (prefers-reduced-motion:reduce){.mo-toast{transition:none}}';
  document.head.appendChild(s);
})();

// ═════════ Ett blad ovanpå sidan (samtal, order): rullbar helskärm med rubrik och stängknapp ═════════
Mo.blad = function (titel, opt) {
  opt = opt || {};
  var gammal = document.getElementById('mo'); if (gammal) gammal.remove();
  var el = document.createElement('div'); el.id = 'mo'; el.className = 'mo-blad' + (opt.klass ? ' ' + opt.klass : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', titel);
  el.innerHTML = Txt('<div class="mo-bladtopp"><b></b><button class="mo-b liten" data-mo="ljud" aria-label="Ljud av eller på"></button><button class="mo-b liten" data-mo="stang">{0}</button></div><div class="mo-bladinne"></div>', U.esc(opt.stangText || Txt('Lämna')));
  el.querySelector('b').textContent = titel; document.body.appendChild(el);
  var B = { el: el, inne: el.querySelector('.mo-bladinne'), stangd: false, ljud: Mo.Ljud() }, lk = el.querySelector('[data-mo=ljud]');
  function ljudKn() { lk.textContent = B.ljud.pa ? '🔊' : '🔇'; } ljudKn();
  lk.addEventListener('click', function () { B.ljud.tyst(B.ljud.pa); try { localStorage.setItem('falttag_resa_ljud', B.ljud.pa ? 'pa' : 'av'); } catch (e) {} ljudKn(); if (opt.ljudBytt) opt.ljudBytt(B.ljud.pa); });
  B.stang = function () { if (B.stangd) return; B.stangd = true; B.ljud.stang(); el.remove(); };
  el.querySelector('[data-mo=stang]').addEventListener('click', function () { if (opt.lamna) opt.lamna(); else B.stang(); });
  return B;
};
var UPPGRAD = { lysande: Txt('Uppdraget lyckades'), seger: Txt('Uppdraget lyckades'), taktisk: Txt('Lyckat, men dyrt'), nederlag: Txt('Uppdraget misslyckades') };
var GRAD = { lysande: Txt('Lysande seger'), seger: Txt('Seger'), taktisk: Txt('Taktisk seger'), nederlag: Txt('Nederlag') }, RANG = { nederlag: 0, taktisk: 1, seger: 2, lysande: 3 };
Mo.GRAD = GRAD; Mo.RANG = RANG;
Mo.marg = function (krig, vem) { var e = krig && krig.elit; if (!e) return 1; return 1 + 0.08 * (((e.niva || {})[vem] || 1) - 1) - (e.skadad ? 0.12 : 0); };
Mo.harSak = function (krig, sak) { return !!(krig && krig.elit && krig.elit.saker && krig.elit.saker.indexOf(sak) >= 0); };
Mo.las = function (text, opt) { if (FT.Tal && FT.Tal.sagText && !TEST) FT.Tal.sagText(text, opt); };
// Läs upp flera stycken i följd. Det som redan läses avbryts, så att rösten aldrig hamnar efter texten.
Mo.lasFlera = function (texter) { if (!FT.Tal || !FT.Tal.sagFlera || TEST) return; FT.Tal.sagFlera(texter); };
Mo.lugnt = function () { return TEST || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

// Telefonen: text som målas i bilden blir läsbar. Små storlekar lyfts (räknat i det som syns, alltså efter skalning), stora rörs inte.
function storText(c) {
  var d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); if (!d || !d.set) return;
  Object.defineProperty(c, 'font', { configurable: true, get: function () { return d.get.call(c); }, set: function (v) {
    var sk = 1; try { var t = c.getTransform(); sk = Math.hypot(t.a, t.b) / Math.min(2, window.devicePixelRatio || 1) || 1; } catch (e) {}
    d.set.call(c, String(v).replace(/([\d.]+)px/, function (m, n) { var syns = n * sk; return syns < 17 ? ((17 - (17 - syns) * 0.45) / sk).toFixed(2) + 'px' : m; }));
  } });
}

// ═════════ Helskärmsmoment på canvas ═════════
// def: { id, titel, intro: [stycken], hjalp: [punkter], init(M), steg(M, dt), rita(M, c), ner/dra/upp(M, p), tangent(M, k, ner, ev), storlek(M), liggande: bool }
Mo.scen = function (def, opt) {
  opt = opt || {};
  var gammal = document.getElementById('mo'); if (gammal) gammal.remove();
  var el = document.createElement('div'); el.id = 'mo'; el.setAttribute('role', 'application'); el.setAttribute('aria-label', def.titel);
  el.innerHTML = Txt('<canvas class="mo-duk"></canvas><div class="mo-topp"><b></b><span></span><button data-mo="ljud" aria-label="Ljud"></button><button data-mo="paus" aria-label="Paus och hjälp">☰</button></div><div class="mo-under"></div>{0}', def.liggande ? Txt('<div class="mo-vrid">Vrid telefonen för större bild</div>') : '');
  document.body.appendChild(el);
  var cv = el.querySelector('canvas'), c = cv.getContext('2d'), under = el.querySelector('.mo-under'), status = el.querySelector('.mo-topp span'), raf = 0, sist = 0, stangd = false, lager = null, toastEl = null, toastT = 0, bast = null, forsok = 0, fors = 0;
  el.querySelector('.mo-topp b').textContent = def.titel;
  storText(c);
  var M = { el: el, cv: cv, c: c, B: 0, H: 0, dpr: 1, t: 0, paus: true, test: TEST, opt: opt, krig: opt.krig || {}, under: under, ljud: Mo.Ljud(), rnd: U.rng(TEST ? 4242 : (Date.now() & 0xffffff)), slut: false, tangenter: {} };
  function matt() {
    M.B = el.clientWidth || innerWidth; M.H = el.clientHeight || innerHeight;
    // Telefonen: berättelserna delar skärmen. Bilden överst (eller till vänster), texten och valen under (eller till höger), så att inget skymmer något annat.
    var del = window.PM && PM.DELAD && PM.DELAD[def.id];
    if (del) { el.classList.add('pm-delad'); if (M.H >= M.B) M.H = Math.round(M.H * del); else M.B = Math.round(M.B * 0.5); cv.style.width = M.B + 'px'; cv.style.height = M.H + 'px'; el.style.setProperty('--pb', M.B + 'px'); el.style.setProperty('--ph', M.H + 'px'); }
    M.dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(M.B * M.dpr); cv.height = Math.round(M.H * M.dpr); M.portratt = M.H > M.B; var v = el.querySelector('.mo-vrid'); if (v) v.style.display = M.portratt ? '' : 'none'; if (def.storlek) def.storlek(M); }
  M.status = function (t) { if (status.textContent !== t) status.textContent = t; };
  M.toast = function (t, tid) { if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'mo-toast'; toastEl.setAttribute('aria-live', 'polite'); el.appendChild(toastEl); } toastEl.textContent = t; toastEl.style.opacity = 1; toastT = tid || 3.2; Mo.las(t); };
  var lastaStycken = {};
  // Ett dubbeltryck i en skumpig bil får inte svara på nästa fråga: tryck strax efter att panelen bytts räknas inte.
  var domT = 0; under.addEventListener('click', function (ev) { if (performance.now() - domT < 350) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  M.dom = function (html) {
    if (html) domT = performance.now();
    under.innerHTML = html || '';
    var nu = {}, nya = []; Array.prototype.forEach.call(under.querySelectorAll('.sg-text p'), function (p) { var t = p.textContent; nu[t] = 1; if (!lastaStycken[t] && !p.classList.contains('sg-gammal')) nya.push(t); });
    lastaStycken = nu; if (nya.length) Mo.lasFlera(nya);
  };
  function ljudKnapp() { var b = el.querySelector('[data-mo=ljud]'); b.textContent = M.ljud.pa ? '🔊' : '🔇'; }
  function stangLager() { if (lager) { lager.remove(); lager = null; } }
  // ett kort ovanpå spelet. knappar: [[text, fn, klass]]
  M.kort = function (html, knappar, etikett) {
    stangLager(); M.paus = true;
    lager = document.createElement('div'); lager.className = 'mo-lager';
    lager.innerHTML = '<div class="mo-kort" role="dialog" aria-modal="true"><div class="pm-rull">' + (etikett ? '<div class="mo-ettik">' + U.esc(etikett) + '</div>' : '') + html + '</div><div class="mo-rad">' + knappar.map(function (k, i) { return '<button class="mo-b ' + (k[2] || '') + '" data-i="' + i + '">' + U.esc(k[0]) + '</button>'; }).join('') + '</div></div>';
    el.appendChild(lager);
    lager.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); if (!b) return; ev.stopPropagation(); M.ljud.start(); M.ljud.klick(); var k = knappar[+b.getAttribute('data-i')]; if (k[1]) k[1](); });
    var f = lager.querySelector('button'); if (f && !TEST) try { f.focus({ preventScroll: true }); } catch (e) {}
    return lager;
  };
  M.fortsatt = function () { stangLager(); M.paus = false; sist = 0; };
  function hjalpHtml() { return (def.hjalp && def.hjalp.length ? '<ul>' + def.hjalp.map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ul>' : ''); }
  function intro() {
    if (FT.Tal && !TEST) { var inl = (def.intro || []).map(function (x, i) { return 'inl_' + def.id + '_' + (i + 1); }).filter(FT.Tal.finnsNu); if (inl.length) FT.Tal.foljd(inl); else if (FT.Tal.sagText) (def.intro || []).forEach(function (x) { FT.Tal.sagText(x); }); }
    M.kort(window.PM ? PM.startkort(def, U.esc, hjalpHtml()) : '<h2>' + U.esc(def.titel) + '</h2>' + (def.intro || []).map(function (s) { return '<p>' + U.esc(s) + '</p>'; }).join('') + hjalpHtml(), [[Txt('Börja ›'), function () { if (window.PM) PM.vakna(); if (FT.Tal) FT.Tal.tyst(); M.fortsatt(); if (def.borja) def.borja(M); }, 'gron']].concat(opt.fritt || !opt.klar ? [] : []), opt.etikett || '');
  }
  function pausa() {
    if (M.slut || lager) return;
    M.kort(Txt('<h2>Paus</h2>{0}', window.PM ? PM.gor(def.id) : hjalpHtml()), [[Txt('Fortsätt'), M.fortsatt, 'gron'], [Txt('Börja om'), function () { borjaOm(); }], [opt.lamnaText || Txt('Lämna'), function () { lamna(); }]]);
  }
  function borjaOm() { stangLager(); forsok++; M.forsok = forsok; M.t = 0; M.slut = false; M.dom(''); M.status(''); def.init(M); if (def.direkt || opt.direkt) { M.fortsatt(); if (def.borja) def.borja(M); } else intro(); }
  function lamna() { stang(); if (bast) bast.fors = fors; if (opt.klar) opt.klar(bast || (fors ? { grad: null, fors: fors } : null)); }
  // Slutkortet. res: { grad, rubrik, rader: [text], data, igen: bool, knapp, tyst: bool (betyget räknas men visas inte, och ingen fanfar) }
  M.klar = function (res) {
    if (M.slut) return; M.slut = true; M.paus = true;
    if (res.grad === 'nederlag') fors++;
    // ett uppdrag får göras om, men då blir det som bäst "lyckat, men dyrt"
    if (opt.uppdrag && forsok > 0 && res.grad && RANG[res.grad] > RANG.taktisk) { res.grad = 'taktisk'; res.rader = (res.rader || []).concat([Txt('Ni fick göra om det, och det tar på krafterna: lyckat, men dyrt.')]); }
    if (res.grad && (!bast || RANG[res.grad] > RANG[bast.grad])) bast = { grad: res.grad, data: res.data || null };
    else if (!res.grad && !bast) bast = { grad: null, data: res.data || null };
    if (res.grad && M.ljud.pa && !res.tyst) { if (RANG[res.grad] >= 2) M.ljud.bra(); }
    var kn = [[opt.knapp || res.knapp || (opt.fritt ? Txt('Klar') : Txt('Tillbaka till kriget ›')), lamna, 'gron']];
    if (res.igen !== false && def.igen !== false) kn.push([opt.uppdrag && !forsok && res.grad !== 'taktisk' && res.grad !== 'nederlag' ? Txt('Försök igen') : opt.uppdrag ? Txt('Gör om (som bäst lyckat, men dyrt)') : Txt('En gång till'), borjaOm]); if (window.PM) kn.push([Txt('Alla spel'), function () { stang(); PM.hem(); }]);
    setTimeout(function () {
      if (stangd) return;
      if (!res.tyst) Mo.lasFlera((res.rader || []).slice(0, 2));
      M.kort('<h2>' + U.esc(res.rubrik || def.titel) + '</h2>' + (res.grad && !res.tyst ? '<div class="mo-medalj ' + res.grad + '">' + (opt.uppdrag ? UPPGRAD[res.grad] : GRAD[res.grad]) + '</div>' : '') + (res.rader || []).slice(0, 2).map(function (r) { return '<p>' + U.esc(r) + '</p>'; }).join('') + ((res.rader || []).length > 2 ? Txt('<details class="pm-mer"><summary>Läs mer</summary>{0}</details>', res.rader.slice(2).map(function (r) { return '<p>' + U.esc(r) + '</p>'; }).join('')) : '') +
        (bast && res.grad && bast.grad !== res.grad ? Txt('<p style="font-style:italic;color:#c9b98e">Ditt bästa försök räknas: {0}.</p>', (opt.uppdrag ? UPPGRAD : GRAD)[bast.grad].toLowerCase()) : ''), kn, '');
    }, TEST ? 0 : (res.vanta == null ? 900 : res.vanta));
  };
  function stang() { if (stangd) return; stangd = true; cancelAnimationFrame(raf); removeEventListener('resize', matt); removeEventListener('keydown', tned, true); removeEventListener('keyup', tupp, true); document.removeEventListener('visibilitychange', syns); if (def.stang) def.stang(M); M.ljud.stang(); el.remove(); if (Mo._test && Mo._test.M === M) Mo._test = null; }
  M.stang = stang;
  function pos(ev) { var r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top, id: ev.pointerId, typ: ev.pointerType }; }
  cv.addEventListener('pointerdown', function (ev) { M.ljud.start(); if (M.paus || M.slut) return; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} if (def.ner) def.ner(M, pos(ev)); ev.preventDefault(); });
  cv.addEventListener('pointermove', function (ev) { if (M.paus || M.slut) return; if (def.dra) def.dra(M, pos(ev), ev.buttons > 0 || ev.pointerType === 'touch'); });
  function slapp(ev) { if (def.upp) def.upp(M, pos(ev)); }
  cv.addEventListener('pointerup', slapp); cv.addEventListener('pointercancel', slapp);
  cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  function tned(ev) {
    if (stangd) return;
    if (ev.key === 'Escape') { if (lager && M.paus && !M.slut && M.t > 0) M.fortsatt(); else pausa(); ev.preventDefault(); return; }
    if (lager || M.slut) return;
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; if (M.tangenter[k]) { ev.preventDefault(); return; } M.tangenter[k] = true;
    if (def.tangent && def.tangent(M, k, true, ev) !== false && /^(Arrow| $)/.test(ev.key)) ev.preventDefault();
  }
  function tupp(ev) { var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; delete M.tangenter[k]; if (!stangd && def.tangent && !lager) def.tangent(M, k, false, ev); }
  function syns() { if (document.hidden && !M.paus) pausa(); }
  addEventListener('resize', matt); addEventListener('keydown', tned, true); addEventListener('keyup', tupp, true); document.addEventListener('visibilitychange', syns);
  el.querySelector('.mo-topp').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var a = b.getAttribute('data-mo'); M.ljud.start();
    if (a === 'paus') pausa(); else if (a === 'ljud') { M.ljud.tyst(M.ljud.pa); try { localStorage.setItem('falttag_resa_ljud', M.ljud.pa ? 'pa' : 'av'); } catch (e) {} ljudKnapp(); }
  });
  function bild() {
    c.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); var z = window.PM && PM.ZOOM && PM.ZOOM[def.id];
    if (!z || M.B > M.H * 1.6) { def.rita(M, c); return; }      // telefonen: gå närmare i scener där figurerna annars blir för små
    c.save(); c.translate(M.B / 2, M.H / 2); c.scale(z.k, z.k); c.translate(-z.x * M.B, -z.y * M.H); def.rita(M, c); c.restore();
  }
  function ett(dt) { if (!M.paus && !M.slut) { M.t += dt; def.steg(M, dt); } else if (M.slut && def.efterSteg) def.efterSteg(M, dt); if (toastT > 0) { toastT -= dt; if (toastT <= 0 && toastEl) toastEl.style.opacity = 0; } }
  function ram(ts) { if (stangd) return; raf = requestAnimationFrame(ram); var dt = sist ? Math.min(0.1, (ts - sist) / 1000) : 0.016; sist = ts; while (dt > 0.0001) { var d = Math.min(1 / 30, dt); ett(d); dt -= d; } bild(); }
  ljudKnapp(); matt(); def.init(M);
  if (def.direkt || opt.direkt) { M.fortsatt(); if (def.borja) def.borja(M); } else intro();      // def.direkt: en fortsättning utan inledningskort (resan till Chile)
  if (TEST) { Mo._test = { M: M, steg: function (n, dt) { for (var i = 0; i < (n || 1); i++) ett(dt || 1 / 30); bild(); }, bild: bild, borja: function () { M.fortsatt(); if (def.borja) def.borja(M); }, ner: function (x, y) { if (def.ner) def.ner(M, { x: x, y: y, id: 1, typ: 'mouse' }); }, dra: function (x, y) { if (def.dra) def.dra(M, { x: x, y: y, id: 1, typ: 'mouse' }, true); }, upp: function (x, y) { if (def.upp) def.upp(M, { x: x, y: y, id: 1, typ: 'mouse' }); }, tangent: function (k, ner) { if (ner) M.tangenter[k] = true; else delete M.tangenter[k]; if (def.tangent) def.tangent(M, k, ner, {}); }, bast: function () { return bast; } }; bild(); }
  else raf = requestAnimationFrame(ram);
  return M;
};
})();
