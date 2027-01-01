/* Fälttåget – äntringen av pansarskeppet, natten till den 2 mars 1868 (ft_bord_logik.js).
   Reglerna för det som händer ombord, utan skärm, så att de går att pröva i Node (test/bord_test.js).
   Skärmen finns i ft_kanoter.js (floden och däcket), ft_bord.js (siktet, repstegen, kniven och
   slutscenen) och ft_bord_rit.js (bilderna).

   Sex man kan komma ombord: du själv och fem med namn, en i varje kanot. Var och en får en order:
     vakt    – ta en däcksvakt. Den som kommer bakifrån på en vakt som inget vet kan fälla honom tyst.
     lucka   – kila en lucka och håll den. Tre luckor, och under dem sover besättningen.
     ankare  – gå till ankarspelet. Det börjar gå först när du säger till (B.veva), för kättingen väcker skeppet.
     roder   – ratten i aktern. När kättingen har gått hjälper rodret kanoterna att få skeppet mot er strand.
     folj    – håll dig intill mig.
     vanta   – ligg still där du är.
   Så länge ingen hörs sover besättningen och larmet växer knappt. Ett rop, en strid eller ankarspelet
   väcker den. Då trycker den på de luckor som inte är kilade, och inifrån skrovet går signalskott
   tills de andra pansarskeppen lättar ankar och skjuter rent däck med kartescher. Den som då har
   hunnit driva utom räckhåll, eller står på grund vid den egna stranden, har ett pansarskepp.

   När du själv möter en vakt avgörs det av spelaren (knivmötet i ft_bord.js): reglerna stannar
   (D.vantar) tills B.duUtfall har fått svaret. Provspelarna svarar med B.duAuto. */
