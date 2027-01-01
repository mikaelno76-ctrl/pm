/* Fälttåget – berättelser med val (ft_saga.js). Gemensam motor för de uppdrag som berättas i text
   ovanpå en levande bild: natten i Chacoskogen, typen i hamnen, kejsarens brev och andra.

   En saga är en samling noder. Varje nod har text (stycken som kommer ett i taget) och val.
     nod = { text: [..] eller function (S, M), val: [{ t, liten, om(S), gor(S, M), till: 'nod' eller function (S, M) }],
             vid(S, M) när noden öppnas, slut(S, M) → { grad, rubrik, rader, data } om berättelsen tar slut här }
   Bilden ritas av sagans egen rita(M, c, S), och steg(M, dt, S) går hela tiden, också medan spelaren läser.
   FT.Mo.Saga(def) ger en färdig definition till FT.Mo.scen. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;
(function () {
  var s = document.createElement('style');
  s.textContent = '.sg-ruta{max-width:720px;margin:0 auto;background:linear-gradient(rgba(18,14,9,.9),rgba(10,8,5,.95));border:1px solid rgba(138,116,68,.7);border-radius:12px;padding:12px 16px 12px;max-height:46vh;overflow-y:auto;touch-action:pan-y;box-sizing:border-box}' +
    '.sg-text p{margin:0 0 9px;font-size:16.5px;line-height:1.5;color:#eadfc4;animation:sg-in .7s ease both}.sg-text p.sg-rost{font-style:italic;color:#f0d9a2}.sg-text p.sg-gammal{opacity:.62;animation:none}' +
    '.sg-val{display:flex;flex-direction:column;gap:7px;margin-top:4px}.sg-val .mo-b{text-align:left;padding:9px 13px;font-size:16px;animation:sg-in .5s ease both}.sg-val .mo-b small{display:block;font-size:13px;font-style:italic;color:#d9c9a0;margin-top:2px}' +
    '.sg-val .mo-b.sg-fram{align-self:flex-end;text-align:center;min-width:110px}.sg-rad{font-size:13.5px;color:#c9b98e;font-style:italic;margin:0 0 6px}' +
    '@keyframes sg-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.sg-text p,.sg-val .mo-b{animation:none}}' +
    '@media (max-height:520px){.sg-ruta{max-height:58vh;padding:8px 12px}.sg-text p{font-size:15px;margin-bottom:6px}.sg-val .mo-b{padding:7px 11px;font-size:15px;min-height:38px}}';
  document.head.appendChild(s);
})();

Mo.Saga = function (def) {
  function nod(M) { return def.noder[M.sg.nod]; }
  function stycken(M) { var n = nod(M), t = typeof n.text === 'function' ? n.text(M.sg.S, M) : n.text; return (t || []).filter(Boolean); }
  function valen(M) { var n = nod(M), v = typeof n.val === 'function' ? n.val(M.sg.S, M) : n.val; return (v || []).filter(function (x) { return !x.om || x.om(M.sg.S, M); }); }
  function rita(M) {
    var g = M.sg, st = g.st, h = '<div class="sg-ruta" role="group">' + (def.rad && def.rad(g.S, M) ? '<div class="sg-rad">' + U.esc(def.rad(g.S, M)) + '</div>' : '') + (def.vem && def.vem(st[Math.min(g.i, st.length - 1)]) ? '<div class="sg-vem">' + U.esc(def.vem(st[Math.min(g.i, st.length - 1)])) + '</div>' : '') + '<div class="sg-text" aria-live="polite">', i;
    for (i = Math.max(0, Math.min(g.i, st.length - 1)); i <= g.i && i < st.length; i++) { var t = st[i], rost = t.charAt(0) === '–' || t.charAt(0) === '"'; h += '<p class="' + (rost ? 'sg-rost' : '') + (i < g.i ? ' sg-gammal' : '') + '">' + U.esc(t) + '</p>'; }
    h += '</div><div class="sg-val">';
    if (g.i < st.length - 1) h += Txt('<button class="mo-b sg-fram" data-sg="fram">Vidare ›</button>');
    else g.val.forEach(function (v, k) { h += '<button class="mo-b' + (v.gron ? ' gron' : '') + '" data-sg="val" data-k="' + k + '">' + U.esc(v.t) + (v.liten ? '<small>' + U.esc(typeof v.liten === 'function' ? v.liten(g.S, M) : v.liten) + '</small>' : '') + '</button>'; });
    M.dom(h + '</div>');
    g.tal = 0; g.tyst = 0;
  }
  function ga(M, id) {
    var g = M.sg; g.nod = id; g.i = 0; g.tNod = 0; g.tRad = 0; g.steg++;
    var n = def.noder[id]; if (!n) throw new Error(Txt('Sagan {0} saknar noden {1}', def.id, id));
    if (n.vid) n.vid(g.S, M);
    if (n.slut) { var res = n.slut(g.S, M); if (res) { g.st = stycken(M); g.val = []; if (g.st.length) { g.i = g.st.length - 1; rita(M); } else M.dom(''); M.klar(res); return; } }
    g.st = stycken(M); g.val = valen(M);
    if (!g.st.length && !g.val.length) throw new Error(Txt('Noden {0} är tom', id));
    rita(M);
  }
  function fram(M) { var g = M.sg; if (g.i < g.st.length - 1) { g.i++; g.tRad = 0; rita(M); } }
  // Telefonen: när rösten har läst klart kommer nästa stycke av sig själv, som i en film med text. Ett tryck går fortare. Utan ljud väntar texten på ett tryck.
  function sjalv(M, dt) {
    var g = M.sg, T = FT.Tal; if (!T || !T.spelar || g.i >= g.st.length - 1) return;
    if (T.spelar()) { g.tal = 1; g.tyst = 0; } else if (g.tal) { g.tyst += dt; if (g.tyst > 0.7) { g.tal = 0; fram(M); } }
  }
  function valj(M, k) {
    var g = M.sg, v = g.val[k]; if (!v || M.slut) return;
    if (v.gor) v.gor(g.S, M);
    var till = typeof v.till === 'function' ? v.till(g.S, M) : v.till;
    if (till) ga(M, till); else { g.st = stycken(M); g.val = valen(M); g.i = Math.max(0, g.st.length - 1); rita(M); }
  }
  return {
    id: def.id, titel: def.titel, intro: def.intro, hjalp: def.hjalp || [Txt('Läs, och välj. Det finns ingen klocka om inget annat sägs.'), Txt('Tangenter: mellanslag går vidare, siffrorna väljer.')], liggande: def.liggande,
    init: function (M) {
      M.sg = { S: {}, nod: null, i: 0, st: [], val: [], steg: 0, tNod: 0, tRad: 0, ga: function (id) { ga(M, id); }, fram: function () { fram(M); }, valj: function (k) { valj(M, k); }, om: function () { rita(M); } };
      M.lugn = Mo.lugnt();
      if (def.init) def.init(M.sg.S, M);
      if (!M.sg.kopplad) { M.sg.kopplad = true; }
      if (!M.under._sg) { M.under._sg = true; M.under.addEventListener('click', function (ev) { var b = ev.target.closest('[data-sg]'); if (!b || M.paus) return; M.ljud.start(); M.ljud.klick(); if (b.getAttribute('data-sg') === 'fram') fram(M); else valj(M, +b.getAttribute('data-k')); }); }
      M.dom('');
    },
    borja: function (M) { ga(M, def.start); },
    steg: function (M, dt) { M.sg.tNod += dt; M.sg.tRad += dt; sjalv(M, dt); if (def.steg) def.steg(M, dt, M.sg.S); },
    efterSteg: function (M, dt) { if (def.steg) def.steg(M, dt, M.sg.S); },
    rita: function (M, c) { def.rita(M, c, M.sg.S); },
    ner: function (M, p) { if (def.ner) { def.ner(M, p, M.sg.S); return; } if (M.sg.i < M.sg.st.length - 1 && M.sg.tRad > 0.35) fram(M); },
    tangent: function (M, k, ner) {
      if (!ner) return;
      if (k === ' ' || k === 'Enter') { if (M.sg.i < M.sg.st.length - 1) fram(M); else if (M.sg.val.length === 1) valj(M, 0); }
      else if (/^[1-9]$/.test(k) && M.sg.i >= M.sg.st.length - 1) valj(M, +k - 1);
    },
    stang: def.stang
  };
};
})();
