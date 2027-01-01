/* Fälttåget – duellen i palatset (ft_duellen.js). Värjor och ord, som i de gamla äventyrsspelen.

   López säger sitt och hugger. Spelaren svarar med ett argument, om han har ett som passar, och parerar.
   Bra argument gör ingen till en bättre fäktare: paraden är en sak för sig, och den blir svårare för
   varje omgång. Men runt omkring står tre människor och lyssnar, och den som håller ut så länge att
   argumenten blir sagda vinner över dem. Då sänker vakterna vapnen.

   Argumenten kommer från natten i tältet (S.arg) och från papperslapparna. Varianten "resning" är
   palatset 1867, efter ett förlorat Curupayty: då har folket på torget gett spelaren orden. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;
// López ord och det som biter på dem. Samma argument som i tältet (ft_prat_data.js), så att den som lyssnade där känner igen dem.
var ORD = {
  arv: { arg: Txt('Ett land som hänger på en enda man dör med honom.'), mot: Txt('Ett land behöver en hand, inte hundra!') },
  fel: { arg: Txt('Den som ingen vågar säga emot får aldrig veta när han har fel.'), mot: Txt('Ett råd som grälar förlorar slaget medan det grälar!') },
  kongress: { arg: Txt('En omröstning där ingen kan säga nej är ingen omröstning.'), mot: Txt('Kongressen gav mig makten enhälligt!') },
  soldater: { arg: Txt('Den som slåss för något eget håller ut längre än den som slåss för en herre.'), mot: Txt('Fosterlandet behöver ett ansikte att dö för!') },
  tidningen: { arg: Txt('En regering som bara hör sitt eget eko går vilse.'), mot: Txt('I krig är en fri press fiendens bästa spion!') },
  folket: { arg: Txt('De som bär kriget har aldrig fått frågan.'), mot: Txt('Kvinnorna skänker sina smycken frivilligt!') },
  freden: { arg: Txt('Om landet inte klarar sig utan er har ni byggt det fel.'), mot: Txt('Utan mig delar de landet mellan sig på en vecka!') },
  efterat: { arg: Txt('Bara en lag som gäller också den starkaste skyddar landet mot nästa starke man.'), mot: Txt('Lagar är papper. Det är bajonetter som gäller!') }
};
var ALLA = Object.keys(ORD);
var HUGG = [{ id: 'hog', text: Txt('Han höjer värjan mot ditt huvud.'), parad: Txt('Hög parad') }, { id: 'lag', text: Txt('Klingan sveper lågt, mot dina ben.'), parad: Txt('Låg parad') }, { id: 'stot', text: Txt('Han gör ett utfall, rakt mot bröstet.'), parad: Txt('Vik undan') }];
var TRE = {
  kanda: [{ namn: Txt('Don Saturio, tryckaren'), vid: 1, rad: Txt('Don Saturio tar av sig mössan. Han håller den mot bröstet, som i kyrkan.') }, { namn: Txt('Ña Dolores från torget'), vid: 3, rad: Txt('Ña Dolores går ett steg fram ur skuggan. Hon är inte rädd längre, och det syns.') }, { namn: Txt('Löjtnant Aquino'), vid: 5, rad: Txt('Löjtnant Aquino sänker sin värja.') }],
  okanda: [{ namn: Txt('En gammal tjänare'), vid: 3, rad: Txt('Den gamle tjänaren ställer ifrån sig ljusstaken. Han har slutat låtsas att han inte hör.') }, { namn: Txt('En kvinna från köket'), vid: 5, rad: Txt('Kvinnan från köket går ett steg fram ur skuggan.') }, { namn: Txt('Vaktlöjtnanten'), vid: 7, rad: Txt('Vaktlöjtnanten sänker sin värja.') }],
  resning: [{ namn: Txt('En student från torget'), vid: 2, rad: Txt('Studenten i dörren upprepar dina ord, högt, så att de hörs ut i trappan.') }, { namn: Txt('En änka med ett barn på armen'), vid: 4, rad: Txt('Änkan går rakt in i salen och ställer sig mitt på golvet. Ingen vakt rör henne.') }, { namn: Txt('Vaktlöjtnanten'), vid: 6, rad: Txt('Vaktlöjtnanten sänker sin värja.') }]
};
function blanda(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

function nyRunda(M) {
  var S = M.s; if (!S.lek.length) S.lek = blanda(ALLA.filter(function (a) { return !S.sagt[a]; }), M.rnd);
  S.runda++; S.ord = S.lek.shift(); S.hugg = HUGG[Math.floor(M.rnd() * 3)]; S.fas = 'ord'; S.valt = null; S.tPose = 0;
  if (FT.Tal && !M.test) FT.Tal.ko(['talt_' + S.ord + '_mot']);
  // telefonen: tre svar att välja mellan, det rätta och två andra
  var val = blanda([S.ord].concat(blanda(S.har.filter(function (a) { return !S.sagt[a] && a !== S.ord; }), M.rnd).slice(0, 2)), M.rnd);
  M.dom(Txt('<div class="sg-ruta"><div class="sg-rad">López säger:</div><div class="sg-text"><p class="sg-rost">– {0}</p></div><div class="sg-val">{1}</div></div>', U.esc(ORD[S.ord].mot), val.map(function (a) { return '<button class="mo-b" data-d="ord" data-a="' + a + '">' + U.esc(ORD[a].arg) + '</button>'; }).join('')));
}
function paradFas(M) {
  var S = M.s; S.fas = 'parad'; S.tid = S.fonster = Math.max(2.4, 4.2 - 0.18 * S.runda) * (M.test ? 100 : 1);
  var kn = [HUGG[0], HUGG[2], HUGG[1]];      // telefonen: paraderna ligger alltid på samma plats, hög överst och låg nederst
  M.dom('<div class="sg-ruta"><div class="sg-text"><p>' + U.esc(S.hugg.text) + '</p></div><div style="flex:none;height:12px;background:rgba(0,0,0,.5);border-radius:4px;margin:2px 0 10px;overflow:hidden"><div id="du-tid" style="height:100%;width:100%;background:#d9b45a"></div></div><div class="mo-kn pm-parad">' +
    kn.map(function (h) { return '<button class="mo-b" data-d="parad" data-h="' + h.id + '">' + h.parad + '</button>'; }).join('') + '</div></div>');
}
function efter(M, traff) {
  var S = M.s, rader = [], a = S.valt, ratt = a && a === S.ord;
  if (traff) { S.uth--; S.blixt = 0.4; S.rygg = 0.001; M.ljud.brus(0.2, 900, 0.8, 0.3); M.ljud.illa(); rader.push(S.uth > 0 ? Txt('Klingan går igenom din gard. Du tvingas ett steg bakåt, mot väggen.') : Txt('Klingan slår värjan ur din hand.')); }
  else { M.ljud.klang(1); rader.push(Txt('Stål mot stål. Du håller din plats.')); }
  if (ratt) {
    S.sagt[a] = true; S.antal++; if (FT.Tal && !M.test) FT.Tal.ko(['talt_' + a + '_arg']); rader.push(Txt('Dina ord hänger kvar i salen. López svarar inte genast, för första gången i kväll.'));
    S.tre.forEach(function (p, i) { if (p.vid === S.antal) { S.vunna = i + 1; rader.push(p.rad); M.ljud.bra(); } });
  } else if (a) rader.push(Txt('– Det var inte det jag sade, fnyser López. Svara på det jag säger! Orden får du spara till rätt tillfälle.'));
  S.sist = rader.join(' ');
  if (S.antal >= S.behov) { S.fas = 'slut'; S.seger = true; S.slutT = 0; M.dom('<div class="sg-ruta"><div class="sg-text"><p>' + U.esc(S.sist) + '</p></div></div>'); return; }
  var slutOrd = S.har.every(function (x) { return S.sagt[x]; });           // inget mer att säga, eller armen är slut
  if (S.uth > 0 && (slutOrd || S.runda >= 14)) { S.sist += slutOrd ? Txt(' Du har inga fler ord, och López vet det. Han fäktar nu bara för att bli klar.') : Txt(' Armen lyder inte längre.'); S.uth = 0; }
  if (S.uth > 0) { S.fas = 'mellan'; S.mellanT = ratt ? 4.2 : 3.4; M.dom(Txt('<div class="sg-ruta"><div class="sg-rad">{0}</div><div class="sg-text">{1}</div><div class="sg-val"><button class="mo-b sg-fram" data-d="vidare">Vidare ›</button></div></div>', ratt ? Txt('Rätt svar, {0} av {1}', S.antal, S.behov) : Txt('Sagda argument: {0} av {1}', S.antal, S.behov), rader.map(function (r) { return '<p' + (r.charAt(0) === '–' ? ' class="sg-rost"' : '') + '>' + U.esc(r) + '</p>'; }).join(''))); return; }
  if (S.uth <= 0) { S.fas = 'slut'; S.seger = false; S.slutT = 0; M.dom('<div class="sg-ruta"><div class="sg-text"><p>' + U.esc(S.sist) + '</p></div></div>'); return; }
  nyRunda(M);
}
function slut(M) {
  var S = M.s, res = S.variant === 'resning';
  if (S.seger) M.klar({ grad: S.uth >= 4 ? 'lysande' : 'seger', rubrik: Txt('Vakterna sänker vapnen'), rader: [Txt('Bakom löjtnanten sänker vakterna sina gevär, en efter en. Ingen har gett order om det.'), Txt('López står kvar med värjan i handen och ser sig om i sin egen sal. Det finns ingen kvar att befalla. Han har fortfarande inte förlorat duellen, och det spelar ingen roll.'), res ? Txt('Utanför, på torget, har någon börjat ringa i kyrkklockorna.') : Txt('Utanför, i den tomma staden, tänds ett ljus i ett fönster. Sedan ett till.')], igen: false, data: { sagda: S.antal, uth: S.uth } });
  else M.klar({ grad: 'nederlag', rubrik: Txt('López har ett svar på allt'), rader: [S.har.length < S.behov ? Txt('Du hade {0} argument, och det hade behövts {1} för att nå alla tre som stod och lyssnade. Orden tog slut före krafterna.', S.har.length, S.behov) : Txt('Du sade {0} av de {1} argument som hade behövts. Sedan orkade armen inte mer.', S.antal, S.behov), Txt('De tre i skuggan ser ner i golvet. Vakterna leder bort dig.')], data: { sagda: S.antal } });
}

var DEF = {
  id: 'duellen', titel: Txt('Duellen i palatset'), igen: true,
  intro: ['Palatset är tomt, så när som på vakten. López har kommit för att hämta det han inte vill lämna kvar, och du väntar på honom i stora salen med en värja.', 'Han är en bättre fäktare än du. Men det står tre människor i skuggan och lyssnar.'],
  hjalp: ['López säger något och hugger. Svara med det argument som biter på just det han säger, om du har det. Annars parerar du utan ord.', 'Sedan paraden: tryck på den som stämmer med hugget, innan tiden är ute. Den blir kortare för varje omgång.', 'Argument gör dig inte till en bättre fäktare. Men när tillräckligt många är sagda har du vunnit över de tre.', 'Ett argument på fel ställe går inte förlorat. Det sparas.'],
  init: function (M) {
    var k = M.krig || {}, variant = k.variant || (M.opt && M.opt.variant) || '', fritt = !!(M.opt && M.opt.fritt), har = (k.arg || []).filter(function (a) { return ORD[a]; });
    if (fritt || variant === 'resning') har = ALLA.slice();
    var kanda = !!(k.flag && k.flag.lappar), tre = variant === 'resning' ? TRE.resning : (kanda || fritt) ? TRE.kanda : TRE.okanda;
    M.s = { variant: variant, har: har, sagt: {}, antal: 0, behov: tre[2].vid, tre: tre, vunna: 0, uth: 5, runda: 0, lek: [], sist: '', fas: 'ord', blixt: 0, rygg: 0, tPose: 0 };
    M.ljud.slinga('sal', 200, 0.4, 'lowpass'); M.ljud.styrka('sal', 0.03, 1);
    if (!M.under._du) { M.under._du = true; M.under.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-d]'), S = M.s; if (!b || M.paus) return; M.ljud.start();
      if (b.getAttribute('data-d') === 'ord' && S.fas === 'ord') { S.valt = b.getAttribute('data-a') || null; M.ljud.klick(); paradFas(M); }
      else if (b.getAttribute('data-d') === 'vidare' && S.fas === 'mellan') nyRunda(M);
      else if (b.getAttribute('data-d') === 'parad' && S.fas === 'parad') efter(M, b.getAttribute('data-h') !== S.hugg.id);
    }); }
    M.dom('');
  },
  borja: function (M) {
    var S = M.s;
    M.dom(Txt('<div class="sg-ruta"><div class="sg-text"><p>{0}</p><p>I skuggan står {1}.</p><p class="sg-rost">– Så det är du, säger López, och drar sin värja. Då får du säga det du har att säga medan du kan.</p></div><div class="sg-val"><button class="mo-b gron" data-d="start">En garde</button></div></div>', S.variant === 'resning' ? Txt('Folket på torget har gett dig orden. Du har alla åtta argument.') : S.har.length === 1 ? Txt('Du har 1 argument med dig. För att vinna över alla tre behövs {0}.', S.behov) : Txt('Du har {0} argument med dig. För att vinna över alla tre behövs {1}.', S.har.length, S.behov), U.esc(S.tre.map(function (p) { return p.namn.charAt(0).toLowerCase() + p.namn.slice(1); }).join(', ').replace(/, ([^,]*)$/, Txt(' och $1')))));
    M.under.querySelector('[data-d=start]').addEventListener('click', function (ev) { ev.stopPropagation(); M.ljud.start(); M.ljud.klang(0.8); nyRunda(M); });
  },
  steg: function (M, dt) {
    var S = M.s; S.tPose += dt; if (S.blixt) S.blixt = Math.max(0, S.blixt - dt); if (S.rygg) { S.rygg += dt; if (S.rygg > 0.6) S.rygg = 0; }
    if (S.fas === 'parad') { S.tid -= dt; var e = document.getElementById('du-tid'); if (e) { e.style.width = Math.max(0, 100 * S.tid / S.fonster) + '%'; if (S.tid / S.fonster < 0.35) e.style.background = '#d9584a'; } if (S.tid <= 0) efter(M, true); }
    if (S.fas === 'mellan') { S.mellanT -= dt; if (S.mellanT <= 0 && !(FT.Tal && FT.Tal.spelar && FT.Tal.spelar())) nyRunda(M); }
    if (S.fas === 'slut') { S.slutT += dt; if (S.slutT > 2.2) slut(M); }
  },
  rita: ritaDuell
};

// Bilden har egen tidshistorik och eget slumptal. Inget i ritningen skriver i M.s
// eller drar ur den kortlek som avgör repliker och hugg.
var bilder = new WeakMap(), banor = new Map();
var guld = '#d3984a', ljus = '#ffe4a0', kant = '#110e19';
function blandaTal(a, b, t) { return a + (b - a) * t; }
function mjuk(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
function farger(g, toner) {
  toner.forEach(function (ton, i) { g.addColorStop(i / (toner.length - 1), ton); });
  return g;
}
function ton(c, x, y, u, v, toner) { return farger(c.createLinearGradient(x, y, u, v), toner); }
function ruta(c, f, x, y, b, h) { c.fillStyle = f; c.fillRect(x, y, b, h); }
function oval(c, f, x, y, a, b) {
  c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b || a, 0, 0, 2 * Math.PI); c.fill();
}
function sken(c, x, y, r, rgb, a) {
  var g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
  g.addColorStop(0.38, 'rgba(' + rgb + ',' + a * 0.44 + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ruta(c, g, x - r, y - r, 2 * r, 2 * r);
}
function form(c, d, f, linje, tjocklek) {
  // Bara fasta SVG-konturer. Leder, klingor och perspektiv byggs separat.
  var p = banor.get(d);
  if (!p) { p = new Path2D(d); banor.set(d, p); }
  if (f) { c.fillStyle = f; c.fill(p); }
  if (linje) { c.strokeStyle = linje; c.lineWidth = tjocklek || 1; c.stroke(p); }
}
function streck(c, f, t, x, y, u, v) {
  c.strokeStyle = f; c.lineWidth = t; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
}
function duk(b, h) {
  var cv = document.createElement('canvas');
  cv.width = Math.ceil(b); cv.height = Math.ceil(h); return cv;
}

// Bakom fönstren ligger floden. Samma horisont fortsätter genom alla valven.
function utsikt(c, kantX, slump) {
  ruta(c, ton(c, 0, -417, 0, -80, ['#08112c', '#21477a', '#559ab5', '#c4cac2']), -kantX, -560, kantX * 2, 570);
  for (var i = 0; i < 380; i++) {
    oval(c, 'rgba(207,239,255,.55)', (2 * slump() - 1) * kantX, -400 + 225 * slump(), 0.25 + 0.68 * slump());
  }
  sken(c, -25, -236, 146, '146,215,255', 0.54);
  sken(c, -25, -236, 67, '200,242,255', 0.7);
  oval(c, '#f3fcf4', -25, -236, 19);
  for (i = 0; i < 24; i++) {
    var a = slump() * 6.28, r = 14 * Math.sqrt(slump());
    oval(c, 'rgba(111,160,197,.105)', -25 + Math.cos(a) * r, -236 + Math.sin(a) * r, 1 + 4 * slump());
  }
  for (i = 0; i < 115; i++) {
    var x = (2 * slump() - 1) * kantX, y = -324 + 152 * slump();
    oval(c, 'rgba(201,227,247,.08)', x, y, 15 + 65 * slump(), 0.6 + 4 * slump());
    oval(c, 'rgba(185,224,255,.12)', x + 24, y + 3, 10 + 48 * slump(), 0.85);
  }
  // Den bortre stranden, husen och ljusen som speglas i vattnet.
  for (x = -kantX; x < kantX; x += 6) {
    var h = 8 + slump() * 5 + Math.sin(x / 32) * 3 + Math.sin(x / 112) * 5;
    ruta(c, '#527594', x, -151 - h, 7, h + 8);
    if (slump() > 0.72) ruta(c, '#ffe8aa', x, -152, 1.8, 1);
  }
  ruta(c, ton(c, 0, -149, 0, -87, ['#93b7c8', '#376288', '#142f54']), -kantX, -149, 2 * kantX, 100);
  for (i = 0; i < 780; i++) {
    x = (2 * slump() - 1) * kantX;
    ruta(c, 'rgba(192,225,249,.32)', x, -149 + 45 * slump(), 19 * slump(), 0.8);
  }
  for (i = 0; i < 85; i++) {
    y = -148 + slump() * 52;
    ruta(c, 'rgba(235,249,250,.48)', -43 + (slump() - 0.5) * (168 + y), y, slump() * 14, 0.9);
  }
  for (x = -kantX; x < kantX; x += 21) {
    y = -86 - 13 * Math.sin(x / 33) - 30 * slump();
    ruta(c, '#182944', x, y, 22, 86);
    ruta(c, '#112037', x - 1, y - 2, 25, 3);
    if (slump() > 0.5) ruta(c, '#d7a065', x + 3, y + 3, 2, 3);
  }
  for (x = -636; x < kantX; x += 356) {
    c.save(); c.translate(x, -125);
    form(c, 'M-17 42V-8H-13Q-13 -21 -3 -28V-35H3V-28Q13 -21 13 -8H17V42Z', '#213955');
    ruta(c, '#314664', -16, -10, 32, 3); ruta(c, '#192c47', -1, -45, 2, 12);
    ruta(c, '#192c47', -4, -41, 8, 1);
    for (i = -1; i < 2; i++) ruta(c, '#ecc799', i * 7 - 1, -4, 2.5, 6);
    c.restore();
  }
  for (x = -1040; x < kantX; x += 288) {
    c.save(); c.translate(x, -153 - slump() * 16);
    form(c, 'M0 0Q-7 32 -1 78H6Q-4 38 3 0Z', '#14273d');
    for (i = -3; i <= 3; i++) {
      c.save(); c.rotate(i * 0.62);
      form(c, 'M0 2Q-8 -23 10 -30L8 -26L16 -29L13 -25Q19 -26 26 -20Q9 -23 7 -12L5 -16L5 -10L2 -12Z', '#172d46');
      c.restore();
    }
    c.restore();
  }
}

function valv(c) {
  var d = 'M-101 -63V-274A101 101 0 0 1 101 -274V-63Z';
  var sten = ton(c, -128, -350, 108, -30, ['#211826', '#b48a66', '#422e35', '#715647', '#231e2e']);
  form(c, d, null, '#150f1a', 39);
  form(c, d, null, sten, 32);
  form(c, d, null, '#261d29', 25);
  form(c, d, null, '#87664f', 19);
  form(c, d, null, '#121628', 16);
  form(c, d, null, '#7898aa', 3);
  for (var i = -8; i <= 8; i++) {
    c.save(); c.translate(0, -274); c.rotate(i * Math.PI / 16);
    if (i % 2 === 0) streck(c, '#131c30', 3.2, 0, -13, 0, -101);
    streck(c, '#201927', 2, 0, -112, 0, -119);
    streck(c, '#c5986c', 0.8, 1.4, -112, 1.4, -119); c.restore();
  }
  form(c, 'M-61 -274A61 61 0 0 1 61 -274M-14 -274A14 14 0 0 1 14 -274', null, '#1b2738', 3);
  for (i = -1; i <= 1; i++) {
    ruta(c, '#172035', i * 51 - 2.4, -274, 4.8, 210);
    ruta(c, '#88a5b2', i * 51 + 2.4, -274, 0.95, 190);
  }
  for (i = 0; i < 3; i++) {
    ruta(c, '#172034', -101, -277 + 74 * i, 202, i === 0 ? 8 : 3.2);
    ruta(c, '#85a5b3', -101, -278 + 74 * i, 202, 1);
  }
  for (i = -5; i <= 5; i++) {
    c.save(); c.translate(i * 18, -103);
    form(c, 'M-6 0H6L3 7Q0 11 5 18Q8 23 3 26L6 32H-6L-3 26Q-8 23 -5 18Q0 11 -3 7Z', '#162035');
    c.restore();
  }
  ruta(c, '#0f192d', -100, -109, 200, 8); ruta(c, '#7392aa', -100, -109, 200, 1.6);
  ruta(c, '#1a1b29', -119, -72, 238, 16); ruta(c, '#957864', -116, -72, 232, 3);
  form(c, 'M-13 -395H13L8 -366L0 -362L-8 -366Z', '#674538', '#bf9363', 1.4);
  form(c, 'M0 -391L5 -380L0 -370L-5 -380Z', '#e3b674');
}

// Sammet, uppbundet med dubbla snoddar. Lokal origo i fönstrets mitt.
function draperi(c, sida) {
  c.save(); c.scale(sida, 1);
  var tyg = ton(c, 71, 0, 148, 0, ['#270d20', '#852337', '#430f22', '#9c3036', '#441024', '#1d1322']);
  form(c, 'M30 -441C72 -397 64 -295 118 -186Q108 -104 80 -21Q90 -12 107 -18Q122 -7 147 -20L139 -198L147 -455Z', tyg, '#210f1b', 2);
  form(c, 'M70 -394Q87 -267 122 -198Q92 -293 104 -410M121 -170Q97 -39 89 -26L105 -27Z', '#340c1a');
  form(c, 'M42 -435Q85 -392 84 -344Q96 -240 122 -197M115 -431Q102 -288 129 -203M129 -180Q134 -68 117 -19', null, '#bf4d41', 2);
  form(c, 'M30 -441C72 -397 64 -295 118 -186Q108 -104 80 -21Q90 -12 107 -18Q122 -7 147 -20', null, '#ca8e4c', 2.5);
  form(c, 'M43 -439C79 -370 70 -296 119 -192M121 -184Q117 -101 85 -23', null, '#d1914f', 1);
  form(c, 'M114 -184L143 -196M112 -190L143 -200M117 -187Q109 -151 95 -144', null, '#eab562', 2.8);
  oval(c, guld, 95, -144, 4);
  form(c, 'M94 -144L97 -118L84 -121L92 -143Z', '#d99947', '#5a3024');
  form(c, 'M93 -139L88 -122M95 -139L93 -121', null, '#ffd488');
  c.restore();
}
function pelare(c) {
  var f = ton(c, -31, 0, 31, 0, ['#271c25', '#83604e', '#725048', '#463341', '#1e1b2a', '#67483f']);
  var metall = ton(c, -40, 0, 40, 0, ['#553324', '#f8c677', '#815031', '#c38d51', '#34202a']);
  ruta(c, f, -29, -420, 58, 392);
  for (var i = -4; i <= 4; i++) {
    ruta(c, '#170f1d60', i * 6 - 2, -408, 3.4, 370);
    ruta(c, '#ffc58f40', i * 6 + 1.4, -408, 1, 370);
  }
  for (i = 0; i < 2; i++) {
    c.save(); if (i) { c.translate(0, -450); c.scale(1, -1); }
    ruta(c, f, -39, -28, 78, 28);
    ruta(c, '#160f1c', -41, -10, 82, 9); ruta(c, metall, -41, -11, 82, 3);
    ruta(c, metall, -36, -36, 72, 9); ruta(c, '#301a21', -34, -31, 68, 3);
    ruta(c, metall, -31, -42, 62, 3);
    c.restore();
  }
  form(c, 'M-32 -406Q-24 -370 0 -364Q24 -370 32 -406L16 -388L7 -396L0 -381L-7 -396L-16 -388Z', metall, '#2e2025', 1.6);
  for (i = -1; i <= 1; i += 2) {
    c.save(); c.scale(i, 1);
    form(c, 'M0 -370Q0 -410 21 -408C47 -406 32 -376 20 -390Q17 -397 24 -396', null, metall, 4);
    c.restore();
  }
  // Väggljusstake i mässing.
  sken(c, 0, -229, 129, '255,134,48', 0.37);
  form(c, 'M0 -111L-11 -170L0 -218L11 -170Z', metall, '#281521', 1.6);
  oval(c, '#3c2220', 0, -171, 13, 15); oval(c, '#ba8044', 0, -171, 9, 12);
  form(c, 'M-24 -206C-30 -172 0 -201 0 -158C0 -201 30 -172 24 -206M0 -159V-222', null, '#321922', 6);
  form(c, 'M-24 -206C-30 -172 0 -201 0 -158C0 -201 30 -172 24 -206M0 -159V-222', null, '#dc9a49', 2.8);
  for (i = -1; i <= 1; i++) {
    c.save(); c.translate(i * 24, -230 - (i ? 0 : 17));
    form(c, 'M-9 22H9Q7 30 0 32Q-7 30 -9 22', metall, '#6d341d');
    ruta(c, '#fece76', -3, 0, 6, 22); ruta(c, '#fff0ae', -3, 0, 2, 21);
    sken(c, 0, -6, 57, '255,145,35', 0.66);
    sken(c, 0, -6, 19, '255,186,65', 0.96);
    form(c, 'M0 1Q-7 -3 1 -16Q6 -4 0 1Z', '#fffaca');
    c.restore();
  }
}
function vagg(c, w, slump) {
  utsikt(c, w, slump);
  var f = ton(c, 0, -465, 0, 0, ['#110f1e', '#45303a', '#5a3934', '#291e2c', '#130f1d']);
  for (var j = -Math.ceil(w / 332); j <= Math.ceil(w / 332); j++) {
    c.save(); c.translate(j * 332, 0);
    form(c, 'M-167 0V-562H167V0ZM-101 -63H101V-274A101 101 0 0 0 -101 -274Z', f);
    for (var i = -7; i <= 7; i++) {
      ruta(c, '#090d19', i * 22 - 7, -47, 17, 33);
      ruta(c, '#705141', i * 22 - 7, -47, 1, 33);
    }
    ruta(c, '#73513e', -165, -12, 330, 2);
    ruta(c, '#100f1d', -165, -10, 330, 10);
    for (i = -7; i < 8; i++) ruta(c, '#8e6546', i * 22, -432, 10, 9);
    ruta(c, '#785443', -166, -439, 332, 4);
    ruta(c, '#80583b', -166, -418, 332, 2);
    valv(c); draperi(c, -1); draperi(c, 1);
    c.restore();
  }
  for (j = -Math.ceil(w / 332); j < Math.ceil(w / 332); j++) {
    c.save(); c.translate(166 + j * 332, 0); pelare(c); c.restore();
  }
}
function golv(c, w, slump) {
  ruta(c, ton(c, 0, 0, 0, 455, ['#21304c', '#151726', '#090b16']), -w, 0, w * 2, 470);
  // Varje rad har samma flyktpunkt. Korta ådror bryter de speglande marmorplattorna.
  var djup = [0, 11, 25, 44, 71, 109, 167, 263, 467];
  for (var j = 0; j < djup.length - 1; j++) {
    var y = djup[j], y1 = djup[j + 1], a = 48 + y * 0.39, b = 48 + y1 * 0.39;
    for (var i = -Math.ceil(w / a); i <= Math.ceil(w / a); i++) {
      c.fillStyle = (i + j) % 2 ? '#aebbce5a' : '#0a0b166b';
      c.beginPath(); c.moveTo((i - 0.5) * a, y); c.lineTo((i + 0.5) * a, y);
      c.lineTo((i + 0.5) * b, y1); c.lineTo((i - 0.5) * b, y1); c.closePath();
      c.fill(); c.strokeStyle = '#0809178c'; c.lineWidth = 0.95; c.stroke();
    }
    streck(c, '#eee9d841', 0.8, -w, y + 1, w, y + 1);
  }
  for (i = 0; i < 1400; i++) {
    var x = slump() * 2 * w - w;
    y = slump() * 400;
    streck(c, 'rgba(218,204,192,.085)', 0.4 + slump(), x, y, x + 42 * slump() - 21, y + 4 * slump());
  }
}

function byggSal(M) {
  var maxSkala = Math.min(M.B / 444, M.H / 694);
  var minSkala = Math.max(maxSkala * (M.portratt ? 0.79 : 0.7), M.B / 2160);
  maxSkala = Math.max(minSkala, maxSkala);
  var w = Math.ceil(M.B / (2 * minSkala)) + 2, tak = 560, hojd = tak + 464;
  var k = Math.min(maxSkala * M.dpr, Math.sqrt(3200000 / (2 * w * hojd)));
  var cv = duk(w * 2 * k, hojd * k), c = cv.getContext('2d'), slump = U.rng(9471);
  c.setTransform(k, 0, 0, k, w * k, tak * k);
  vagg(c, w, slump);
  golv(c, w, slump);
  // Spegla den färdiga väggen bara vid storleksbyte. Överst är spegeln skarp.
  c.save(); c.scale(1, -0.75); c.globalAlpha = 0.42;
  c.drawImage(cv, 0, 0, cv.width, k * tak, -w, -tak, w * 2, tak);
  c.restore();
  ruta(c, ton(c, 0, 0, 0, 462, ['#10152666', '#19162c23', '#0a0a16aa', '#090a14']), -w, 0, w * 2, 464);
  for (var i = -3; i <= 3; i++) {
    c.save(); c.translate(332 * i, 0);
    var sol = ton(c, 0, -364, 0, 160, ['#c5edff43', '#9fd2ff17', '#76c4ff04']);
    form(c, 'M-75 -320L-21 -355L216 161L95 140ZM-2 -360L13 -354L279 107L219 81Z', sol);
    sken(c, 0, -108, 189, '80,154,236', 0.16);
    c.scale(1, 0.32); sken(c, 16, 309, 194, '132,198,255', 0.29);
    c.restore();
  }
  // En lätt kornighet i putsen, sammetsvecken och stenen.
  for (i = 0; i < 26000; i++) {
    ruta(c, i % 2 ? '#f5daa911' : '#09082018', slump() * 2 * w - w, 960 * slump() - tak, 0.3 + 1.2 * slump(), 0.86);
  }
  return { cv: cv, w: w, tak: tak, hojd: hojd, min: minSkala, max: maxSkala };
}

// Rörelserna följer de tre befintliga replikerna om åhörarna.
function ahorare(c, i, tre, fram) {
  var kvinna = i === 1, vakt = i === 2, tjanare = tre === TRE.okanda, student = tre === TRE.resning;
  var hud = ton(c, -7, -81, 6, -85, fram > 0.5 ? ['#784135', '#dc8950', '#f8b86d'] : ['#432937', '#996347', '#c98249']);
  var tyg = ton(c, -12, -48, 12, -48, ['#151324', vakt ? '#32476a' : kvinna ? (student ? '#28283c' : '#7b3b38') : '#59413d', '#261829']);
  c.save();
  c.scale(1 + 0.18 * fram, 1 + 0.18 * fram);
  oval(c, '#08091bb5', 0, 0, 28, 4);
  if (fram) sken(c, 0, -49, 90, '255,174,79', 0.57 * fram);
  form(c, 'M-14 0L-8 -47H8L15 0H6L0 -31L-6 0Z', '#0d0e1e');
  form(c, 'M-13 -73L-6 -78H6L13 -73L10 -53L14 -32H-14L-9 -52Z', tyg, '#0b1021', 1.6);
  oval(c, '#191321', 0, -85, 9.5, 12); oval(c, hud, vakt ? -2 : 1, -84, 6.7, 9);
  form(c, 'M-10 -85Q-10 -100 0 -99Q9 -99 9 -87L3 -92L0 -89Z', '#1b1623');
  form(c, 'M-5 -86L-2 -85M2 -85L5 -86M-2 -79L1 -79', null, '#2b1923', 1.2);
  form(c, 'M0 -85L-1 -82L1 -82M-4 -87L-2 -87', null, '#754336', 1);
  if (!kvinna && !student) form(c, 'M-5 -79L-4 -81L0 -82L5 -80L5 -79L0 -80Z', vakt ? '#201726' : '#ad9170');
  form(c, 'M-10 -76L0 -61L9 -76L1 -73Z', '#d2b798');
  if (kvinna) {
    form(c, 'M-11 -64L-18 -9L-22 -1H24L12 -48L10 -65Z', tyg, '#100f1c');
    form(c, 'M-10 -53L-17 -5L-9 -2L-5 -43L-2 -4L10 -3L4 -48L14 -6L20 -3L10 -60Z', '#15122688');
    form(c, 'M-16 -70Q-10 -81 -9 -91Q0 -106 10 -91L15 -74L7 -80L5 -90L-6 -91L-7 -82L-5 -78L8 -69L12 -73L6 -62L3 -64L-11 -71Z',
      student ? '#18162c' : ton(c, -9, -90, 8, -76, ['#ffda9d', '#ae8c76', '#fbd9ad']), '#261c24', 1.5);
    form(c, 'M-12 -69L-16 -54L4 -51L3 -55L-9 -61L-8 -69M13 -67L16 -54L7 -51L12 -62Z', '#201d2d');
    oval(c, hud, 5, -53, 5, 3.2);
    form(c, 'M-10 -74L-1 -59L4 -57L13 -70M-6 -66L9 -60', null, '#c19369', 1.1);
    if (student) {
      form(c, 'M-19 -64L-6 -70Q9 -69 12 -52L5 -48Q-12 -50 -19 -64Z', '#c2b19e', '#2a2131');
      oval(c, hud, -12, -65, 5.2);
    }
  } else {
    form(c, 'M-12 -72L-19 -46L-13 -42L-5 -66M12 -72L18 -48L12 -45L7 -68', tyg, kant);
    form(c, 'M-10 -54L11 -54M1 -63L1 -42', null, '#9d7044', 1.5);
    if (vakt) {
      form(c, 'M-9 -90L-10 -99L9 -98L9 -89L-15 -88Z', '#16172b', '#a97e48', 1.3);
      form(c, 'M-13 -73L-6 -74M6 -74L13 -73M-10 -55L10 -55', null, guld, 3.5);
      c.save(); c.translate(15, -45); c.rotate(0.23 + 2.07 * fram);
      streck(c, '#e3e5d7', 1.8, 0, -5, 0, -57); streck(c, '#e1ae61', 3, -6, -4, 6, -4); c.restore();
      oval(c, hud, 15, -45, 4);
    } else if (tjanare) {
      c.save(); c.translate(-20 - 6 * fram, -47 + 46 * fram);
      form(c, 'M-6 0H6L2 -4V-12L6 -16H-6L-2 -12V-4Z', '#c49558');
      ruta(c, ljus, -1.7, -24, 3.4, 8); sken(c, 0, -26, 19, '255,184,99', 0.85);
      oval(c, '#fffada', 0, -26, 1.7, 3); c.restore();
    } else {
      streck(c, tyg, 7, -15, -47, -13 + fram * 13, -45 - fram * 16);
      oval(c, hud, -13 + fram * 13, -45 - fram * 16, 3.5);
      form(c, 'M-9 -73L-6 -60L-1 -54L-1 -64M11 -71L6 -57L0 -54', null, '#a27859', 1.1);
      if (!student) {
        c.save(); c.translate(-12 * Math.sin(Math.PI * fram), -94 + 33 * fram); c.rotate(fram * 0.48);
        form(c, 'M-11 0Q-11 -9 0 -9Q11 -9 11 0H15V3H-11Z', '#211827', '#8e6043');
        c.restore();
      }
    }
  }
  if (fram) {
    c.globalAlpha *= fram;
    form(c, 'M10 -44V-38H16V-44L13 -47Z', '#f2b05d', '#432728', 1.2);
    sken(c, 13, -41, 20, '255,185,69', 0.94);
    oval(c, '#fff2a1', 13, -41, 2.8);
  }
  c.restore();
}

// Samma lokala mått för båda fäktarna. Origo på golvet rakt under höften.
// Låt armbågen och knät följa de två ändpunkterna i stället för att töja en arm.
function led(x, y, u, v, a, b, sida) {
  var dx = u - x, dy = v - y, d = Math.max(0.01, Math.hypot(dx, dy));
  var l = (d * d + a * a - b * b) / (2 * d);
  var h = sida * Math.sqrt(Math.max(0, a * a - l * l));
  return [x + (dx * l - dy * h) / d, y + (dy * l + dx * h) / d];
}
function del(c, x, y, u, v, langd) {
  c.save(); c.translate(x, y); c.rotate(Math.atan2(y - v, x - u) + Math.PI / 2);
  c.scale(1, Math.hypot(u - x, v - y) / langd);
}
var brun = { rock: ['#311922', '#643225', '#ac5730', '#db8a45'], foder: '#471f1e', kant: '#ffcb75' };
var bla = { rock: ['#0e1226', '#1d2c50', '#335184', '#5179a2'], foder: '#161731', kant: '#98cee7' };
function ben(c, uniform, bak, hoft, fot, lyft) {
  var x = bak ? -7 : 7, y = hoft + 1, ankel = -10 - lyft;
  var kna = led(x, y, fot, ankel, 56, 55, -1), kx = kna[0], ky = kna[1];
  var byxa = bak ? ['#201d2b', '#57474a', '#8e7663'] : ['#39303d', '#a28c78', '#ead4ac', '#fff1cb'];
  del(c, x, y, kx, ky, 56);
  form(c, 'M-12 -6Q0 -17 13 -7Q17 5 10 34L9 47L12 53L8 62L-7 62L-11 53L-10 45Q-17 24 -12 -6Z',
    ton(c, -14, 0, 15, 0, byxa), kant, 1.4);
  form(c, 'M-12 21L5 12L-11 25M-9 49L8 43L-6 50L4 51L-10 54', '#30233877');
  form(c, 'M12 9Q13 23 9 39L6 42M0 50L9 47', null, bak ? '#ce966b' : '#fff3ce', 1.3);
  if (uniform) form(c, 'M-1 0Q-5 25 -2 48L1 55', null, bak ? '#8a322c' : '#c94730', 2.4);
  c.restore();
  del(c, kx, ky, fot, ankel, 55);
  form(c, 'M-8 -3L8 -3L9 25L-6 29L-12 10Z', ton(c, -9, 0, 9, 0, byxa), kant, 1.1);
  form(c, 'M-11 5Q-3 9 11 4Q8 25 6 46L8 50L5 57L-7 57L-9 51L-7 46Q-14 21 -11 5Z',
    ton(c, -10, 0, 9, 0, ['#100f1b', '#282134', '#493641', '#151320']), '#0c0b13', 1.5);
  form(c, 'M-12 4Q0 7 11 1L12 10Q-3 14 -11 11Z', '#332536', '#191420');
  form(c, 'M-10 5Q1 8 10 3M5 15L2 36M-7 43L4 46M-5 47L2 49', null, bak ? '#735044' : '#bf9980', 1.3);
  c.restore();
  c.save(); c.translate(fot, -lyft); c.rotate(lyft * 0.035);
  if (bak) c.scale(-0.74, 1);
  form(c, 'M-7 -16L5 -15Q6 -8 19 -8Q26 -7 25 -1H9L-1 -3V0H-9L-10 -6Z', '#201a26', '#0b0a14', 1.7);
  form(c, 'M1 -13Q7 -7 16 -7L23 -5M-8 -8L0 -10', null, '#876350', 1.3);
  form(c, 'M-10 -2L-2 -2L-1 -4L10 -2H25', null, '#080711', 2.6);
  c.restore();
}
function arm(c, palett, fram, x, y, u, v, handled) {
  var ledpunkt = led(x, y, u, v, 38, 37, fram ? 1 : -1);
  var ex = ledpunkt[0], ey = ledpunkt[1];
  var tyg = ton(c, -10, 0, 11, 0, palett.rock);
  del(c, x, y, ex, ey, 38);
  form(c, 'M-10 -3C-8 -14 11 -14 11 1L10 15L7 28L9 35L6 43L-7 44L-10 36L-9 32Q-14 11 -10 -3Z', tyg, kant, 1.5);
  form(c, 'M-10 21L5 14L-9 25M-9 32L4 27L-8 35M-9 38L1 39L-6 41', palett.foder);
  form(c, 'M4 -7Q14 -2 9 16L7 22M0 33L8 29', null, palett.kant, 1.3);
  c.restore();
  del(c, ex, ey, u, v, 37);
  form(c, 'M-8 -3Q0 -7 7 -3L9 5Q8 18 5 29L-6 30L-10 9Z', tyg, kant, 1.2);
  form(c, 'M-8 5L4 2L-7 10L0 11L-8 15', palett.foder);
  form(c, 'M6 -2Q10 1 6 19', null, palett.kant, 1.2);
  form(c, 'M-7 29L6 28L6 36L-5 37Z', '#ece0be', '#4b3232');
  form(c, 'M-8 20L7 20L7 31L-8 31Z', palett === bla ? '#901e2a' : '#452329', kant);
  form(c, 'M-8 21H7M-8 29H7', null, guld, 1.35);
  oval(c, ljus, 3.5, 25.5, 1.5);
  c.restore();
  if (!fram) {
    c.save(); c.translate(u, v); c.rotate(handled);
    form(c, 'M3 5L-3 6L-8 9L-13 9Q-14 7 -12 6L-9 5L-16 3L-19 0Q-20 -2 -18 -2L-14 0L-18 -5Q-18 -7 -16 -7L-12 -3L-14 -8Q-15 -11 -12 -10L-8 -4L-9 -10Q-8 -13 -6 -11L-2 -5L1 -3Z', '#d4854f', kant, 1.3);
    form(c, 'M-12 -1L-7 2L-9 5L-4 3L-2 5L-9 8L-13 8L-10 5L-14 3Z', '#98462e');
    form(c, 'M-15 0L-11 2M-12 -4L-10 0M-9 -6L-6 -2M-7 6L-11 4', null, '#653026', 1);
    form(c, 'M-8 -10L-4 -4L-1 -3M-13 -8L-10 -4M-16 -5L-14 -3', null, '#ffcb8b', 1.1);
    c.restore();
  }
}
function ansikte(c, uniform) {
  // Profilen är riktad mot motståndarens gard.
  form(c, 'M-9 -4L-9 9L-15 16L9 22L9 8Z', '#a25537', kant, 1.6);
  form(c, 'M-12 -6Q-13 -19 2 -20Q15 -20 15 -7L14 -4L19 2L15 3L15 6L13 7L14 10L12 13L4 13L-7 5Z',
    ton(c, -9, 3, 15, -5, ['#7a3a31', '#d0804e', '#f7b672']), kant, 1.3);
  form(c, 'M-8 -8L7 -13L2 -6L5 0L12 -1L7 4L10 9L2 11L-6 4Z', '#a45338');
  form(c, 'M6 -4L14 -4L11 -1L7 -1Z', '#54272a');
  form(c, 'M7 -3L13 -3L12 -1Z', '#fff2d6');
  oval(c, '#211320', 11.6, -2.35, 1.1);
  form(c, 'M5 -7L9 -7L14 -5L12 -4L6 -5ZM14 1L17 2L13 3', '#431c1a');
  form(c, 'M14 -10L15 -6M15 -2L18 1M9 10L12 10', null, '#ffe4aa', 1.2);
  form(c, 'M8 6L14 6', null, '#512322', 1.2);
  if (uniform) {
    form(c, 'M-10 -4Q-4 3 2 3Q8 -1 13 3L16 5L10 4Q7 7 15 7L16 14Q13 22 3 19L-5 14L-10 6Z', '#251820', '#130f19', 1.1);
    form(c, 'M-7 6L-2 12M-4 7L2 14M2 14L8 17M10 15L13 13M4 3L9 2', null, '#5e3830', 1.2);
    form(c, 'M-14 3C-19 -9 -12 -25 4 -22Q12 -22 14 -15L6 -16L-2 -13L-4 1Z', '#191522', kant, 1.5);
    form(c, 'M-13 -8Q-12 -20 3 -19M-11 -4L-7 -10M-4 -18L7 -18', null, '#654037', 1.4);
  } else {
    form(c, 'M-14 7Q-22 8 -19 2L-15 -4Q-21 -10 -15 -15L-17 -20Q-11 -18 -8 -23Q-6 -26 -2 -22Q5 -27 13 -23L18 -24Q20 -17 13 -14L4 -11L-2 -6L-3 3L-7 0Z', '#301a20', kant, 1.5);
    form(c, 'M-15 -13Q-4 -23 11 -21L5 -19L14 -20Q10 -15 3 -15L-4 -12L-1 -16L-9 -11L-6 -15Z', '#713726');
    form(c, 'M-15 -16Q-8 -23 -3 -21M0 -22Q8 -25 14 -22M2 -17L11 -19M-17 2L-12 -5', null, '#c47742', 1.4);
    form(c, 'M-3 0L0 6L7 11L12 11L9 14L3 13L-4 7Z', '#713227');
  }
  form(c, 'M-5 -3Q-12 -8 -10 0Q-8 5 -4 3', '#ce7950', '#532731', 1.2);
  form(c, 'M-8 0L-7 -2L-5 1', null, '#873528', 1.2);
  form(c, 'M-13 -16Q-10 -22 0 -22M8 -21L13 -18', null, '#ffbd6b', 1);
}
function axelklaff(c, x, y) {
  c.save(); c.translate(x, y);
  form(c, 'M-13 0Q-12 -5 1 -5L14 -4L12 0L7 5L-12 6Z', '#ba7632', '#4d2a24', 1.2);
  for (var i = 0; i < 8; i++) {
    var a = i * 2.6 - 12;
    streck(c, i % 2 ? '#faca66' : '#a95b23', 2.3, a, 1, a - 1.7, 12 - i * 0.65);
  }
  form(c, 'M-13 1Q-9 -5 11 -3M-12 4L7 3', null, ljus, 1.6); c.restore();
}
function rock(c, palett, svall) {
  var uniform = palett === bla;
  c.save(); c.translate(-9, -18); c.rotate(svall);
  form(c, 'M0 -9L21 5Q-10 46 -20 74L-30 65L-50 67C-29 46 -18 13 -15 -8Z',
    ton(c, -32, 0, 7, 35, palett.rock), kant, 1.8);
  form(c, 'M-8 4Q-14 31 -41 63L-28 57L-20 68L-13 48Z', palett.foder);
  form(c, 'M-14 1Q-23 39 -48 66L-32 64M-23 54L-19 67', null, palett.kant, 1.4);
  if (uniform) form(c, 'M-13 2Q-22 27 -33 42L-12 26L2 5Z', '#b6292b', '#f47737');
  c.restore();
  form(c, 'M-13 -72Q-30 -68 -26 -48L-19 -22L-23 6L-9 10L2 -2L21 8L17 -21L24 -55Q24 -68 9 -73Z',
    ton(c, -20, 0, 22, 0, palett.rock), kant, 2);
  form(c, 'M-20 -41L6 -28L-19 -32L0 -21L-17 -22L-20 -3L-8 -3L-11 -26Z', palett.foder);
  form(c, 'M-9 -68L17 -69L12 -30Z', '#f8dfac', '#4b252a');
  form(c, 'M4 -66L9 -49L14 -55L13 -42L11 -39L3 -55L-5 -64Z', '#ad8572');
  form(c, 'M-9 -71L-18 -62L-7 -59L-13 -54L11 -30ZM16 -70L23 -62L18 -60L21 -56L11 -30Z',
    uniform ? '#17264b' : '#693627', uniform ? '#eec260' : '#db9251', 1.3);
  form(c, 'M12 -29L10 -4M16 -5L20 6M-21 -5L-22 5L-9 9', null, guld, 1.1);
  if (uniform) {
    form(c, 'M-11 -71L15 -73L17 -63L5 -61L-12 -63Z', '#a72128', '#f4bc57', 1.4);
    form(c, 'M-23 -22Q-3 -17 18 -25L19 -15Q1 -10 -22 -12Z', '#c0272b', '#5a191d');
    form(c, 'M-19 -20Q0 -16 17 -23M-14 -15L4 -15', null, '#ff7041', 1.6);
    axelklaff(c, 18, -62);
  } else {
    form(c, 'M-11 -71L11 -75L15 -66L5 -60L-10 -63Z', '#f5e1b5', '#452129', 1.4);
    form(c, 'M-8 -65L9 -70L13 -67L3 -65L9 -64L4 -61Z', '#b68359');
    form(c, 'M-18 -62L-4 -42L-20 -51Z', '#8c4a2d');
  }
  for (var i = 0; i < 3; i++) {
    oval(c, '#6c3823', 5 + i * 0.8, -39 + 6 * i, 2.1);
    oval(c, ljus, 5 + i * 0.8, -39.7 + 6 * i, 1.45);
  }
  form(c, 'M-21 -13L18 -16L19 -9L-22 -6Z', '#281821', '#0b101b');
  form(c, 'M5 -15L15 -16L16 -9L6 -8Z', null, '#ffc86b', 1.7);
  form(c, 'M21 -51L17 -25M-25 -53L-20 -34', null, palett.kant, 1.2);
}
function varja(c, t, sida, tappad) {
  // Klingans rygg är mörk mot fönstren. Eggen fångar ljuset från fönstren.
  form(c, 'M12 -2.5L119 -0.85L130 0L119 1L12 2.5Z', '#8eafc5', '#091529', 1.65);
  form(c, 'M13 -2.1L120 -0.7L130 0L12 0.4Z', '#f7ffff');
  if (t !== null) {
    var x = 25 + (0.5 + 0.5 * Math.sin(sida * 1.2 + t * 3.4)) * 84;
    streck(c, '#ffffff', 1.8, x - 7, -0.5, x + 7, -0.5);
    sken(c, x, -0.5, 6, '216,244,255', 0.6);
  }
  form(c, 'M-15 -2.2L9 -2.7V3L-15 2Z', '#372438', '#130f19', 1.4);
  oval(c, '#572a20', -16, 0, 4.5); oval(c, guld, -16, -0.5, 3.5);
  oval(c, ljus, -16.6, -1.7, 1.7);
  var metal = ton(c, 0, -14, 0, 14, ['#ab6226', '#ffe597', '#ffa43c', '#703421', '#e7aa49']);
  if (!tappad) {
    form(c, 'M-7 -4L-1 -8L6 -6L8 3Q6 10 -6 6L-8 3Z', '#d3854e', kant, 1.3);
    form(c, 'M-6 -4L0 -7L6 -5L5 -2L-2 -2L-5 0Z', '#f4b770', '#75402f');
    form(c, 'M-3 1L-2 6M0 1L1 6M4 1L4 5', null, '#84402c', 1.1);
  }
  form(c, 'M-14 3C-8 20 11 15 13 4M8 16L10 -13', null, '#401f20', 4.8);
  form(c, 'M-14 3C-8 20 11 15 13 4M8 16L10 -13', null, metal, 2.8);
  form(c, 'M8 -12Q24 -2 9 12Z', metal, '#663921', 1.1);
  form(c, 'M10 -10Q16 -6 16 -1M-10 8L-5 11', null, '#fff0bd', 1.5);
  oval(c, ljus, 10, -13, 2.4); oval(c, guld, 8, 15, 2.4);
}

// Spelaren står till vänster. Höger fäktare speglas kring sin höft.
// Ett utfall flyttar höften över främre knät. Den bakre stöveln står kvar.
function faktare(c, p, klocka) {
  var uniform = p.hoger, tyg = uniform ? bla : brun, v = p.lut;
  c.save(); c.translate(p.x, 0); c.scale(uniform ? -1 : 1, 1);
  var ax = 60 * Math.sin(v), ay = p.y - 60 * Math.cos(v);
  arm(c, tyg, false, ax - 8, ay, ax - 62 - 8 * p.anfall, ay - (uniform ? 6 : 17) - 21 * p.anfall + p.vila * 58 + p.andas,
    (uniform ? -0.07 : 0.32) + 0.31 * p.anfall - p.vila * 1.36);
  ben(c, uniform, true, p.y, p.bak, p.steg);
  ben(c, uniform, false, p.y, p.fram, p.lyft);
  c.save(); c.translate(0, p.y); c.rotate(v);
  c.save(); c.translate(4, -82); c.rotate(p.blick - v); ansikte(c, uniform); c.restore();
  rock(c, tyg, p.svall); c.restore();
  arm(c, tyg, true, ax - 7, ay, p.hand, p.hojd);
  if (uniform) {
    c.save(); c.translate(ax - 7, ay - 7); c.rotate(v * 0.4); axelklaff(c, 0, 0); c.restore();
  }
  c.save(); c.translate(p.hand, p.hojd); c.rotate(p.vinkel);
  if (p.tappad > 0) {
    form(c, 'M-6 -3L-1 -7L6 -9L3 -4L12 -3L12 2L5 6L-4 5Z', '#db9557', kant, 1.3);
    c.restore(); c.save();
    c.translate(blandaTal(p.hand, 33, p.tappad), blandaTal(p.hojd, -13, p.tappad * p.tappad));
    c.rotate(blandaTal(p.vinkel, 0.074, p.tappad) - Math.sin(Math.PI * p.tappad) * 1.12);
  }
  varja(c, klocka, uniform ? -1 : 1, p.tappad);
  c.restore(); c.restore();
}

// Klingornas mötespunkt ligger olika högt för de tre huggen. Bröststöten
// har en rak klinga och spelaren tar vikten på bakre benet.
function gard(hoger, hugg, anfall, slut, tappad, t, ryck) {
  var hog = hugg === 'hog', lag = hugg === 'lag', stot = hugg === 'stot';
  var a = anfall * (1 - slut), undan = !hoger && stot ? a : 0;
  var andetag = t === null ? 0 : 1.65 * Math.sin(t * 3.2 + (hoger ? 0 : 2.5));
  var vikt = (hoger ? 21 : 8) * a - 21 * undan - (hoger ? 0 : ryck * 10);
  var lut = 0.145 + (hoger ? 0.2 : 0.07) * a - 0.39 * undan - 0.18 * ryck;
  var hoft = -94 + (hoger ? 12 : 7) * a + andetag - 6 * slut;
  var x = 145 - vikt;
  var hand = hoger && hog ? 46 : 59;
  var hojd = !hoger || !hugg ? -129 : hog ? -161 : lag ? -110 : -143;
  var vinkel = !hoger || !hugg ? -0.43 : hog ? -0.64 : lag ? 0.54 : -0.03;
  hand = blandaTal(hand, hoger ? 84 : stot ? 51 : 65, a);
  hojd = blandaTal(hojd, hoger ? (hog ? -157 : lag ? -117 : -139) : (hog ? -150 : lag ? -108 : -113), a);
  hojd += andetag;
  var mote = hog ? -193 : lag ? -69 : -139;
  vinkel = blandaTal(vinkel + andetag * 0.012, Math.atan2(mote - hojd, x - hand), a);
  var fot = 61 + (hoger ? 34 : 12) * a - vikt;
  return {
    hoger: hoger, x: (hoger ? 1 : -1) * x, y: hoft, lut: blandaTal(lut, 0.02, slut),
    blick: slut * 0.23 + (lag ? 0.1 : hog ? -0.06 : 0) + andetag * 0.014,
    anfall: a, vila: slut, andas: andetag, svall: 0.04 + a * 0.27 + ryck * 0.25 + andetag * 0.02,
    bak: -72 - vikt + 18 * slut, fram: fot - 17 * slut, steg: 0, lyft: 0,
    hand: blandaTal(hand, 33, slut), hojd: blandaTal(hojd, -95, slut),
    vinkel: blandaTal(vinkel, 0.65, slut), tappad: tappad
  };
}
function par(M, b, stilla) {
  var S = M.s, tid = stilla ? null : M.t, klart = S.fas === 'slut';
  var tidEfter = M.t - b.byte, slag = S.fas === 'parad';
  var rekyl = !stilla && S.rygg ? Math.sin(S.rygg / 0.6 * Math.PI) : 0;
  var fram = stilla ? 1 : mjuk((tidEfter - (b.svar ? 0.09 : 0)) / (klart ? 0.66 : slag ? 0.27 : 0.36));
  var hugg = S.hugg && S.hugg.id;
  return [false, true].map(function (hoger, i) {
    var p = gard(hoger, hugg, slag ? 1 : 0, klart ? 1 : 0, !hoger && b.tap ? 1 : 0, tid, rekyl);
    if (b.fran && fram < 1) {
      var steg = Math.sin(fram * Math.PI);
      Object.keys(p).forEach(function (k) {
        if (k !== 'hoger') p[k] = blandaTal(b.fran[i][k], p[k], fram);
      });
      p.lyft = steg * (hoger ? 9 : 4); p.steg = steg * (b.traff ? 7 : 0);
      p.svall += steg * (slag ? 0.23 : -0.17);
      p.vinkel += steg * (slag ? -0.13 : 0.2);
    }
    return p;
  });
}
function glimt(c, x, y, t) {
  if (t < 0 || t >= 0.3) return;
  c.save(); c.translate(x, y); c.globalAlpha = 1 - t / 0.3;
  sken(c, 0, 0, 29, '255,214,119', 0.95);
  for (var i = 0; i < 12; i++) {
    var a = i * 2.4, r = (t + 0.035) * (92 + i * 8);
    var u = Math.cos(a) * r, v = Math.sin(a) * r * 0.7;
    streck(c, i % 2 ? '#fffdda' : '#ffc456', 1.15, u * 0.61, v * 0.61 + 206 * t * t, u, v + 206 * t * t);
  }
  oval(c, '#ffffed', 0, 0, 2.5); c.restore();
}
function duellbild(M, b, stilla) {
  var S = M.s, panel = M.under.firstElementChild;
  // Läs endast layouten när dialogen byts ut, aldrig under nedräkningen.
  if (panel !== b.panel) {
    b.startY = panel && b.panel ? b.fri : 0;
    b.panel = panel;
    // telefonen: i liggande läge står panelen bredvid bilden och skymmer ingenting
    b.malY = !panel ? M.H * 0.78 : panel.getBoundingClientRect().left >= M.cv.getBoundingClientRect().right - 6 ? M.H : panel.getBoundingClientRect().top - M.cv.getBoundingClientRect().top;
    b.pan = M.t;
  }
  if (S.runda !== b.runda || S.fas !== b.fas) {
    b.byte = M.t;
    b.svar = b.fas === 'parad';
    b.traff = b.svar && S.uth < b.uth && S.blixt > 0;
    b.uth = S.uth;
    b.fran = b.par;
    b.fas = S.fas; b.runda = S.runda;
    b.tap = S.fas === 'slut' && !S.seger && b.traff;
    if (S.vunna > b.vunna) b.ny = M.t;
    b.vunna = S.vunna;
    b.gammalX = b.x;
    if (S.fas !== 'slut' || b.traff) b.malX = 5 - S.uth;
    if (b.svar) b.hugg = b.senast;
    b.senast = S.hugg && S.hugg.id;
  }
  var langd = b.malY < b.startY ? 0.31 : 0.49;
  b.fri = stilla || !b.startY || M.t - b.pan >= langd ? b.malY : blandaTal(b.startY, b.malY, mjuk((M.t - b.pan) / langd));
  b.x = stilla ? b.malX : blandaTal(b.gammalX, b.malX, mjuk((M.t - b.byte) / 0.34));
  b.par = par(M, b, stilla);
}
function levandeLjus(c, M, gy, z) {
  for (var i = -3; i <= 3; i++) {
    var x = M.B / 2 + (166 + i * 332) * z;
    if (x < -78 || x > M.B + 78) continue;
    var gnista = 0.13 + Math.sin(M.t * 6 + i) * 0.048 + Math.sin(M.t * 13 + 4 * i) * 0.03;
    sken(c, x, gy - 238 * z, 53 * z, '255,173,54', gnista);
    sken(c, x, gy + 168 * z, 31 * z, '255,153,49', gnista * 0.67);
  }
  for (i = 0; i < 42; i++) {
    var u = (i * 193 % 379) / 379, v = (i * 331 % 577) / 577;
    oval(c, '#fff0bd66', M.B * u + Math.sin(i + M.t * 0.5) * 9, gy * v + Math.cos(i * 3 + M.t * 0.67) * 11, z * (0.4 + (i % 3) * 0.28));
  }
}
function krafter(c, S, y) {
  c.save(); c.translate(10, Math.round(y));
  c.fillStyle = '#0c0b15d9'; U.rund(c, 0, 0, 111, 34, 6); c.fill();
  c.strokeStyle = '#e5b46970'; c.lineWidth = 0.9; c.stroke();
  for (var i = 0; i < 5; i++) {
    c.fillStyle = i < S.uth ? '#ebb954' : '#4a392e';
    U.rund(c, 8 + i * 20, 7, 15, 7, 2); c.fill();
    if (i < S.uth) ruta(c, ljus, 9 + i * 20, 7.5, 13, 1.6);
  }
  c.fillStyle = '#f4dfb9'; c.font = '12.5px Georgia, serif'; c.textAlign = 'left'; c.fillText(Txt('krafter'), 8, 28);
  c.restore();
}
function bakgrund(c, b, gy, fy, z) {
  var B = b.B, H = b.H, sal = b.sal;
  ruta(c, '#090a14', 0, 0, B, H);
  c.drawImage(sal.cv, B / 2 - sal.w * z, gy - sal.tak * z, 2 * sal.w * z, sal.hojd * z);
  var skugga = ton(c, 0, 0, B, 0, ['#060717ab', '#080a180c', '#00000000', '#080a180c', '#060717ab']);
  ruta(c, skugga, 0, 0, B, H);
  ruta(c, ton(c, 0, 0, 0, Math.min(100, H * 0.23), ['#080712ce', '#08071200']), 0, 0, B, 100);
  ruta(c, ton(c, 0, fy, 0, Math.max(fy + 60, b.fri + 65), ['#08071300', '#08091682', '#080914f0']), 0, fy, B, H - fy);
}
function utsnitt(c, b, gy, fy, z) {
  // När kameran stannat kan man återanvända utsnittet pixel för pixel.
  if (b.fri !== b.malY) { bakgrund(c, b, gy, fy, z); return; }
  if (b.bakY !== b.fri) {
    var bak = b.bak.getContext('2d', { alpha: false });
    bak.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
    bakgrund(bak, b, gy, fy, z); b.bakY = b.fri;
  }
  c.save(); c.resetTransform(); c.drawImage(b.bak, 0, 0); c.restore();
}
function paGolvet(c, b, cx, fy, s, tid) {
  // En genomskinlig duk med bara duellanterna. Då speglas varken golvets
  // egna rutor eller åhörarna en gång till under stövlarna.
  var figur = b.figur, fc = figur.getContext('2d'), k = Math.min(2.4, s * b.dpr);
  var w = Math.ceil(500 * k), h = Math.ceil(280 * k);
  fc.resetTransform(); fc.clearRect(0, 0, w, h);
  fc.setTransform(k, 0, 0, k, w / 2, h - 9 * k);
  fc.lineCap = 'round'; fc.lineJoin = 'round';
  b.par.forEach(function (p) {
    oval(fc, '#09091a75', p.x, 0, 110, 8);
    oval(fc, '#070713bb', p.x + (p.hoger ? -1 : 1) * p.bak, 0, 25, 4);
    oval(fc, '#070713bb', p.x + (p.hoger ? -1 : 1) * p.fram, 0, 28, 4);
    faktare(fc, p, tid);
  });
  if (tid !== null && b.svar && !b.traff) glimt(fc, 0, b.hugg === 'hog' ? -193 : b.hugg === 'lag' ? -69 : -139, tid - b.byte);
  // Lägg över figurerna på hela bildpunkter så att eggen förblir skarp.
  var x = (Math.round(cx * b.dpr - w / 2) + w / 2) / b.dpr;
  var y = (Math.round(fy * b.dpr + 9 * k) - 9 * k) / b.dpr;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.drawImage(figur, 0, 0, w, h, -w / (2 * k), 9 - h / k, w / k, h / k);
  c.scale(1, -0.72); c.globalAlpha = 0.18;
  c.drawImage(figur, 0, 0, w, h - 9 * k, -w / (2 * k), 9 - h / k, w / k, h / k - 9);
  c.restore();
}
function ritaDuell(M, c) {
  var S = M.s, B = M.B, H = M.H, stilla = M.test || Mo.lugnt();
  var b = bilder.get(M), maxS = Math.min(B / 517, H / 399);
  if (!b || b.B !== B || b.H !== H || b.dpr !== M.dpr || b.spel !== S) {
    var k = Math.min(2.4, maxS * M.dpr);
    b = { B: B, H: H, dpr: M.dpr, spel: S, x: 5 - S.uth, malX: 5 - S.uth, vunna: S.vunna, ny: -1,
      sal: byggSal(M), bak: duk(M.cv.width, M.cv.height), figur: duk(500 * k, 280 * k) };
    bilder.set(M, b);
  }
  duellbild(M, b, stilla);
  var fy = Math.min(b.fri * 0.84 + 15, H * 0.72, 0.45 * H + 0.4 * B);
  var s = Math.min(maxS, Math.max(0.17, (fy - 36) / 242));
  // I stående bild får de tre stå högre i salen så klingorna går fria från ansiktena.
  var smal = B < 0.74 * H, gy = fy - (smal ? 229 : 62) * s;
  var z = smal ? b.sal.max * 0.87 : Math.max(b.sal.min, Math.min(b.sal.max, (gy - 27) / 388));
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  utsnitt(c, b, gy, fy, z);
  if (!stilla) levandeLjus(c, M, gy, z);
  var djup = Math.min(s * (smal ? 0.91 : 0.68), 1.46 * z);
  for (var i = 0; i < 3; i++) {
    var fram = i >= S.vunna ? 0 : !stilla && i === S.vunna - 1 ? mjuk((M.t - b.ny) / 0.68) : 1;
    c.save(); c.translate(B / 2 + (i - 1) * 65 * djup, gy + (12 + 19 * fram) * djup);
    c.scale(djup, djup); ahorare(c, i, S.tre, fram); c.restore();
  }
  // Ett steg bakåt per förlorad kraft, med plats för den bakre foten även på telefon.
  var cx = B / 2 - Math.min(s * 22, Math.max(0, (B / 2 - 240 * s) / 5)) * b.x;
  paGolvet(c, b, cx, fy, s, stilla ? null : M.t);
  if (!stilla && S.blixt) ruta(c, 'rgba(255,220,200,' + S.blixt * 0.6 + ')', 0, 0, B, H);
  krafter(c, S, Math.max(53, Math.min(b.fri - 42, fy + 22)));
  M.status(S.fas === 'parad' ? Txt('Parera!') : Txt('Sagda argument: {0} av {1}', S.antal, S.behov));
  c.restore();
}

Mo.spel.duellen = function (opt) { var M = Mo.scen(DEF, opt); return M; };
Mo.spel.duellen._ORD = ORD;
})();