(function (rot) {
'use strict';
var FT = rot.FT = rot.FT || {}, B = FT.Bord = {};

// fart: steg i sekunden över däck. kil: sekunder för en kil. hall: så länge sitter hans kil när ingen håller den.
// vikt: mans arbete vid spelet. tyst: chansen att fälla en ovetande vakt utan ljud. kraft: i öppen strid.
// sarbar: hur lätt han blir sårad. hors: hur lätt en vakt får syn på honom.
B.FOLK = {
  du: { id: 'du', namn: Txt('Du själv'), kort: Txt('Du'), roll: Txt('Sergeant under kapten Genes'), par: 1, fart: 42, kil: 3.5, hall: 12, vikt: 1, tyst: 0, kraft: 0, sarbar: 1, hors: 0.5, roder: 1 },
  silvestre: { id: 'silvestre', namn: 'Silvestre Núñez', kort: 'Silvestre', roll: 'Korpral, slaktare från saladeron i Asunción', par: 1, fart: 42, kil: 3.5, hall: 12, vikt: 1, tyst: 0.8, kraft: 0.30, sarbar: 0.5, hors: 0.3, roder: 1,
    formaga: 'Bäst med kniven. Tar en vakt ensam, och oftast utan ett ljud.', bakgrund: 'Har varit med sedan Tuyutí. Han talar inte om det.' },
  ramon: { id: 'ramon', namn: 'Ramón Ayala', kort: 'Ramón', roll: 'Timmerman från Luque', par: 2, fart: 42, kil: 1.3, hall: 60, vikt: 1, tyst: 0.3, kraft: 0.10, sarbar: 1, hors: 0.5, roder: 1,
    formaga: 'Hans kilar sitter kvar. Han kilar en lucka och går vidare till nästa.', bakgrund: 'Byggde oxkärror före kriget. I ränseln ligger en trähäst som han snidar på, åt dottern som fyller sex i maj.' },
  kai: { id: 'kai', namn: 'Ka\u2019i', kort: 'Ka\u2019i', roll: 'Nitton år, från Villeta', par: 2, fart: 70, kil: 3.5, hall: 12, vikt: 1, tyst: 0.5, kraft: 0.07, sarbar: 1.2, hors: 0.15, roder: 1,
    formaga: 'Snabbast över däck och svårast att få syn på. Ingen slagskämpe.', bakgrund: 'Namnet betyder apan. Som pojke simmade han över floden för att stjäla apelsiner på Chacosidan.' },
  toro: { id: 'toro', namn: 'Vicente Benítez', kort: 'Toro', roll: 'Yerbabärare från Alto Paraná', par: 3, fart: 34, kil: 3, hall: 12, vikt: 2, tyst: 0.25, kraft: 0.22, sarbar: 0.8, hors: 0.9, roder: 1,
    formaga: 'Gör två mans arbete vid ankarspelet. Han hörs när han går.', bakgrund: 'Bar hundra kilo yerba på ryggen genom skogen i nio år. Skrattar åt det mesta.' },
  practico: { id: 'practico', namn: 'José Cardozo', kort: 'Práctico', roll: 'Lots på ångarna till Mato Grosso', par: 3, fart: 42, kil: 3.5, hall: 12, vikt: 1, tyst: 0.3, kraft: 0.10, sarbar: 1, hors: 0.5, roder: 2.2,
    formaga: 'Kan rodret. Kan svara på portugisiska när någon ropar, en gång.', bakgrund: 'Har druckit kaffe ombord på skepp som det här. Han säger inte med vem.' }
};
B.ORDNING = ['du', 'silvestre', 'ramon', 'kai', 'toro', 'practico'];
B.NAMNGIVNA = B.ORDNING.slice(1);
B.SYSSLOR = ['vakt', 'lucka', 'ankare', 'roder', 'folj', 'vanta'];
B.LUCKNAMN = [Txt('fören'), Txt('mitten'), Txt('aktern')];
// Däckets mått: u längs skeppet från stäven (0 till 300), v tvärs över (−30 till 30)
B.PLATS = { for: 12, spel: 26, lucka: [62, 196, 252], roder: 276 };
B.SLINGA = [[-18, 14], [18, 14], [20, 150], [18, 286], [-18, 286], [-20, 150]];      // vakternas rond runt kasematten
B.P = { larmTyst: 0.006, larmVaken: 0.028, vaknar: 0.4, utfall: [14, 17, 20], vakenVid: 0.7, horRop: 90, uppe: 2, maxVakter: 9, ankarTid: 80, ankarMax: 4, strom: 40, paddel: 0.006, roder: 0.010,
  larmTid: 15, larmTidEnsam: 45, salva: 6, salvaTraff: 0.24, rackhall: 700, banken: 2200, stal: 1.5, vaktFart: 0.03, jaktFart: 30, syn: 55, upptack: 0.5, strid: 0.24,
  rop: 0.10, sedd: 0.12, kilLjud: 0.02, svar: 0.3, lugn: 6, nara: 9, sarad: 0.6, snubbla: 5, tung: 0.012, hor: 40, skottHall: 70, skottTraff: 0.35, skottLarm: [0.3, 0.12], ladda: 7 };
// Telefonen: tre knappar i stället för tjugo, så männen klarar mer själva. Larmet växer långsammare och kilarna sitter längre.
B.P.larmVaken = 0.014; B.P.larmTyst = 0.003; B.P.strid = 0.13; B.P.utfall = [26, 30, 34]; B.P.larmTid = 24; B.P.salvaTraff = 0.14; B.P.ankarTid = 60; B.P.uppe = 1; B.P.maxVakter = 5; B.P.upptack = 0.3;
B.ORDNING.forEach(function (id) { var f = B.FOLK[id]; f.kil = Math.min(f.kil, 2.4); f.hall = Math.max(f.hall, 45); f.kraft = f.kraft ? f.kraft * 1.5 : 0; });

// Vilka som kom fram. fangst: 'hel' (repet tog mitt i) eller 'halv' (bara din egen kanot). folj: 0–2 kanotpar till bakom er.
B.ombord = function (fangst, folj) {
  var ut = ['du']; if (fangst === 'hel') ut.push('silvestre'); if (folj >= 1) ut.push('ramon', 'kai'); if (folj >= 2) ut.push('toro', 'practico'); return ut;
};
B.vaktPos = function (p) {
  var q = B.SLINGA, n = q.length, x = (p % 1 + 1) % 1 * n, i = Math.floor(x), f = x - i, a = q[i], b = q[(i + 1) % n];
  return { v: a[0] + (b[0] - a[0]) * f, u: a[1] + (b[1] - a[1]) * f, rv: b[0] - a[0], ru: b[1] - a[1] };
};
// Vakterna på däck: en utkik i stäven (honom möter du vid relingen), en i aktern som ser ut över floden, och resten går ronden.
B.vaktlista = function (n, rnd) {
  var ut = [], i, r = rnd || function () { return 0.5; };
  if (n >= 2) { ut.push({ post: 16, ru: -1, utkik: 'for' }); if (n >= 3) ut.push({ post: 290, ru: 1, utkik: 'akter' }); }
  var k = n - ut.length; for (i = 0; i < k; i++) ut.push({ p: (i + 0.3 + 0.25 * r()) / k, fart: B.P.vaktFart * (0.85 + 0.3 * r()) });
  return ut;
};
// o: { folk: [id], vakter: antal eller [{ p, vaken }] eller [{ post, ru }], larm: 0–1 från färden, stal, ensam, par: kanotpar vid sidan, forst: 'pil' om spelaren redan har fällt en vakt med bågen, sida: ±1 }
B.nytt = function (o) {
  o = o || {}; var folk = o.folk || B.ORDNING, sida = o.sida || 1, vk = o.vakter == null ? 6 : o.vakter, i;
  if (typeof vk === 'number') vk = (o.larm || 0) >= 1 ? B.vaktlista(vk).map(function (g, k) { return { p: (k + 0.35) / vk }; }) : B.vaktlista(vk);
  void i;
  var D = { t: 0, sida0: sida, man: folk.map(function (id, k) { return { id: id, u: 1 + (k % 3) * 3.5, v: sida * (16 - Math.floor(k / 3) * 9), order: { typ: 'vanta' }, gor: 'vantar', sar: 0, nere: false, strid: null }; }),
    vakter: vk.map(function (g, k) { return { id: k, p: g.p || 0, post: g.post == null ? null : g.post, utkik: g.utkik || null, fart: g.fart || B.P.vaktFart * (0.85 + ((k * 37) % 30) / 100), vaken: !!g.vaken || (o.larm || 0) >= 1, nere: false, mot: null, u: 0, v: 0, ru: g.ru || 1, laddT: 0 }; }),
    luckor: [0, 1, 2].map(function () { return { kil: 0, ut: 0, av: null, vid: null }; }), ankare: 0, veva: false, vevar: false, loss: false, drift: 0, sida: 0, par: o.par || 1,
    larm: Math.min(1, o.larm || 0), vakna: false, larmT: -1, salvaT: 0, salvor: 0, larmat: false, uppe: 0, svarat: false, lugnT: 0, stal: !!o.stal, ensam: !!o.ensam,
    hand: [], slut: null, vantar: null, n0: folk.length, forst: o.forst || null, forstAv: o.forst ? 'du' : null, nasta: vk.length };
  D.vakter.forEach(function (g) { if (g.post != null) { g.u = g.post; g.v = (g.utkik === 'for' ? sida : -sida) * 22; return; } var q = B.vaktPos(g.p); g.u = q.u; g.v = q.v; g.ru = q.ru; });
  if (D.larm >= B.P.vaknar) D.vakna = true;
  return D;
};
B.mannen = function (D, id) { for (var i = 0; i < D.man.length; i++) if (D.man[i].id === id) return D.man[i]; return null; };
B.vakten = function (D, id) { for (var i = 0; i < D.vakter.length; i++) if (D.vakter[i].id === id) return D.vakter[i]; return null; };
B.kan = function (m) { return m && !m.nere; };
B.uppe = function (D) { return D.man.filter(B.kan); };
B.vakterKvar = function (D) { return D.vakter.filter(function (g) { return !g.nere; }); };
B.kilade = function (D) { return D.luckor.filter(function (l) { return l.kil >= 1; }).length; };

// ── order ──
// mal: för vakt ett vakt-id eller null (närmaste), för lucka 0–2 eller null (den som behöver det mest)
B.order = function (D, id, typ, mal) {
  var m = B.mannen(D, id); if (D.slut || !B.kan(m) || B.SYSSLOR.indexOf(typ) < 0) return false;
  if (typ === 'ankare' && D.loss) return false;
  if (typ === 'folj' && id === 'du') return false;
  if (typ === 'lucka' && mal != null && !(mal >= 0 && mal <= 2)) mal = null;
  if (typ === 'vakt' && mal != null) { var g = B.vakten(D, mal); if (!g || g.nere) mal = null; }
  if (typ === 'vakt' && !B.vakterKvar(D).length) return false;
  m.order = { typ: typ, mal: mal == null ? null : mal }; m.sistLucka = null; return true;
};
// Ankarspelet går först när du säger till. Det går inte att ta tillbaka: kättingen har redan hörts.
B.lattaAnkar = function (D) { if (D.slut || D.loss || D.veva) return false; D.veva = true; return true; };
// Práctico svarar på portugisiska: larmet sjunker och står still en stund. En gång.
B.svara = function (D) {
  var m = B.mannen(D, 'practico'); if (D.slut || D.svarat || !B.kan(m) || m.strid != null || D.larm >= 1) return false;
  D.svarat = true; D.larm = Math.max(0, D.larm - B.P.svar); D.lugnT = B.P.lugn; D.hand.push({ typ: 'svar', vem: 'practico' }); return true;
};
B.kanSvara = function (D) { var m = B.mannen(D, 'practico'); return !D.slut && !D.svarat && B.kan(m) && m.strid == null && D.larm < 1; };
// Färdiga order för hela gruppen. Du själv får ingen order av dem.
B.PLANER = {
  tyst: { namn: 'Tyst först', text: 'Knivarna tar vakterna, Ramón kilar luckorna, och de andra går till sina platser och väntar.' },
  luckor: { namn: 'Alla luckor nu', text: 'Var och en till närmaste lucka. För när skeppet har vaknat.' },
  ankar: { namn: 'Allt på ankaret', text: 'Alla starka armar till spelet, och det börjar gå genast. Fort, och högljutt.' }
};
B.plan = function (D, namn) {
  var ut = {}, har = function (id) { return B.kan(B.mannen(D, id)); }, vk = B.vakterKvar(D).length, fria;
  if (namn === 'tyst') {
    if (har('silvestre')) ut.silvestre = { typ: vk ? 'vakt' : 'lucka' };
    if (har('ramon')) ut.ramon = { typ: 'lucka' };
    if (har('kai')) ut.kai = { typ: vk && !har('silvestre') ? 'vakt' : 'lucka' };
    if (har('toro')) ut.toro = { typ: D.loss ? 'lucka' : 'ankare' };
    if (har('practico')) ut.practico = { typ: 'roder' };
  } else if (namn === 'luckor') {
    fria = B.NAMNGIVNA.filter(har); fria.forEach(function (id) { ut[id] = { typ: 'lucka' }; });
  } else if (namn === 'ankar') {
    B.NAMNGIVNA.filter(har).forEach(function (id) { ut[id] = { typ: id === 'ramon' ? 'lucka' : id === 'practico' && D.loss ? 'roder' : D.loss ? 'lucka' : 'ankare' }; }); ut.veva = true;
  }
  return ut;
};
// Verkställ en tolkad order: { order: { id: { typ, mal } }, veva, svara }. Ger en lista över vad som togs emot.
B.utfor = function (D, tolk) {
  var gjort = []; if (!tolk) return gjort;
  Object.keys(tolk.order || tolk).forEach(function (id) { var x = (tolk.order || tolk)[id]; if (!x || !x.typ) return; if (B.order(D, id, x.typ, x.mal)) gjort.push({ id: id, typ: x.typ, mal: x.mal == null ? null : x.mal }); });
  if ((tolk.veva === true || (tolk.order && tolk.order.veva === true)) && B.lattaAnkar(D)) gjort.push({ id: null, typ: 'veva' });
  if (tolk.svara && B.svara(D)) gjort.push({ id: 'practico', typ: 'svara' });
  return gjort;
};

// ── stegen ──
function sarad(D, m, av) {
  if (!B.kan(m)) return; m.sar++; if (m.sar >= 2) { m.nere = true; m.strid = null; D.hand.push({ typ: 'faller', vem: m.id, av: av }); } else D.hand.push({ typ: 'sarad', vem: m.id, av: av });
}
function vakna(D, varfor) { if (D.vakna) return; D.vakna = true; D.hand.push({ typ: 'vakna', varfor: varfor }); }
function ropVid(D, u) { D.vakter.forEach(function (g) { if (!g.nere && !g.vaken && Math.abs(g.u - u) < B.P.horRop) g.vaken = true; }); }
function faller(D, g, av, tyst) {
  g.nere = true; g.mot = null; D.man.forEach(function (m) { if (m.strid === g.id) m.strid = null; if (m.order.typ === 'vakt' && m.order.mal === g.id) m.order.mal = null; });
  if (!D.forstAv) D.forstAv = av; if (av === 'du') { D.duDodat = (D.duDodat || 0) + 1; if (!D.forst) D.forst = 'kniv'; }
  D.hand.push({ typ: tyst ? 'tyst' : 'vakt', vem: av, vakt: g.id });
}
var OPPEN = { gar: 1, smyger: 1, vevar: 1, styr: 1 };      // den som kilar sitter på knä i luckkarmens skugga
function hotad(D, m, utom) { return D.vakter.some(function (g) { if (g.nere || g.vaken || g.mot != null || g.id === utom) return false; var d = m.u - g.u, ad = Math.abs(d); if (g.post != null) return ad < 24 && (d > 0) === (g.ru > 0); return ad < B.P.syn + 10 && (ad < 14 || g.ru === 0 || (d > 0) === (g.ru > 0)); }); }
// du själv möter en vakt: reglerna väntar på spelaren. Den som följer dig är med, och då går det lättare.
function duMoter(D, g, ovetande) {
  var du = B.mannen(D, 'du'), hj = D.man.filter(function (m) { return m.id !== 'du' && B.kan(m) && m.strid == null && (m.order.typ === 'folj' || (m.order.typ === 'vakt' && m.malVakt === g.id)) && Math.abs(m.u - du.u) < 24; })[0];
  g.mot = 'du'; du.strid = g.id; du.gor = 'strid'; D.vantar = { vakt: g.id, ovetande: !!ovetande, hjalp: hj ? hj.id : null }; D.hand.push({ typ: 'duStrid', vakt: g.id, ovetande: !!ovetande, hjalp: hj ? hj.id : null });
}
function narmasteVakt(D, m) { var b = null, bd = 1e9; D.vakter.forEach(function (g) { if (g.nere) return; var d = Math.abs(g.u - m.u) + (g.vaken ? -20 : 0); if (d < bd) { bd = d; b = g; } }); return b; }
function luckaAt(D, m) {
  // den lucka som behöver honom mest: okilad och utan någon annan på väg dit, och sedan den närmaste
  var F = B.FOLK[m.id], b = -1, bv = -1e9;
  if (F.hall < 40 && m.sistLucka != null) return m.sistLucka;
  D.luckor.forEach(function (l, i) {
    var annan = D.man.some(function (o) { return o !== m && B.kan(o) && o.order.typ === 'lucka' && o.malLucka === i; }); if (annan) return;
    var av = Math.abs(B.PLATS.lucka[i] - m.u), v;
    if (F.hall >= 40) v = (l.kil < 0.8 ? 500 - l.kil * 300 + (D.vakna ? l.ut * 20 : 0) : 0) + (m.sistLucka === i ? (l.kil < 1 ? 600 : 40) : 0) - av * 0.5;      // skötaren gör färdigt den han håller på med och tar sedan den som har börjat släppa
    else v = (1 - l.kil) * 300 - av + (D.vakna ? l.ut * 12 : 0) + (m.sistLucka === i ? 120 : 0) - (l.kil >= 1 ? 200 : 0);                  // de andra väljer en lucka och håller den
    if (v > bv) { bv = v; b = i; }
  });
  return b;
}
B.steg = function (D, dt, rnd) {
  if (D.slut || D.vantar) return; var P = B.P; D.t += dt; D.hand.length = 0;
  var du = B.mannen(D, 'du');
  if (!D.vakna && D.larm >= P.vaknar) vakna(D, 'larm');
  // ── vakterna går sin rond, får syn på någon, eller jagar ──
  D.vakter.forEach(function (g) {
    if (g.nere || g.mot != null) return;
    if (!g.vaken) {
      if (g.post == null) { g.p += g.fart * dt; var q = B.vaktPos(g.p); g.u = q.u; g.v = q.v; g.ru = q.ru; }
      if (D.larm >= P.vakenVid) { g.vaken = true; return; }
      for (var i = 0; i < D.man.length; i++) {
        var m = D.man[i]; if (!B.kan(m) || m.strid != null) continue; var d = m.u - g.u, ad = Math.abs(d); if (ad > P.syn) continue;
        var mot = g.post != null ? (d > 0) === (g.ru > 0) && ad < 20 : ad < 14 || g.ru === 0 || (d > 0) === (g.ru > 0), F = B.FOLK[m.id], oppen = OPPEN[m.gor], chans = 0;
        if (oppen && mot) chans = P.upptack * F.hors;
        else if (!oppen && ad < P.snubbla) chans = 0.4 * F.hors;
        if (oppen && F.hors > 0.8 && ad < P.hor && (m.gor === 'gar' || m.gor === 'smyger')) chans = Math.max(chans, 0.12);      // den tunge hörs också bakifrån
        if (rnd() < chans * dt) { g.vaken = true; D.larm += P.sedd; vakna(D, 'sedd'); D.hand.push({ typ: 'upptackt', vem: m.id, vakt: g.id }); break; }
      }
    } else {
      // jagar den närmaste som står upp
      var b = null, bd = 1e9; D.man.forEach(function (m) { if (!B.kan(m)) return; var d = Math.abs(m.u - g.u); if (d < bd) { bd = d; b = m; } });
      if (!b) return; var s = Math.sign(b.u - g.u); g.ru = s || g.ru;
      if (g.laddT > 0) g.laddT -= dt; else if (bd > P.nara && bd < P.skottHall) { g.laddT = P.ladda; D.larm += P.skottLarm[D.skott ? 1 : 0]; D.skott = (D.skott || 0) + 1; vakna(D, 'skott'); var tr = rnd() < P.skottTraff; D.hand.push({ typ: 'skott', vakt: g.id, vem: b.id, traff: tr }); if (tr) sarad(D, b, 'skott'); if (!B.kan(b)) return; }
      if (bd > P.nara) g.u += s * Math.min(bd - P.nara + 1, P.jaktFart * dt); g.v += (b.v - g.v) * Math.min(1, 2 * dt);
      if (Math.abs(b.u - g.u) <= P.nara) { g.mot = b.id; if (b.strid == null) b.strid = g.id; }
    }
  });
  // ── männen går dit de ska och gör sitt ──
  var vidSpel = 0, rorsman = null;
  D.luckor.forEach(function (l) { l.vid = null; });
  D.man.forEach(function (m) {
    if (!B.kan(m)) return; var F = B.FOLK[m.id], o = m.order, mal = m.u, takt = m.sar ? P.sarad : 1; m.malLucka = null;
    if (m.strid != null) { m.gor = 'strid'; return; }
    if (o.typ === 'vanta') { m.gor = 'vantar'; return; }
    if (o.typ === 'folj') { if (!B.kan(du)) { m.gor = 'vantar'; return; } mal = du.u + (m.u < du.u ? -8 : 8); if (Math.abs(du.u - m.u) < 12) { m.gor = 'foljer'; return; } }
    else if (o.typ === 'ankare') { if (D.loss) { m.order = { typ: 'vanta' }; m.gor = 'vantar'; return; } mal = B.PLATS.spel; }
    else if (o.typ === 'roder') mal = B.PLATS.roder;
    else if (o.typ === 'lucka') { var li = o.mal != null ? o.mal : luckaAt(D, m); if (li < 0) { m.gor = 'vantar'; return; } m.malLucka = li; m.sistLucka = li; mal = B.PLATS.lucka[li]; }
    else if (o.typ === 'vakt') {
      var g = o.mal != null ? B.vakten(D, o.mal) : null; if (!g || g.nere) g = narmasteVakt(D, m);
      if (!g) { m.order = { typ: 'vanta' }; m.gor = 'vantar'; return; } m.malVakt = g.id;
      var d = g.u - m.u, ad = Math.abs(d), serMig = !g.vaken && g.mot == null && g.post == null && (g.ru === 0 || (-d > 0) === (g.ru > 0));
      if (ad <= P.nara) {      // framme: hugget
        if (m.id === 'du') { duMoter(D, g, !g.vaken); return; }
        if (!g.vaken) {
          if (rnd() < Math.min(0.95, F.tyst + (D.stal ? 0.15 : 0))) { faller(D, g, m.id, true); m.gor = 'vantar'; return; }
          g.vaken = true; D.larm += P.rop; vakna(D, 'rop'); ropVid(D, g.u); D.hand.push({ typ: 'rop', vem: m.id, vakt: g.id });
        }
        if (g.mot == null) g.mot = m.id; m.strid = g.id; m.gor = 'strid'; return;
      }
      // en vakt som kommer emot honom väntar han in i skuggan; en som går ifrån honom smyger han ikapp
      if (!g.vaken && ((serMig && ad > 14 && ad < P.syn + 25) || hotad(D, m, g.id))) { m.gor = 'lurar'; return; }
      mal = g.u; m.gor = 'smyger';
    }
    if (o.typ !== 'vakt' && !(o.typ === 'ankare' && D.veva) && hotad(D, m)) { m.gor = 'lurar'; return; }      // så länge en vakt som inget vet kommer emot honom ligger han still
    var dm = mal - m.u, steg = F.fart * takt * (o.typ === 'vakt' ? 0.8 : 1) * dt;
    if (Math.abs(dm) > 2) { m.u += Math.sign(dm) * Math.min(Math.abs(dm), steg); if (o.typ !== 'vakt') m.gor = 'gar'; if (!D.vakna && F.hors > 0.8) D.larm += P.tung * dt; return; }
    // framme
    if (o.typ === 'ankare') { if (D.veva) { vidSpel += F.vikt * takt; m.gor = 'vevar'; } else m.gor = 'vidSpel'; }
    else if (o.typ === 'roder') { m.gor = D.loss ? 'styr' : 'vidRoder'; if (!rorsman || F.roder > B.FOLK[rorsman.id].roder) rorsman = m; }
    else if (o.typ === 'lucka') {
      var l = D.luckor[m.malLucka]; l.vid = m.id;
      if (l.kil < 1) { l.kil = Math.min(1, l.kil + dt * takt / F.kil); l.av = m.id; m.gor = 'kilar'; if (l.kil >= 1 && !l.klar) { l.klar = true; D.larm += P.kilLjud; D.hand.push({ typ: 'kilad', vem: m.id, lucka: m.malLucka }); } }
      else { m.gor = 'haller'; if (F.hall >= 40 && o.mal == null && luckaAt(D, m) !== m.malLucka && D.luckor.some(function (x) { return x.kil < 0.9; })) l.vid = null; }
    }
  });
  if (D.vantar) return;
  // ── striderna ──
  D.vakter.forEach(function (g) {
    if (g.nere || g.mot == null) return;
    var mot = D.man.filter(function (m) { return B.kan(m) && m.strid === g.id; });
    if (!mot.length) { g.mot = null; return; }
    if (mot.some(function (m) { return m.id === 'du'; })) { if (!D.vantar) duMoter(D, g, false); return; }      // din egen strid avgör du själv
    vakna(D, 'strid'); D.larm += 0.03 * dt;
    var kraft = 0; mot.forEach(function (m) { kraft += B.FOLK[m.id].kraft * (m.sar ? P.sarad : 1) * (m.order.typ === 'vakt' || m.order.typ === 'folj' ? 1 : 0.7); });
    if (rnd() < kraft * (D.stal ? P.stal : 1) * dt) { faller(D, g, mot[0].id, false); return; }
    var off = mot[Math.floor(rnd() * mot.length)]; if (rnd() < P.strid * B.FOLK[off.id].sarbar / mot.length / (D.stal ? 1.25 : 1) * dt) { sarad(D, off, 'vakt'); if (!B.kan(off) && g.mot === off.id) g.mot = null; }
  });
  if (D.vantar) return;
  // ── luckorna ──
  D.luckor.forEach(function (l, i) {
    if (!D.vakna) return;
    if (l.kil >= 1 && l.vid == null) l.kil = Math.max(0, l.kil - dt / (l.av && B.FOLK[l.av] ? B.FOLK[l.av].hall : 12));
    else if (l.kil < 1 && l.kil >= 0.5 && l.vid == null) l.kil = Math.max(0, l.kil - dt / 12);
    if (l.kil < 0.5) { if (l.klar) { l.klar = false; D.hand.push({ typ: 'slapper', lucka: i }); } l.ut += dt; if (l.ut >= P.utfall[i]) { l.ut = 0; l.kil = 0; D.larm += 0.25; D.uppe++; var n = Math.min(P.uppe, P.maxVakter - B.vakterKvar(D).length); for (var k = 0; k < n; k++) D.vakter.push({ id: D.nasta++, p: 0, fart: P.vaktFart, vaken: true, nere: false, mot: null, u: B.PLATS.lucka[i] + (k ? 6 : -6), v: k ? 8 : -8, ru: 1, uppifran: i, laddT: 3 + k }); D.hand.push({ typ: 'utfall', lucka: i, n: n }); } }
    else l.ut = Math.max(0, l.ut - dt * 2);
  });
  // ── ankaret och strömmen ──
  if (!D.loss) {
    if (D.veva && vidSpel > 0) { if (!D.vevar) { D.vevar = true; vakna(D, 'spel'); D.hand.push({ typ: 'veva' }); } D.ankare += Math.min(P.ankarMax, vidSpel) * dt / P.ankarTid; }
    if (D.ankare >= 1) { D.ankare = 1; D.loss = true; D.larm += 0.15; D.hand.push({ typ: 'ankare' }); }
  } else { D.drift += P.strom * dt; D.sida = Math.min(1, D.sida + (D.par * P.paddel + (rorsman ? P.roder * B.FOLK[rorsman.id].roder * (rorsman.sar ? P.sarad : 1) : 0)) * dt); D.rorsman = rorsman ? rorsman.id : null; }
  // ── larmet och de andra skeppen ──
  if (D.lugnT > 0) D.lugnT -= dt; else D.larm += (D.vakna ? P.larmVaken : P.larmTyst) * dt;
  D.larm = Math.min(1, D.larm);
  if (D.larm >= 1 && !D.larmat) { D.larmT = (D.ensam ? P.larmTidEnsam : P.larmTid) * (D.t < 1 ? 0.5 : 1); D.larmat = true; vakna(D, 'larm'); D.hand.push({ typ: 'larm' }); }
  if (D.larmat) {
    D.larmT = Math.max(0, D.larmT - dt);      // när tiden är ute skjuter de, salva efter salva, tills skeppet har drivit utom räckhåll
    if (D.larmT <= 0 && D.drift < P.rackhall) { D.salvaT -= dt; if (D.salvaT <= 0) { D.salvaT = P.salva; D.salvor++; D.hand.push({ typ: 'salva' }); D.man.forEach(function (m) { if (B.kan(m) && rnd() < P.salvaTraff) { sarad(D, m, 'salva'); } }); D.vakter.forEach(function (g) { if (!g.nere && g.mot != null && !B.kan(B.mannen(D, g.mot))) g.mot = null; }); } }
  }
  // ── slutet ──
  if (D.loss && D.sida >= 1) D.slut = 'grund';
  else if (!B.kan(du)) D.slut = 'slagna';
  else if (B.uppe(D).length <= 1 && B.vakterKvar(D).length > 0 && D.n0 > 1) D.slut = 'slagna';
  else if (D.loss && D.drift >= P.banken) D.slut = 'bank';
};
// Vakten vid relingen, där repstegen kommer upp: honom möter du själv innan något annat händer. Ger null om däcket är tomt.
B.relingen = function (D) {
  var kv = B.vakterKvar(D), du = B.mannen(D, 'du'); if (!kv.length || D.vantar || !B.kan(du)) return null;
  var g = kv.filter(function (x) { return x.utkik === 'for'; })[0] || kv.filter(function (x) { return Math.abs(x.u - B.PLATS.for) < 40; }).sort(function (a, b) { return Math.abs(a.u - B.PLATS.for) - Math.abs(b.u - B.PLATS.for); })[0];
  if (!g) return null;      // utkiken är redan fälld och ingen annan står nära: ni kommer upp osedda
  g.mot = 'du'; du.strid = g.id; D.vantar = { vakt: g.id, ovetande: !g.vaken, hjalp: null, relingen: true }; return D.vantar;
};
// Ditt eget möte med en vakt är avgjort. res: { nere: vakten föll, tyst: utan ljud, sar: antal sår du fick }
B.duUtfall = function (D, res) {
  if (!D.vantar) return false; var g = B.vakten(D, D.vantar.vakt), du = B.mannen(D, 'du'), P = B.P; D.vantar = null; res = res || {}; D.hand.length = 0;
  if (!res.tyst) { D.larm = Math.min(1, D.larm + P.rop); if (g) { g.vaken = true; ropVid(D, g.u); } vakna(D, 'rop'); }
  for (var i = 0; i < (res.sar || 0); i++) sarad(D, du, 'vakt');
  if (g && res.nere !== false) faller(D, g, 'du', !!res.tyst); else if (g) { g.mot = null; du.strid = null; }
  if (du.order.typ === 'vakt' && !B.vakterKvar(D).length) du.order = { typ: 'vanta' };
  if (!B.kan(du)) D.slut = 'slagna';
  return true;
};
// Provspelarnas svar. skick 0–1: hur bra spelaren är med kniven.
B.duAuto = function (D, rnd, skick) {
  if (!D.vantar) return null; var res;
  if (D.vantar.ovetande && rnd() < 0.3 + 0.6 * skick) res = { nere: true, tyst: true, sar: 0 };
  else res = { nere: true, tyst: false, sar: rnd() < 0.3 + 0.6 * skick ? 0 : 1 };
  B.duUtfall(D, res); return res;
};
B.betyg = function (D) {
  var fallna = D.man.filter(function (m) { return m.nere; }).length;
  if (D.slut === 'grund') return { grad: D.salvor === 0 && fallna === 0 ? 'lysande' : 'seger', tagen: true };
  if (D.slut === 'bank') return { grad: 'taktisk', tagen: false };
  return { grad: D.loss || !B.vakterKvar(D).length ? 'taktisk' : 'nederlag', tagen: false };
};
// Vilka som syns i slutscenen: den som bjuder på rom, och den som står för sig själv. 'soldat' är en av dem som kom ombord från stranden.
B.slutroller = function (D) {
  var lever = function (id) { return B.kan(B.mannen(D, id)); }, tyst = ['ramon', 'silvestre', 'practico', 'kai', 'toro'].filter(lever)[0] || 'soldat';
  var rom = ['toro', 'kai', 'practico', 'silvestre', 'ramon'].filter(function (id) { return lever(id) && id !== tyst; })[0] || 'soldat';
  return { rom: rom, tyst: tyst, forst: D.forst || null };
};
// Vad han gör just nu, i klartext
B.lage = function (D, m) {
  if (m.nere) return 'har fallit';
  var L = B.LUCKNAMN, t = { strid: 'i strid', vantar: 'väntar', foljer: 'följer dig', gar: 'på väg', smyger: 'smyger mot en vakt', lurar: 'väntar in en vakt', vidSpel: 'vid ankarspelet, väntar på ordet', vevar: 'vevar', vidRoder: 'vid rodret, väntar', styr: 'styr mot stranden', kilar: 'kilar', haller: 'håller luckan' }[m.gor] || 'väntar';
  if (m.gor === 'gar') t = m.order.typ === 'ankare' ? 'på väg till ankarspelet' : m.order.typ === 'roder' ? 'på väg till rodret' : m.order.typ === 'lucka' && m.malLucka != null ? 'på väg till luckan i ' + L[m.malLucka] : m.order.typ === 'folj' ? 'kommer efter dig' : 'på väg';
  if ((m.gor === 'kilar' || m.gor === 'haller') && m.malLucka != null) t = (m.gor === 'kilar' ? 'kilar luckan i ' : 'håller luckan i ') + L[m.malLucka];
  return t + (m.sar ? ', sårad' : '');
};

// ── egna order i fritext ──
var NAMN = { du: ['jag', 'själv', 'mig själv'], ramon: ['ramón', 'ramon', 'ayala', 'timmerman'], silvestre: ['silvestre', 'sylvester', 'korpral', 'núñez', 'nunez', 'slaktar'], toro: ['toro', 'tjuren', 'vicente', 'benítez', 'benitez'],
  kai: ['ka\u2019i', 'ka\'i', 'kai', 'kaí', 'kaj', 'apan', 'pojken'], practico: ['práctico', 'practico', 'praktiko', 'praktikan', 'cardozo', 'lotsen', 'josé', 'jose'] };
var SAK = [['vakt', /vakt|döda|tysta ner|kniv|ta honom|ta dem|anfall|slå ner|oskadliggör|fäll/], ['lucka', /luck|kila|kilar|kilen|kilarna/], ['ankare', /ankar|kätting|spelet|vev|vinsch|hala/], ['roder', /roder|rodret|ratten|styr/], ['folj', /följ|med mig|bakom mig|skydda mig|håll dig (intill|nära)/], ['vanta', /vänta|stanna|göm|ligg (still|kvar)|avvakta|håll dig stilla/]];
function liten(s) { return String(s || '').toLowerCase().replace(/[“”"]/g, ''); }
function namnI(tok, ombord) { var ut = []; ombord.forEach(function (id) { if (NAMN[id].some(function (n) { return new RegExp('(^|[^a-zåäöéíñ])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(tok); })) ut.push(id); }); return ut; }
B.tolka = function (text, D) {
  var ombord = B.uppe(D).map(function (m) { return m.id; }), ut = { order: {}, veva: null, svara: false, oklart: [] }, t = liten(text);
  if (/vänta med (att veva|ankar|spelet)|veva inte|inte veva|rör inte (ankar|spelet)/.test(t)) ut.veva = false;
  else if (/börja veva|veva nu|vevar|veva!|lätta ankar|kör (ankar)?spelet|dra upp ankar|upp med ankar|hala (in|upp)|sätt igång spelet|nu går vi|nu kör vi/.test(t)) ut.veva = true;
  if (/svara|portugis|lura dem|prata med dem|ropa tillbaka/.test(t)) ut.svara = true;
  var senast = [];
  t.split(/[.;!?\n]+|\b(?:sen|sedan|därefter|medan|under tiden)\b/).forEach(function (men) {
    var vant = [];
    men.split(/,|\boch\b|\bsamt\b/).forEach(function (tok) {
      tok = tok.trim(); if (!tok) return;
      var vilka = namnI(tok, ombord), sak = null, alla = /\balla\b|allihop|alla man|hela gruppen/.test(tok), resten = /resten|övriga|de andra|ni andra|alla andra/.test(tok);
      for (var i = 0; i < SAK.length; i++) if (SAK[i][1].test(tok)) { sak = SAK[i][0]; break; }
      if (/^jag\b|\bjag (tar|går|kilar|vevar|styr)|\bsjälv\b/.test(tok) && vilka.indexOf('du') < 0 && ombord.indexOf('du') >= 0 && !/följ|med mig/.test(tok)) vilka.push('du');
      if (sak === 'folj') vilka = vilka.filter(function (id) { return id !== 'du'; });
      if (!vilka.length && !alla && !resten && senast.length && /\b(han|honom|de|dom|dem|båda|bägge)\b/.test(tok)) vilka = senast.slice();
      if (vilka.length) senast = vilka.slice();
      if (resten) vilka = vilka.concat(ombord.filter(function (id) { return id !== 'du' && !ut.order[id] && vilka.indexOf(id) < 0 && vant.indexOf(id) < 0; }));
      else if (alla && !vilka.length) vilka = ombord.filter(function (id) { return id !== 'du'; });
      if (!sak) { if (vilka.length) vant = vant.concat(vilka); else if (tok.length > 12 && ut.veva == null && !ut.svara) ut.oklart.push(tok); return; }
      vilka = vant.concat(vilka); vant = [];
      if (!vilka.length) { if (sak === 'ankare' && ut.veva != null) return; ut.oklart.push(tok); return; }
      var mal = null;
      if (sak === 'lucka') mal = /akter|bakre|tredje|sista/.test(tok) ? 2 : /mitt|mellersta|andra luckan/.test(tok) ? 1 : /\bför(en|ut|liga|sta|\b)|främre|första/.test(tok) ? 0 : null;
      if (sak === 'vakt') { var kv = B.vakterKvar(D).slice().sort(function (a, b) { return a.u - b.u; }); if (kv.length) mal = /akter|bakre|längst bak/.test(tok) ? kv[kv.length - 1].id : /\bför(en|ut|liga|\b)|främre|längst fram/.test(tok) ? kv[0].id : null; }
      vilka.forEach(function (id) { ut.order[id] = { typ: sak, mal: sak === 'lucka' && mal != null && vilka.length > 1 ? null : mal }; });
    });
    if (vant.length && men.trim()) ut.oklart.push(men.trim());      // någon nämndes, men det sades aldrig vad han skulle göra
  });
  return ut;
};
// En order som en AI har tolkat: { order: [{ vem, gor, mal }], veva, svara, svar: { id: replik } }. Allt kontrolleras.
B.orderFran = function (j, D) {
  var ombord = B.uppe(D).map(function (m) { return m.id; }), ut = { order: {}, veva: null, svara: false, oklart: [], svar: {} }; j = j || {};
  (Array.isArray(j.order) ? j.order : []).forEach(function (x) {
    if (!x) return; var id = liten(x.vem).replace(/[^a-z]/g, ''); if (id === 'jag' || id === 'sergeanten') id = 'du'; if (ombord.indexOf(id) < 0) return;
    var typ = liten(x.gor); if (B.SYSSLOR.indexOf(typ) < 0 || (typ === 'folj' && id === 'du')) return; var mal = null, ms = liten(x.mal);
    if (typ === 'lucka') mal = ms === 'for' || ms === 'fören' ? 0 : ms === 'mitt' || ms === 'mitten' ? 1 : ms === 'akter' || ms === 'aktern' ? 2 : null;
    if (typ === 'vakt') { var kv = B.vakterKvar(D).slice().sort(function (a, b) { return a.u - b.u; }); if (kv.length) mal = ms === 'akter' || ms === 'aktern' ? kv[kv.length - 1].id : ms === 'for' || ms === 'fören' ? kv[0].id : null; }
    ut.order[id] = { typ: typ, mal: mal };
  });
  if (j.veva === true) ut.veva = true; if (j.svara === true) ut.svara = true;
  if (j.svar && typeof j.svar === 'object') Object.keys(j.svar).forEach(function (k) { var id = liten(k).replace(/[^a-z]/g, ''); if (ombord.indexOf(id) >= 0 && id !== 'du') ut.svar[id] = String(j.svar[k]).slice(0, 120); });
  if (j.oklart) ut.oklart.push(String(j.oklart).slice(0, 160));
  return ut;
};
// Vad mannen svarar när han har fått sin order
B.KVITTO = {
  silvestre: { vakt: Txt('Han hör mig inte.'), lucka: Txt('Jag kilar.'), ankare: Txt('Till spelet.'), roder: Txt('Jag tar ratten.'), folj: Txt('Bakom dig.'), vanta: Txt('Jag ligger kvar.') },
  ramon: { vakt: Txt('Om det måste göras.'), lucka: Txt('Luckorna är mina.'), ankare: Txt('Jag hjälper till vid spakarna.'), roder: Txt('Jag håller ratten.'), folj: Txt('Jag är med.'), vanta: Txt('Jag väntar.') },
  kai: { vakt: Txt('Han ser mig aldrig.'), lucka: Txt('Jag springer.'), ankare: Txt('Jag är redan där.'), roder: Txt('Aktern, på två andetag.'), folj: Txt('Som en skugga.'), vanta: Txt('Stilla som en ö.') },
  toro: { vakt: Txt('Honom lyfter jag över relingen.'), lucka: Txt('Jag sätter mig på den.'), ankare: Txt('Ge mig spakarna.'), roder: Txt('Ratten. Den har jag aldrig hållit i.'), folj: Txt('Gå före, du.'), vanta: Txt('Jag kan vänta. Inte länge.') },
  practico: { vakt: Txt('Jag är lots, inte slaktare. Men ja.'), lucka: Txt('Jag håller den.'), ankare: Txt('Jag vet hur spärren sitter.'), roder: Txt('Rodret är mitt.'), folj: Txt('Efter dig.'), vanta: Txt('Jag avvaktar.'), svara: Txt('Tudo bem! Foi só o gato. (Allt väl. Det var bara katten.)') }
};
B.kvitto = function (id, typ) { return (B.KVITTO[id] || {})[typ] || ''; };
// Uppdraget till AI:n som tolkar en egen order
B.aiSystem = function (D) {
  var ombord = B.uppe(D).filter(function (m) { return m.id !== 'du'; }).map(function (m) { var F = B.FOLK[m.id]; return m.id + ' (' + F.namn + ', kallas ' + F.kort + ': ' + F.formaga + ' Sinnelag: ' + F.bakgrund + ')'; });
  return 'Du tolkar en sergeants order till sina män på däcket till ett brasilianskt pansarskepp, natten till den 2 mars 1868. Männen är paraguayanska soldater som just har klättrat ombord från kanoter.\n' +
    'Ombord finns: ' + ombord.join('; ') + '. Sergeanten själv heter "du" i svaret.\n' +
    'En man kan göra en av dessa saker (gor): "vakt" (ta en däcksvakt med kniv), "lucka" (kila en lucka och hålla den; mal "for", "mitt" eller "akter", eller null för den som behöver det mest), "ankare" (gå till ankarspelet), "roder" (gå till ratten i aktern), "folj" (hålla sig intill sergeanten), "vanta" (ligga still). För "vakt" kan mal vara "for" eller "akter", annars null.\n' +
    '"veva": true betyder att ankarspelet ska börja gå nu. Sätt det bara om ordern säger att ankaret ska upp nu. "svara": true betyder att Práctico ska ropa något lugnande på portugisiska.\n' +
    'Läget: ' + B.vakterKvar(D).length + (B.vakterKvar(D).length === 1 ? ' vakt' : ' vakter') + ' på däck, ' + B.kilade(D) + ' av 3 luckor kilade, ankaret ' + (D.loss ? 'har gått' : D.veva ? 'vevas' : 'ligger kvar') + ', besättningen ' + (D.vakna ? 'är vaken' : 'sover') + '.\n' +
    'Tolka bara det som står i ordern. Hitta inte på order åt den som inte nämns, utom när ordern säger "resten" eller "alla". Är något obegripligt, skriv det kort i "oklart".\n' +
    'Varje man som får en order svarar med en kort replik på svenska (högst tio ord), viskande och i sin egen ton. Ingen säger något lustigt om döden.\n' +
    'Svara med enbart JSON: {"order":[{"vem":"ramon","gor":"lucka","mal":null}],"veva":false,"svara":false,"svar":{"ramon":"…"},"oklart":""}';
};
// Replikerna i scenen efter en seger. Den som säger dem har en flaska i handen.
FT.BordRepliker = [Txt('Kom igen. Fira lite med oss.'), Txt('Vi har ju tagit ett helt jävla pansarskepp.'), Txt('Fatta när vi åker in med det i Asunción och visar López. Fan vilka medaljer vi kommer att få.'), Txt('Kom igen nu. Ta lite rom, vet jag.')];
if (typeof module !== 'undefined' && module.exports) module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
