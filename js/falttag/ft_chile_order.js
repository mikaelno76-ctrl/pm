/* Fälttåget – rådgivaren i Chile: att skriva en order (ft_chile_order.js).
   En del av resan till Chile (ft_chile.js). Presidentens sekreterare tar spelaren åt sidan och förklarar
   vad en order måste innehålla, och sedan får spelaren skriva två: en lapp till ett sändebud och en order
   till en officer. Fyra led ska stå i varje. De led som saknas fyller mottagaren i själv, och det hörs
   i hans rapport. En AI avgör vilka led som finns när en sådan är tillgänglig (FT.Hjarna), annars nyckelord.
   Texterna ligger i ft_chile_manus.js (C.ORDER). Logiken (O.tolka, O.utfall) går att köra i Node. */
(function (rot) {
'use strict';
var FT = rot.FT = rot.FT || {}, O = FT.ChileOrder = {};
function C() { return FT.CHILE.ORDER; }
// Nyckelord för varje led. De är frikostiga: övningen ska belöna den som har tänkt på saken, inte den som stavar rätt.
O.ORD = {
  dipl: {
    mal: /ta reda på|fråga|få veta|hör efter|ta upp|vad (de|han|peru|konsuln)[a-zåäö ]* (vill|kan|behöver|erbjuder|ger|önskar)|stöd|allians|förbund|vänskap|avtal|gevär|handel|förhandla om|uppnå|syftet|målet/,
    ton: /vänlig|artig|hövlig|lugn|varm|respekt|ödmjuk|lyssna|försiktig|rak\b|bestämd|vördnad|tonen|ton\b|belevad|tålmodig|korrekt/,
    grans: /lova (inget|ingenting|inte|aldrig)|inga löften|inte lova|utan att lova|får (du )?inte|högst\b|inga (pengar|trupper|soldater|vapen|män)|inget bindande|ge inte|avslöja inte|säg inte|nämn inte|skriv inte under|gå inte med på/,
    fel: /\bom (han|de|konsuln|peruanen|det|du|någon)\b|\bfrågar han\b|\bkräver han\b|annars|kom tillbaka|rapportera|gå därifrån|avbryt|framför(a)? frågan|skicka bud|hänvisa|vet du inte/
  },
  strid: {
    mal: /kanon|flagga|kullen|\bta\b|anfall|\bfall\b|flankera|skydda|\bhåll\b|fördröj|artilleri|batteri|bind|stör|spärra|jaga/,
    'var': /vänster|höger|\brunt\b|bakom|åsen|sänkan|kullens|flanken|i ryggen|bakifrån|skogen|vägen|krönet|norr|söder|öster|väster/,
    nar: /\bnär\b|signal|trumpet|genast|vänta|så snart|\bförst\b|efter att|klockan|stötar|tecken|\btills\b|samtidigt/,
    fel: /\bom (de|fienden|kanonerna|det|ni|du|infanteriet)\b|\bvänder de\b|annars|dra (dig|er) tillbaka|retirera|\bvik\b|gå tillbaka|samlas|skicka bud|rapportera|bryt/
  }
};
// Vilka led som står i texten: { mal: true, … }
O.tolka = function (text, ovn) {
  var t = String(text || '').toLowerCase(), ut = {}, R = O.ORD[ovn]; C()[ovn].led.forEach(function (l) { ut[l] = t.length > 3 && R[l].test(t); }); return ut;
};
// Ett svar från en AI: { mal: true, ton: false, … }. Bara de led som hör till övningen räknas.
O.fran = function (j, ovn) { var ut = {}; C()[ovn].led.forEach(function (l) { ut[l] = !!(j && (j[l] === true || j[l] === 'ja')); }); return ut; };
// Mottagarens rapport, rådgivarens dom och vad som fattades
O.utfall = function (ovn, har) {
  var X = C()[ovn], n = 0, rader = [], saknas = [];
  X.led.forEach(function (l) { if (har[l]) { n++; rader.push(X.ja[l]); } else { rader.push(X.nej[l]); saknas.push(X.namn[l]); } });
  return { n: n, rader: rader, dom: X.dom[n === X.led.length ? 2 : n >= 2 ? 1 : 0], saknas: saknas };
};
O.aiSystem = function (ovn) {
  var X = C()[ovn];
  return 'Du bedömer en order som en befälhavare år 1864 har skrivit till ' + X.vem + '. Avgör för vart och ett av fyra led om det verkligen står i ordern, uttryckligt nog för att en klok man som aldrig har träffat avsändaren ska veta vad han ska göra. Var sträng men rättvis: ett led räknas bara om det sägs, inte om det går att gissa.\n' +
    'Leden: ' + X.led.map(function (l) { return '"' + l + '" = ' + X.namn[l]; }).join('; ') + '.\n' +
    'Svara med enbart JSON: {' + X.led.map(function (l) { return '"' + l + '":true'; }).join(',') + '} med true eller false för varje led.';
};

// ── skärmen ──
// opt.fran: hoppa över de första raderna i inledningen, när de redan har sagts i inbjudan (ft_chile.js)
O.oppna = function (klar, opt) {
  var Mo = FT.Mo, U = Mo.U, H = FT.Hjarna, M = FT.CHILE, e = U.esc, fran = (opt && opt.fran) || 0, steg = 0, res = { dipl: null, strid: null }, sista = {}, vantar = false, rost = null, B;
  if (!document.getElementById('co-stil')) { var s = document.createElement('style'); s.id = 'co-stil';
    s.textContent = '.co{max-width:640px;margin:0 auto;padding:6px 4px 30px}.co p{margin:9px 0;line-height:1.45;font-size:17px}.co p.rost{color:#f0d48a;font-style:italic}.co p.rep{color:#e9e4d2;font-style:italic;border-left:3px solid #6b5330;padding-left:10px}.co h2{font-weight:normal;color:#f0d48a;font-size:21px;margin:4px 0 8px}' +
      '.co textarea{width:100%;box-sizing:border-box;min-height:120px;border-radius:8px;border:1px solid #6b5330;background:#17130c;color:#f2ead4;font:16.5px/1.4 Georgia,serif;padding:10px;margin-top:6px}.co .co-led{margin:10px 0;padding:8px 12px;border-radius:8px;background:rgba(0,0,0,.25);font-size:15.5px;line-height:1.4}.co .co-led b{font-weight:normal;color:#f0d48a}.co .ja{color:#a9d6a0}.co .nej{color:#e6a08a}';
    document.head.appendChild(s); }
  function stycken(l, klass) { return l.map(function (x) { var v = M.vem(x); return '<p class="' + (klass || (v === 'berattare' ? '' : 'rost')) + '">' + e(M.ren(x)) + '</p>'; }).join(''); }
  function las(l) { if (Mo.lasFlera) Mo.lasFlera(l.map(M.ren)); }
  function sluta(r) { if (rost) { try { rost.stopp(); } catch (x) {} } B.stang(); klar(r); }
  function visa() {
    var X, h, ovn = steg === 1 || steg === 2 ? 'dipl' : 'strid';
    if (steg === 0) { h = '<h2>Rådgivaren</h2>' + stycken(C().intro.slice(fran)) + '<div class="mo-kn"><button class="mo-b gron" data-a="fram">Pröva med ett sändebud ›</button></div>'; las(C().intro.slice(fran)); }
    else if (steg === 1 || steg === 3) {
      X = C()[ovn]; h = '<h2>' + e(X.rubrik) + '</h2>' + stycken(X.lage) + '<p>' + e(X.uppgift) + '</p><textarea id="co-text" maxlength="600" placeholder="' + e(X.plats) + '">' + e(sista[ovn] || '') + '</textarea>' +
        '<div class="mo-kn">' + (H && H.kanRost && H.kanRost() ? '<button class="mo-b liten" data-a="mik">🎤 Prata in</button>' : '') + '<button class="mo-b gron" data-a="skicka">' + (ovn === 'dipl' ? 'Ge lappen till Rojas ›' : 'Skicka ryttaren ›') + '</button></div><div id="co-status" class="mo-liten" aria-live="polite"></div>' +
        '<p class="mo-liten" style="margin-top:14px">Eller ta en färdig, och se vad som händer:</p><div class="mo-kn">' + X.fardiga.map(function (f, i) { return '<button class="mo-b liten" data-a="fardig" data-i="' + i + '">' + e(f[0]) + '</button>'; }).join('') + '</div>';
      if (!sista[ovn + '_last']) { sista[ovn + '_last'] = 1; las(X.lage); }
    } else if (steg === 2 || steg === 4) {
      X = C()[ovn]; var u = res[ovn];
      h = '<h2>' + (ovn === 'dipl' ? 'Rojas kommer tillbaka' : 'Kapten Urrutia rapporterar') + '</h2><div class="co-led"><b>Det du skrev:</b> ' + e(sista[ovn]) + '</div>' + stycken(u.rader, 'rep') + stycken([u.dom]) +
        '<div class="co-led">' + X.led.map(function (l) { return '<div class="' + (u.har[l] ? 'ja' : 'nej') + '">' + (u.har[l] ? '✓' : '✗') + ' ' + e(X.namn[l].charAt(0).toUpperCase() + X.namn[l].slice(1)) + '</div>'; }).join('') + '</div>' +
        '<div class="mo-kn">' + (u.n < X.led.length ? '<button class="mo-b" data-a="om">Skriv om den</button>' : '') + '<button class="mo-b gron" data-a="fram">' + (ovn === 'dipl' ? 'Vidare till ordern på fältet ›' : 'Vidare ›') + '</button></div>';
      las(u.rader.concat([u.dom]));
    } else { h = '<h2>Rådgivaren</h2>' + stycken(C().slut) + '<div class="mo-kn"><button class="mo-b gron" data-a="klar">Till Playa Ancha ›</button></div>'; las(C().slut); }
    B.inne.innerHTML = '<div class="co">' + h + '</div>'; B.inne.scrollTop = 0;
  }
  function avgor(ovn, text) {
    text = String(text || '').trim(); var st = B.inne.querySelector('#co-status'); if (!text) { if (st) st.textContent = 'Skriv något först, eller ta en färdig.'; return; } if (vantar) return;
    sista[ovn] = text;
    function klart(har) { vantar = false; var u = O.utfall(ovn, har); u.har = har; if (!res[ovn] || u.n > res[ovn].basta) u.basta = u.n; else u.basta = res[ovn].basta; res[ovn] = u; steg = ovn === 'dipl' ? 2 : 4; visa(); }
    if (H && H.finns && H.finns()) { vantar = true; if (st) st.textContent = ovn === 'dipl' ? 'Rojas går ner mot hamnen …' : 'Ryttaren försvinner bakom åsen …';
      H.fraga(O.aiSystem(ovn), [{ role: 'user', content: 'Ordern:\n<<<\n' + text.slice(0, 600) + '\n>>>' }], { tier: 'default', max: 200 }).then(function (t) { klart(O.fran(H.json(t), ovn)); }).catch(function () { klart(O.tolka(text, ovn)); }); }
    else klart(O.tolka(text, ovn));
  }
  B = Mo.blad('Resan till Chile · Rådgivaren', { lamna: function () { sluta(null); } });
  B.inne.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), ovn = steg <= 2 ? 'dipl' : 'strid', ta = B.inne.querySelector('#co-text'); B.ljud.start(); B.ljud.klick();
    if (a === 'fram') { steg++; visa(); }
    else if (a === 'om') { steg--; visa(); }
    else if (a === 'skicka') avgor(ovn, ta.value);
    else if (a === 'fardig') { ta.value = C()[ovn].fardiga[+b.getAttribute('data-i')][1]; avgor(ovn, ta.value); }
    else if (a === 'mik') { if (rost) { rost.stopp(); return; } var bas = ta.value ? ta.value + ' ' : ''; b.textContent = '⏹ Klar'; rost = H.rost(function (t) { ta.value = bas + t; }, function () { rost = null; b.textContent = '🎤 Prata in'; }, function (f) { rost = null; b.textContent = '🎤 Prata in'; var st = B.inne.querySelector('#co-status'); if (st) st.textContent = f; }); }
    else if (a === 'klar') sluta({ dipl: res.dipl ? res.dipl.basta : 0, strid: res.strid ? res.strid.basta : 0 });
  });
  visa();
  return B;
};
if (typeof module !== 'undefined' && module.exports) module.exports = O;
})(typeof window !== 'undefined' ? window : globalThis);
