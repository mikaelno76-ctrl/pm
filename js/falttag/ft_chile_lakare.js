/* Fälttåget – resan till Chile: tre sängar (ft_chile_lakare.js). Bara på grenen utfylld-tutorial.

   Skaparens idé: Capitana Gómez kan traumamedicin, men sjukdomar är lömska. Presidentens läkare låter henne
   se på symtom, läsa på, höra hur de sjuka mår och sedan räkna ut smittvägen. Det är samma tre sjukdomar och
   samma läkarbok som i koleran och febrarna (ft_febrar.js), men här står någon bredvid och säger vad som var fel.

     steg 1  tre sängar: vad är det? (kolera, frossa eller fläckfeber)
     steg 2  tre ställen där många har blivit sjuka: vad ska göras? (brunnen, marken eller filtarna)
     sist    kokerskan som aldrig blev sjuk, och doktorns ord på vägen

   Ingenting går att misslyckas med. Fel svar förklaras, och frågan står kvar tills den är rätt.
   FT.ChileLakare.oppna(klar) ger { ratt: antal rätt på första försöket, av: 6 } eller null om spelaren lämnar. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {}, L = FT.ChileLakare = {};
// Ren logik, för provspelaren: är svaret rätt, och vad säger doktorn?
L.svar = function (fraga, val) { return val === fraga.ratt ? { ratt: true, text: fraga.bra } : { ratt: false, text: (fraga.fel && fraga.fel[val]) || '' }; };
L.fragor = function (ov) { return ov.sangar.map(function (s) { return { typ: 'sang', d: s, val: ['kolera', 'frossa', 'flack'] }; }).concat(ov.stallen.map(function (s) { return { typ: 'stalle', d: s, val: ['brunn', 'flytta', 'koka'] }; })); };
L.oppna = function (klar) {
  var Mo = FT.Mo, U = Mo.U, C = FT.CHILE, F = FT.Febrar, O = C.LAKARE.ov, e = U.esc, Q = L.fragor(O), nr = 0, sagt = null, forsok = 0, ratt = 0, skede = 'fraga', bokOppen = false, B;
  if (!document.getElementById('cl-stil')) { var s = document.createElement('style'); s.id = 'cl-stil';
    s.textContent = '.cl{max-width:640px;margin:0 auto;padding:6px 4px 30px}.cl p{margin:9px 0;line-height:1.45;font-size:16.5px}.cl h2{font-weight:normal;color:#f0d48a;font-size:21px;margin:4px 0 2px}.cl .cl-steg{color:#c9b98e;font-size:13.5px;font-style:italic;margin:0 0 8px}' +
      '.cl .cl-kort{border:1px solid #6b5330;border-radius:10px;background:rgba(0,0,0,.25);padding:10px 14px;margin:8px 0}.cl .cl-kort b{font-weight:normal;color:#f0d48a}.cl .cl-kort small{display:block;color:#c9b98e;font-size:13.5px;font-style:italic}.cl .cl-sager{font-style:italic;color:#f2ead4;border-left:3px solid #8a7444;padding-left:10px;margin:8px 0}' +
      '.cl .cl-dok{border-left:3px solid #7a8a9a;padding:2px 0 2px 10px;margin:10px 0;color:#e9e4d2}.cl .cl-dok.ja{border-color:#8fbf73}.cl .cl-dok.nej{border-color:#c98a76}.cl .cl-dok small{display:block;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#c9b98e}' +
      '.cl .cl-val{display:flex;flex-direction:column;gap:7px;margin:10px 0}.cl .cl-val .mo-b{text-align:left;padding:10px 13px;font-size:16px}.cl .cl-val .mo-b.fel{opacity:.45;text-decoration:line-through}.cl details{border:1px solid #4a3d22;border-radius:9px;padding:6px 12px;margin:10px 0;background:rgba(0,0,0,.2)}.cl summary{color:#f0d48a;font-size:15.5px;cursor:pointer;padding:3px 0}.cl details p{font-size:15px;margin:6px 0}';
    document.head.appendChild(s); }
  var NAMN = { kolera: 'Kolera', frossa: 'Frossa', flack: 'Fläckfeber' }, provat = {};
  function sluta(r) { B.stang(); klar(r); }
  function bok() { return '<details' + (bokOppen ? ' open' : '') + '><summary>' + e(O.bok) + '</summary>' + F.SLAG.map(function (d) { return '<p><b style="color:#f0d48a;font-weight:normal">' + F.SJUK[d].namn + '.</b> ' + e(F.SJUK[d].bok) + '</p>'; }).join('') + '</details>'; }
  function visa() {
    var h, q = Q[nr], det = B.inne.querySelector('details'); if (det) bokOppen = det.open;
    if (skede === 'barare') h = '<h2>' + e(O.rubrik) + '</h2>' + O.barare.map(function (t) { return '<div class="cl-dok"><small>Doktor Fuenzalida</small>' + e(t) + '</div>'; }).join('') + '<div class="mo-kn"><button class="mo-b gron" data-a="slut">Vidare ›</button></div>';
    else if (skede === 'slut') h = '<h2>' + e(O.rubrik) + '</h2>' + O.slut.map(function (t) { var g = /^G:/.test(t); return '<div class="cl-dok"><small>' + (g ? 'Capitana Gómez' : 'Doktor Fuenzalida') + '</small>' + e(C.ren(t)) + '</div>'; }).join('') + '<p class="cl-steg">' + (ratt === Q.length ? 'Alla sex rätt på första försöket.' : ratt + ' av ' + Q.length + ' rätt på första försöket.') + '</p><div class="mo-kn"><button class="mo-b gron" data-a="klar">Till härbärget ›</button></div>';
    else {
      var d = q.d, sang = q.typ === 'sang';
      h = '<h2>' + e(O.rubrik) + '</h2><p class="cl-steg">' + e(sang ? O.steg1 : O.steg2) + ' · ' + (nr + 1) + ' av ' + Q.length + '</p>' +
        '<div class="cl-kort"><b>' + e(d.namn) + '</b>' + (sang ? '<small>' + e(d.vem) + '</small><div class="cl-sager">' + e(d.sager) + '</div><p>' + e(d.ser) + '</p>' : '<p>' + e(d.text) + '</p>') + '</div>' +
        (sagt ? '<div class="cl-dok ' + (sagt.ratt ? 'ja' : 'nej') + '" aria-live="polite"><small>Doktor Fuenzalida</small>' + e(sagt.text) + '</div>' : '') +
        (sagt && sagt.ratt ? '<div class="mo-kn"><button class="mo-b gron" data-a="nasta">' + (nr < Q.length - 1 ? (nr === O.sangar.length - 1 ? 'Till smittvägarna ›' : 'Nästa ›') : 'Vidare ›') + '</button></div>' :
          '<div class="cl-val">' + q.val.map(function (v) { return '<button class="mo-b' + (provat[v] ? ' fel' : '') + '" data-a="svar" data-v="' + v + '"' + (provat[v] ? ' disabled' : '') + '>' + e(sang ? NAMN[v] : O.val[v]) + '</button>'; }).join('') + '</div>') +
        (sang ? bok() : '');
    }
    B.inne.innerHTML = '<div class="cl">' + h + '</div>'; B.inne.scrollTop = 0;
  }
  // läs upp det nya som står på bladet: den sjuke och det man ser, eller stället, och till sist doktorns ord
  function las() {
    if (!Mo.lasFlera) return; var q = Q[nr];
    if (skede === 'barare') Mo.lasFlera(O.barare); else if (skede === 'slut') Mo.lasFlera(O.slut.map(C.ren));
    else Mo.lasFlera(q.typ === 'sang' ? [q.d.sager, q.d.ser] : [q.d.text]);
  }
  function tryck(a, v) {
    if (a === 'svar') { sagt = L.svar(Q[nr].d, v); forsok++; if (sagt.ratt) { if (forsok === 1) ratt++; B.ljud.bra(); } else { provat[v] = true; B.ljud.klick(); } if (FT.Tal && FT.Tal.tyst && !Mo.TEST) FT.Tal.tyst(); if (Mo.las) Mo.las(sagt.text); visa(); }      // den som har svarat har läst färdigt: doktorn avbryter uppläsningen
    else if (a === 'nasta') { nr++; sagt = null; forsok = 0; provat = {}; if (nr >= Q.length) { nr = Q.length - 1; skede = 'barare'; } visa(); las(); }
    else if (a === 'slut') { skede = 'slut'; visa(); las(); }
    else if (a === 'klar') sluta({ ratt: ratt, av: Q.length });
  }
  B = Mo.blad('Resan till Chile · Tre sängar', { lamna: function () { sluta(null); } });
  B.inne.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-a]'); if (!b || b.disabled) return; B.ljud.start(); tryck(b.getAttribute('data-a'), b.getAttribute('data-v')); });
  if (Mo.TEST) Mo._test = { tryck: tryck, Q: Q, lage: function () { return { nr: nr, skede: skede, ratt: ratt, sagt: sagt }; }, M: { stang: function () { B.stang(); } } };
  visa(); las();
  return B;
};
if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
