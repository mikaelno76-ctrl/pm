/* Fälttåget – uppdraget Urquiza i Entre Ríos (ft_urquiza.js). Två led i en kedja.

   1. Smyg mellan lägereldarna i Urquizas ryttarläger och tjuvlyssna vid tre av dem. Man hör bäst
      i kanten av eldskenet: för nära blir man sedd, för långt bort hörs ingenting. Posterna går sina
      ronder med lykta. Blir Rojas upptäckt flyr han till häst, utan strid, och uppdraget är över.
   2. Vid den sista elden sitter en gammal förman. Rojas sköter snacket, med det han har hört som
      argument. Han är ful nog att sprida rykten, dra nödlögner och spela på alla strängar,
      men den som ljuger två gånger blir genomskådad. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U;

var ELDAR = [
  { id: 'sold', x: 0.2, y: 0.72, namn: Txt('gauchos från Gualeguay'), hort: Txt('"Fyra månader utan sold. Och hästen jag red hit på är min egen, för statens tog de i våras."'),
    arg: Txt('Ni har inte fått sold på fyra månader, och ni rider era egna hästar.'), svar: Txt('– Fyra månader, säger förmannen. Det är fem för dem som kom först. Han spottar i elden.') },
  { id: 'porteno', x: 0.5, y: 0.46, namn: Txt('en far och hans söner'), hort: Txt('"Min far slogs mot Buenos Aires vid Cepeda. Och nu ska mina pojkar dö för Buenos Aires? För Mitre?"'),
    arg: Txt('Era fäder slogs mot Buenos Aires vid Cepeda. Nu ska ni dö för Mitre.'), svar: Txt('– Jag var med vid Cepeda, säger han långsamt. Jag hade en bror där. Han har slutat röra i elden.') },
  { id: 'brasil', x: 0.8, y: 0.74, namn: Txt('några gamla lansiärer'), hort: Txt('"Vi jagade kejsarens soldater vid Ituzaingó. Nu ska vi gå bakom dem och bära deras packning."'),
    arg: Txt('Ni slog kejsarens armé vid Ituzaingó. Nu ska ni marschera bakom den.'), svar: Txt('– Ituzaingó. Han säger ordet som man säger namnet på en gammal häst. Det hade jag inte trott att en främling kunde.') },
  { id: 'hastar', x: 0.74, y: 0.2, namn: Txt('officerarna'), vakt: true, hort: Txt('"Trettiotusen hästar har generalen sålt till brasilianarna. Kriget kunde vara i tio år för hans del."'),
    arg: Txt('Generalen har sålt trettiotusen hästar till brasilianarna. Han blir rik på det här kriget, och ni blir det inte.'), svar: Txt('– Det där säger man inte högt, säger förmannen. Sedan, lägre: men det är sant. Jag drev själv fyratusen av dem till floden.') }
];
var FORMAN = { x: 0.26, y: 0.2 };
var POSTER = [{ v: [[0.34, 0.1], [0.34, 0.5]], f: 0 }, { v: [[0.64, 0.5], [0.94, 0.44], [0.64, 0.3]], f: 0.4 }];

function yta(M) { var y0 = 58, h = (M.portratt ? M.H - 92 : M.H - 8) - y0; return { x: 8, y: y0, b: M.B - 16, h: h, s: Math.min(M.B - 16, h) }; }
function px(a, p) { return [a.x + p[0] * a.b, a.y + p[1] * a.h]; }
function post(P, t) {            // var en post står vid tiden t: fram och tillbaka längs sina punkter
  var v = P.v, n = v.length - 1, L = [], tot = 0, i; for (i = 0; i < n; i++) { var d = Math.hypot(v[i + 1][0] - v[i][0], v[i + 1][1] - v[i][1]); L.push(d); tot += d; }
  var u = ((t * 0.055 + P.f * tot) % (2 * tot)); if (u > tot) u = 2 * tot - u;
  for (i = 0; i < n; i++) { if (u <= L[i]) return [U.lerp(v[i][0], v[i + 1][0], u / L[i]), U.lerp(v[i][1], v[i + 1][1], u / L[i])]; u -= L[i]; }
  return v[n];
}

// ═════════ Samtalet ═════════
function rundor(S) {
  var horda = ELDAR.filter(function (e) { return S.hort[e.id]; });
  function argval() { return horda.filter(function (e) { return !S.sagt[e.id]; }).map(function (e) { return { t: e.arg, liten: Txt('Det hörde du vid elden hos {0}.', e.namn), p: 2, svar: e.svar, gor: function () { S.sagt[e.id] = 1; } }; }); }
  function rykte() { return { t: Txt('Sprid ett rykte: generalen har redan gjort upp med López i hemlighet'), liten: Txt('Det är inte sant. Men det låter sant.'), lögn: true, p: 2, svar: Txt('– Har han? Förmannen ser länge på dig. Det skulle förklara ett och annat.'), sedd: Txt('– Först var du hästhandlare. Nu vet du vad generaler gör i hemlighet. Förmannen ler utan värme. Vilken av er ska jag tro på?') }; }
  return [
    { fraga: Txt('Förmannen ser upp utan att resa sig. Han är gammal, bred över händerna och har en kniv i bältet som är äldre än du. – Du är inte härifrån, säger han. Vad vill du vid min eld?'),
      val: [{ t: Txt('Säg som det är: jag kommer från andra sidan floden, och jag vill inte behöva skjuta på er'), p: 2, svar: Txt('– Det var åtminstone rakt, säger han, och flyttar sig en aning så att det finns plats på stocken.') },
        { t: Txt('En nödlögn: jag är hästhandlare från Corrientes och söker natthärbärge'), liten: Txt('Tryggare för stunden.'), lögn: true, p: 0, svar: Txt('– Hästhandlare. Han ser på dina stövlar, som är soldatstövlar, och säger ingenting mer om saken.') },
        { t: Txt('Smickra honom: det sägs att ingen man i Entre Ríos läser en häst som ni'), p: 1, svar: Txt('– Det sägs mycket, säger han. Men han ser inte missnöjd ut.') }] },
    { fraga: Txt('– Generalen har gett order om marsch, säger han. Vi har alltid ridit när generalen har sagt rid. Varför skulle det vara annorlunda nu?'), val: function () { return argval().concat([rykte()]); } },
    { fraga: Txt('– Det är en sak, säger förmannen. En sak räcker inte för att sexhundra man ska sadla om.'), val: function () { return argval().concat(S.ljugit < 2 ? [rykte()].filter(function () { return !S.rykte; }) : []).concat([{ t: Txt('Spela på hans stolthet: männen följer inte generalen. De följer er'), p: 1, svar: Txt('– Det är möjligt, säger han. Det är möjligt att det är så.') }]); } },
    { fraga: Txt('Han är tyst en lång stund. Runt de andra eldarna har samtalen dött ut. – Och om vi rider hem, säger han. Vad händer med oss då?'),
      val: [{ t: Txt('Ingen kan hänga tiotusen man. Rid i grupper om tio och tjugo, åt olika håll, före gryningen'), liten: Txt('Det är sant, och det är praktiskt.'), p: 2, svar: Txt('– Tio och tjugo, upprepar han. Han räknar redan.') },
        { t: Txt('Tänk på pojkarna vid elden där borta. Vill ni bära hem dem över sadeln?'), liten: Txt('En sträng som går att spela på.'), p: 1, svar: Txt('– Det där var fult sagt, säger han. Men han ser bort mot elden där pojkarna sitter.') },
        { t: Txt('Lova något: López ger var och en som rider hem ett stycke land'), liten: Txt('Det kan du inte lova.'), lögn: true, p: -1, svar: Txt('– Land. Av en man som inte har råd med skor till sina soldater. Han skakar på huvudet.') }] }
  ];
}
function samtal(M) {
  var S = M.s, R = rundor(S), r = R[S.runda];
  if (!r) { avsluta(M); return; }
  var val = typeof r.val === 'function' ? r.val() : r.val; S.val = val;
  M.dom(Txt('<div class="sg-ruta"><div class="sg-rad">Vid förmannens eld · {0} av {1}</div><div class="sg-text">{2}<p>{3}</p></div><div class="sg-val">{4}</div></div>', S.runda + 1, R.length, S.sist ? '<p class="sg-gammal">' + U.esc(S.sist) + '</p>' : '', U.esc(r.fraga), val.map(function (v, i) { return '<button class="mo-b" data-u="val" data-i="' + i + '">' + U.esc(v.t) + (v.liten ? '<small>' + U.esc(v.liten) + '</small>' : '') + '</button>'; }).join('')));
}
function avsluta(M) {
  var S = M.s, p = S.poang, grad = p >= 7 ? 'lysande' : p >= 5 ? 'seger' : p >= 3 ? 'taktisk' : 'nederlag', rader, saker = [];
  if (grad === 'lysande' || grad === 'seger') { rader = [Txt('Förmannen reser sig, och det tar tid. – Sadla, säger han, inte högt. Ordet går från eld till eld utan att någon ropar.'), Txt('Tre nätter senare är lägret halvtomt. Ryttarna har ridit hem i grupper om tio och tjugo, och ingen officer vågar stoppa dem. När du går lägger förmannen sin kikare i din hand. – Jag ska inte se efter fler fiender, säger han.')]; saker.push('kikare'); }
  else if (grad === 'taktisk') rader = [Txt('– Jag ska tänka på saken, säger förmannen. Det är mer än han har sagt till någon på fyra månader.'), Txt('Några hundra rider hem under veckan som följer, men lägret står kvar. Rojas rider hela natten för att hinna undan patrullen som förmannen inte hindrade.')];
  else rader = [Txt('Förmannen lyssnar till slut, och ser sedan in i elden. – Rid härifrån medan jag fortfarande inte har sett dig, säger han.'), S.ljugit >= 2 ? Txt('Han litar inte på en man som ljuger två gånger vid samma eld.') : Txt('Det du hade att komma med räckte inte.')];
  if (S.hort.hastar) saker.push('tobak');
  M.klar({ grad: grad, rubrik: Txt('Vid förmannens eld'), rader: rader, data: { skadad: 'rojas', saker: saker, xp: S.hort.hastar ? 1 : 0 } });
}

// ═════════ Bilden ═════════
// Härifrån målas allt. Eldarnas platser, avstånden, posternas ronder och samtalet står ovanför och läses bara av.
// Det som visar reglerna är kvar med samma mått: eldskenet, den streckade ringen närmast elden, posternas ring och mätaren.
var TAU = Math.PI * 2, MORK = '#080a07';
function fyll(c, f) { c.fillStyle = f; c.fill(); }
function drag(c, f, b) { c.strokeStyle = f; c.lineWidth = b; c.stroke(); }
function forrad(M, namn, giltig) { var F = M._uf || (M._uf = {}); if (!F[namn] || F[namn].k !== giltig) F[namn] = { k: giltig, b: {} }; return F[namn].b; }
function matt(M) { return M.B + 'x' + M.H + '@' + M.dpr; }
function duk(M, namn, mala) { var b = forrad(M, 'duk', matt(M)); if (!b[namn]) { var cv = U.duk(M.B * M.dpr, M.H * M.dpr), x = cv.getContext('2d'); x.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round'; mala(x); b[namn] = cv; } return b[namn]; }
function figur(M, namn, s, x0, y0, b, h, mala) {
  var f = forrad(M, 'fig', matt(M)); if (f[namn]) return f[namn];
  var k = s * M.dpr, cv = U.duk(b * k, h * k), x = cv.getContext('2d'); x.scale(k, k); x.translate(-x0, -y0); x.lineJoin = 'round'; x.lineCap = 'round'; mala(x);
  return (f[namn] = { cv: cv, x0: x0, y0: y0, b: b, h: h });
}
function stall(c, f, x, y, s) { c.drawImage(f.cv, x + f.x0 * s, y + f.y0 * s, f.b * s, f.h * s); }
var stampel = {};
function tuss(farg) {
  if (stampel[farg]) return stampel[farg];
  var d = U.duk(96, 96), x = d.getContext('2d'), g = x.createRadialGradient(48, 48, 2, 48, 48, 48);
  g.addColorStop(0, 'rgba(' + farg + ',0.9)'); g.addColorStop(0.4, 'rgba(' + farg + ',0.45)'); g.addColorStop(0.75, 'rgba(' + farg + ',0.12)'); g.addColorStop(1, 'rgba(' + farg + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (stampel[farg] = d);
}
function moln(c, x, y, rx, ry, a, farg) { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(tuss(farg), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
function tj(u, k) { return Math.max(0.6, u * k); }

// ── ryttarlägret om natten, sett uppifrån ──
// färg som blir varmare ju närmare elden man är
function eldsken(c, ex, ey, rad, ljus, mork) { var g = c.createRadialGradient(ex, ey, rad * 0.15, ex, ey, rad); g.addColorStop(0, ljus); g.addColorStop(1, mork); return g; }
// en man som sitter vid elden: axlar och poncho, hatt, och benen in mot värmen
function sittande(c, x, y, u, ex, ey, slag, nr) {
  var dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, a = Math.atan2(ny, nx), k = slag === 'pojke' ? 0.72 : 1, f = u * k;
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(x - nx * f * 0.5, y - ny * f * 0.5, f * 0.8, f * 0.5, a, 0, TAU); c.fill();
  c.strokeStyle = MORK; c.lineWidth = tj(f, 0.34); c.beginPath(); c.moveTo(x + nx * f * 0.2 - ny * f * 0.2, y + ny * f * 0.2 + nx * f * 0.2); c.lineTo(x + nx * f * 0.85 - ny * f * 0.14, y + ny * f * 0.85 + nx * f * 0.14); c.moveTo(x + nx * f * 0.2 + ny * f * 0.2, y + ny * f * 0.2 - nx * f * 0.2); c.lineTo(x + nx * f * 0.8 + ny * f * 0.2, y + ny * f * 0.8 - nx * f * 0.2); c.stroke();
  c.strokeStyle = eldsken(c, ex, ey, d * 1.4, slag === 'officer' ? '#d6d0c0' : '#8a7458', '#2a241c'); c.lineWidth = tj(f, 0.2); c.stroke();
  var po = slag === 'officer' ? ['#5878b8', '#16203a'] : [['#b8563a', '#3a1a12'], ['#b8904a', '#3a2c14'], ['#8a6a4a', '#2a2016'], ['#a04a3a', '#30140e']][nr % 4];
  c.beginPath(); c.ellipse(x, y, f * 0.56, f * 0.42, a + Math.PI / 2, 0, TAU); fyll(c, eldsken(c, ex, ey, d * 1.5, po[0], po[1])); drag(c, MORK, tj(f, 0.08));
  if (slag !== 'officer') { c.strokeStyle = 'rgba(240,214,150,0.35)'; c.lineWidth = tj(f, 0.07); c.beginPath(); c.ellipse(x, y, f * 0.36, f * 0.26, a + Math.PI / 2, 0, TAU); c.stroke(); }
  var hx = x + nx * f * 0.1, hy = y + ny * f * 0.1;
  if (slag === 'officer') { c.beginPath(); c.arc(hx, hy, f * 0.26, 0, TAU); fyll(c, eldsken(c, ex, ey, d * 1.5, '#3a4466', '#0e1220')); drag(c, MORK, tj(f, 0.07)); c.fillStyle = '#c9a44e'; c.beginPath(); c.arc(hx, hy, f * 0.08, 0, TAU); c.fill(); c.beginPath(); c.ellipse(hx + nx * f * 0.24, hy + ny * f * 0.24, f * 0.16, f * 0.1, a + Math.PI / 2, 0, TAU); fyll(c, '#0c0e16'); }
  else if (slag === 'gammal' || nr % 3) { c.beginPath(); c.arc(hx, hy, f * 0.4, 0, TAU); fyll(c, eldsken(c, ex, ey, d * 1.5, slag === 'gammal' ? '#4a3a26' : '#5a4630', '#14100a')); drag(c, MORK, tj(f, 0.07)); c.beginPath(); c.arc(hx, hy, f * 0.19, 0, TAU); fyll(c, eldsken(c, ex, ey, d * 1.5, '#3a2c1c', '#0c0906')); drag(c, MORK, tj(f, 0.05)); }
  else { c.beginPath(); c.arc(hx, hy, f * 0.24, 0, TAU); fyll(c, '#1c140e'); drag(c, MORK, tj(f, 0.07)); c.strokeStyle = eldsken(c, ex, ey, d * 1.5, '#c0403a', '#3a1410'); c.lineWidth = tj(f, 0.09); c.beginPath(); c.arc(hx, hy, f * 0.2, a - 1.2, a + 1.2); c.stroke(); }
}
function hastUpp(c, x, y, u, a, farg) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(u * 0.1, u * 0.14, u * 0.9, u * 0.36, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 0, u * 0.74, u * 0.3, 0, 0, TAU); fyll(c, farg); drag(c, MORK, tj(u, 0.06));
  c.beginPath(); c.moveTo(u * 0.56, -u * 0.16); c.lineTo(u * 1.08, -u * 0.1); c.quadraticCurveTo(u * 1.3, 0, u * 1.08, u * 0.1); c.lineTo(u * 0.56, u * 0.16); c.closePath(); fyll(c, farg); drag(c, MORK, tj(u, 0.06));
  c.strokeStyle = '#0c0906'; c.lineWidth = tj(u, 0.1); c.beginPath(); c.moveTo(u * 0.5, 0); c.lineTo(u * 0.96, 0); c.moveTo(-u * 0.72, 0); c.quadraticCurveTo(-u * 1, u * 0.1, -u * 1.06, u * 0.3); c.stroke();
  c.restore();
}
function taltUpp(c, x, y, u, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(-u * 0.9, -u * 0.5, u * 2, u * 1.3);
  c.fillStyle = '#3c4034'; c.fillRect(-u, -u * 0.7, u * 2, u * 0.7); c.fillStyle = '#565a48'; c.fillRect(-u, 0, u * 2, u * 0.7); c.strokeStyle = MORK; c.lineWidth = tj(u, 0.06); c.strokeRect(-u, -u * 0.7, u * 2, u * 1.4); c.beginPath(); c.moveTo(-u, 0); c.lineTo(u, 0); c.stroke();
  c.strokeStyle = 'rgba(120,124,100,0.4)'; c.lineWidth = tj(u, 0.03); c.beginPath(); c.moveTo(-u, -u * 0.7); c.lineTo(-u * 1.3, -u); c.moveTo(u, -u * 0.7); c.lineTo(u * 1.3, -u); c.moveTo(-u, u * 0.7); c.lineTo(-u * 1.3, u); c.moveTo(u, u * 0.7); c.lineTo(u * 1.3, u); c.stroke();
  c.restore();
}
function malaLager(c, M, a) {
  var u = a.s * 0.03, i, r = U.rng(9), rr = U.rng(27), x, y;
  c.fillStyle = '#060806'; c.fillRect(0, 0, M.B, M.H);
  var g = c.createLinearGradient(a.x, a.y, a.x + a.b, a.y + a.h); g.addColorStop(0, '#101710'); g.addColorStop(1, '#0c120b'); c.fillStyle = g; c.fillRect(a.x, a.y, a.b, a.h);
  c.save(); c.beginPath(); c.rect(a.x, a.y, a.b, a.h); c.clip();
  for (i = 0; i < 80; i++) moln(c, a.x + rr() * a.b, a.y + rr() * a.h, a.s * (0.05 + rr() * 0.16), a.s * (0.03 + rr() * 0.08), 0.25, rr() < 0.5 ? '30,44,26' : '6,10,6');
  for (i = 0; i < 700; i++) { x = a.x + rr() * a.b; y = a.y + rr() * a.h; var h = u * (0.2 + rr() * 0.3); c.strokeStyle = rr() < 0.5 ? 'rgba(60,84,46,0.45)' : 'rgba(4,8,4,0.5)'; c.lineWidth = tj(u, 0.05); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rr() - 0.4) * h, y - h); c.stroke(); }
  // bäcken i hörnet där Rojas band sin häst
  c.beginPath(); c.moveTo(a.x - 4, a.y + a.h * 0.8); c.bezierCurveTo(a.x + a.b * 0.05, a.y + a.h * 0.86, a.x + a.b * 0.03, a.y + a.h * 0.95, a.x + a.b * 0.13, a.y + a.h + 4); c.lineTo(a.x + a.b * 0.05, a.y + a.h + 4); c.bezierCurveTo(a.x + a.b * 0.0, a.y + a.h * 0.96, a.x + a.b * 0.01, a.y + a.h * 0.9, a.x - 4, a.y + a.h * 0.88); c.closePath(); fyll(c, '#16242c'); drag(c, 'rgba(60,84,46,0.6)', tj(u, 0.08));
  c.strokeStyle = 'rgba(150,176,190,0.3)'; c.lineWidth = tj(u, 0.06); for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(a.x + a.b * (0.01 + i * 0.012), a.y + a.h * (0.86 + i * 0.022)); c.lineTo(a.x + a.b * (0.03 + i * 0.012), a.y + a.h * (0.865 + i * 0.022)); c.stroke(); }
  hastUpp(c, a.x + a.b * 0.085, a.y + a.h * 0.9, u * 0.9, -0.5, '#3a2616');
  // tält i mörkret, på samma ställen som förut
  for (i = 0; i < 16; i++) { var tx = a.x + r() * a.b, ty = a.y + r() * a.h; taltUpp(c, tx, ty, Math.max(7, u * 0.62), (i % 4) * 0.4 - 0.5); }
  // hästar i rader vid sina linor, sadlar och lansar: det är ett ryttarläger
  [[0.06, 0.34, 5], [0.44, 0.84, 6], [0.9, 0.14, 4], [0.56, 0.08, 5], [0.9, 0.9, 4], [0.36, 0.62, 3]].forEach(function (L, n) {
    var lx = a.x + L[0] * a.b, ly = a.y + L[1] * a.h, vinkel = n % 2 ? 0.2 : -0.15, sp = u * 1.25;
    c.strokeStyle = 'rgba(120,108,80,0.4)'; c.lineWidth = tj(u, 0.05); c.beginPath(); c.moveTo(lx - Math.cos(vinkel) * sp, ly - Math.sin(vinkel) * sp); c.lineTo(lx + Math.cos(vinkel) * sp * L[2], ly + Math.sin(vinkel) * sp * L[2]); c.stroke();
    for (var q = 0; q < L[2]; q++) hastUpp(c, lx + Math.cos(vinkel) * sp * q + Math.sin(vinkel) * u * 0.9, ly + Math.sin(vinkel) * sp * q + u * 1.0, u * 0.74, -Math.PI / 2 + vinkel + (rr() - 0.5) * 0.3, ['#2c1e12', '#3a2818', '#4a4840', '#241810', '#4a3420'][(q + n) % 5]);
  });
  for (i = 0; i < 9; i++) { x = a.x + (0.08 + rr() * 0.84) * a.b; y = a.y + (0.06 + rr() * 0.86) * a.h; c.strokeStyle = 'rgba(90,76,50,0.6)'; c.lineWidth = tj(u, 0.07); c.beginPath(); c.moveTo(x - u * 0.5, y + u * 0.5); c.lineTo(x + u * 0.1, y - u * 0.7); c.moveTo(x + u * 0.5, y + u * 0.5); c.lineTo(x - u * 0.1, y - u * 0.7); c.moveTo(x, y + u * 0.7); c.lineTo(x, y - u * 0.7); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(70,92,56,0.35)'; c.lineWidth = 1; c.strokeRect(a.x + 0.5, a.y + 0.5, a.b - 1, a.h - 1);
}
// männen runt en eld, och veden: det som inte rör sig
function malaEldfolk(c, M, a) {
  var u = a.s * 0.03;
  ELDAR.concat([{ x: FORMAN.x, y: FORMAN.y, forman: true }]).forEach(function (e) {
    var p = px(a, [e.x, e.y]), inre = a.s * (e.vakt ? 0.115 : 0.085), k, n = e.forman ? 1 : 4;
    for (k = 0; k < n; k++) { var an = k * 1.57 + e.x * 9, q = [p[0] + Math.cos(an) * inre * 0.55, p[1] + Math.sin(an) * inre * 0.55], slag = e.forman ? 'gammal' : e.vakt ? 'officer' : e.id === 'porteno' && k > 0 ? 'pojke' : e.id === 'brasil' ? 'gammal' : 'gaucho';
      if (e.id === 'brasil') { c.strokeStyle = MORK; c.lineWidth = tj(u, 0.16); c.beginPath(); c.moveTo(q[0] + Math.cos(an + 0.9) * u * 0.9, q[1] + Math.sin(an + 0.9) * u * 0.9); c.lineTo(q[0] + Math.cos(an + 0.5) * u * 2.6, q[1] + Math.sin(an + 0.5) * u * 2.6); c.stroke(); c.strokeStyle = '#8a7450'; c.lineWidth = tj(u, 0.08); c.stroke(); }
      sittande(c, q[0], q[1], u * 1.05, p[0], p[1], slag, k + Math.round(e.x * 10)); }
    // veden, och kitteln till maten
    c.strokeStyle = '#1a120a'; c.lineWidth = tj(u, 0.22); c.beginPath(); c.moveTo(p[0] - u * 0.6, p[1] + u * 0.3); c.lineTo(p[0] + u * 0.6, p[1] - u * 0.2); c.moveTo(p[0] + u * 0.6, p[1] + u * 0.3); c.lineTo(p[0] - u * 0.6, p[1] - u * 0.2); c.moveTo(p[0], p[1] + u * 0.6); c.lineTo(p[0], p[1] - u * 0.5); c.stroke();
    if (!e.forman && !e.vakt) { c.beginPath(); c.arc(p[0] + u * 1.0, p[1] + u * 0.7, u * 0.26, 0, TAU); fyll(c, '#15130f'); drag(c, '#4a4a44', tj(u, 0.05)); }
  });
}
// en post med lykta, och Rojas som smyger: små figurer sedda uppifrån
function gaende(c, x, y, u, a, steg, rock, hatt, lykta) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(-u * 0.1, u * 0.14, u * 0.6, u * 0.5, 0, 0, TAU); c.fill();
  var b = Math.sin(steg * TAU) * u * 0.34; c.strokeStyle = MORK; c.lineWidth = tj(u, 0.3); c.beginPath(); c.moveTo(0, -u * 0.18); c.lineTo(b, -u * 0.2); c.moveTo(0, u * 0.18); c.lineTo(-b, u * 0.2); c.stroke();
  c.beginPath(); c.ellipse(0, 0, u * 0.3, u * 0.48, 0, 0, TAU); fyll(c, rock); drag(c, MORK, tj(u, 0.08));
  c.beginPath(); c.arc(u * 0.04, 0, u * (hatt === 'hatt' ? 0.36 : 0.24), 0, TAU); fyll(c, hatt === 'hatt' ? '#2a1e12' : '#161a2c'); drag(c, MORK, tj(u, 0.07));
  if (hatt === 'hatt') { c.beginPath(); c.arc(u * 0.04, 0, u * 0.17, 0, TAU); fyll(c, '#1a120a'); } else { c.beginPath(); c.ellipse(u * 0.26, 0, u * 0.12, u * 0.18, 0, 0, TAU); fyll(c, '#0a0c14'); }
  if (lykta) { c.strokeStyle = MORK; c.lineWidth = tj(u, 0.16); c.beginPath(); c.moveTo(u * 0.1, u * 0.4); c.lineTo(u * 0.5, u * 0.56); c.stroke(); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(u * 0.56, u * 0.58, u * 0.16, 0, TAU); c.fill(); }
  c.restore();
}

// ── närbilden vid förmannens eld ── måtten är närbildens egna, med marken vid elden på y = 0
function eldljus(x, fran, till, y0, y1) {
  x.globalCompositeOperation = 'source-atop'; var g = x.createLinearGradient(fran, 0, till, 0); g.addColorStop(0, 'rgba(255,150,60,0.42)'); g.addColorStop(0.35, 'rgba(160,80,30,0.1)'); g.addColorStop(0.7, 'rgba(8,8,10,0.6)'); g.addColorStop(1, 'rgba(4,4,6,0.86)'); x.fillStyle = g; x.fillRect(-200, y0, 400, y1 - y0);
  var n = x.createLinearGradient(0, y0, 0, y1); n.addColorStop(0, 'rgba(4,4,8,0.35)'); n.addColorStop(0.4, 'rgba(0,0,0,0)'); x.fillStyle = n; x.fillRect(-200, y0, 400, y1 - y0); x.globalCompositeOperation = 'source-over';
}
function malaForman(x) {
  var K = '#0c0906';
  // stocken han sitter på
  x.beginPath(); x.moveTo(-40, 2); x.lineTo(40, 2); x.quadraticCurveTo(44, 8, 40, 14); x.lineTo(-40, 14); x.quadraticCurveTo(-44, 8, -40, 2); x.closePath(); fyll(x, '#4a3622'); drag(x, K, 1.3);
  x.strokeStyle = 'rgba(16,10,6,0.6)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(-34, 6); x.lineTo(10, 6.6); x.moveTo(-20, 10); x.lineTo(30, 10.4); x.stroke(); x.beginPath(); x.ellipse(-40, 8, 3.4, 6, 0, 0, TAU); fyll(x, '#6a5236'); drag(x, K, 1); x.beginPath(); x.ellipse(-40, 8, 1.6, 3, 0, 0, TAU); drag(x, 'rgba(30,20,12,0.7)', 0.7);
  // benen mot elden, stövlar med sporrar
  x.beginPath(); x.moveTo(-2, -12); x.lineTo(-26, -16); x.quadraticCurveTo(-32, -14, -31, -8); x.lineTo(-29, 8); x.lineTo(-20, 8); x.lineTo(-21, -3); x.lineTo(0, -1); x.closePath(); fyll(x, '#3a3228'); drag(x, K, 1.2);
  x.beginPath(); x.moveTo(-19.4, 6); x.lineTo(-29.6, 6); x.lineTo(-30.4, 12); x.lineTo(-40, 13.6); x.lineTo(-40, 15.4); x.lineTo(-19.6, 15.4); x.closePath(); fyll(x, '#17120d'); drag(x, K, 1.1); x.strokeStyle = '#9a948a'; x.lineWidth = 1; x.beginPath(); x.arc(-20.6, 11, 2.2, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(4, -14); x.lineTo(-16, -19); x.quadraticCurveTo(-22, -17, -21, -11); x.lineTo(-18, 7); x.lineTo(-9, 7); x.lineTo(-10.6, -6); x.lineTo(6, -3); x.closePath(); fyll(x, '#463c30'); drag(x, K, 1.2);
  x.beginPath(); x.moveTo(-8.4, 5); x.lineTo(-18.6, 5); x.lineTo(-19.4, 11.4); x.lineTo(-29, 13); x.lineTo(-29, 15.4); x.lineTo(-8.6, 15.4); x.closePath(); fyll(x, '#1d1711'); drag(x, K, 1.1);
  // kniven i bältet bak, äldre än gästen
  x.strokeStyle = K; x.lineWidth = 3.6; x.beginPath(); x.moveTo(22, -10); x.lineTo(34, -22); x.stroke(); x.strokeStyle = '#c9ced4'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(24.6, -12.6); x.lineTo(34, -22); x.stroke(); x.strokeStyle = '#8a6a3a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(20.6, -8.6); x.lineTo(24.6, -12.6); x.stroke();
  // ponchon
  x.beginPath(); x.moveTo(-3, -64); x.quadraticCurveTo(-16, -62, -20, -52); x.quadraticCurveTo(-27, -34, -29, -19); x.quadraticCurveTo(-12, -12, 4, -9); x.quadraticCurveTo(18, -6, 30, -8); x.quadraticCurveTo(30, -36, 22, -55); x.quadraticCurveTo(16, -64, 4, -65); x.closePath(); fyll(x, '#5a3824'); drag(x, K, 1.3);
  x.save(); x.clip(); x.strokeStyle = '#c9a050'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-32, -27); x.quadraticCurveTo(-12, -19, 4, -16); x.quadraticCurveTo(18, -13, 32, -15); x.stroke(); x.strokeStyle = '#2a1a12'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-32, -23); x.quadraticCurveTo(-12, -15, 4, -12.4); x.quadraticCurveTo(18, -9.6, 32, -11.4); x.stroke();
  x.strokeStyle = 'rgba(14,8,6,0.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-10, -61); x.quadraticCurveTo(-18, -40, -20, -20); x.moveTo(2, -63); x.quadraticCurveTo(0, -38, -2, -12); x.moveTo(14, -60); x.quadraticCurveTo(18, -36, 18, -9); x.stroke(); x.restore();
  // händerna mot värmen
  x.beginPath(); x.moveTo(-20, -38); x.lineTo(-36, -30); x.lineTo(-34, -25); x.lineTo(-19, -31); x.closePath(); fyll(x, '#4a2e1e'); drag(x, K, 1); x.beginPath(); x.ellipse(-38, -27, 4, 3.2, -0.4, 0, TAU); fyll(x, '#b08060'); drag(x, K, 0.9);
  // halsduk, huvud med vitt skägg, och hatten
  x.beginPath(); x.moveTo(-8, -64); x.quadraticCurveTo(0, -58, 8, -64); x.lineTo(6, -69); x.lineTo(-6, -69); x.closePath(); fyll(x, '#7a2e26'); drag(x, K, 0.9);
  x.beginPath(); x.moveTo(-11, -78); x.quadraticCurveTo(-13.6, -72, -11.6, -68.6); x.quadraticCurveTo(-8, -63, 0, -62.6); x.quadraticCurveTo(9, -63.6, 10.6, -72); x.quadraticCurveTo(11.6, -80, 6, -84); x.lineTo(-7, -84); x.closePath(); fyll(x, '#b08060'); drag(x, K, 1.1);
  x.beginPath(); x.moveTo(-11.8, -73); x.quadraticCurveTo(-12.6, -64, -6, -60.6); x.quadraticCurveTo(2, -58, 8, -62); x.quadraticCurveTo(11.6, -66, 10.4, -73); x.quadraticCurveTo(4, -68.6, -2, -69.6); x.quadraticCurveTo(-8, -70, -11.8, -73); x.closePath(); fyll(x, '#d8d4cc'); drag(x, K, 0.9);
  x.fillStyle = '#d8d4cc'; x.beginPath(); x.moveTo(-10.6, -75.4); x.quadraticCurveTo(-6, -77.6, -3, -75.4); x.quadraticCurveTo(-6, -73.6, -10.6, -73.4); x.closePath(); x.fill();
  x.fillStyle = '#1a120c'; x.beginPath(); x.arc(-6.6, -77.4, 1, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,34,20,0.8)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-11.6, -77); x.lineTo(-13.4, -73.6); x.lineTo(-11.2, -73); x.stroke();
  x.beginPath(); x.ellipse(-1, -84.4, 26, 5, 0.04, 0, TAU); fyll(x, '#1a1410'); drag(x, K, 1.1);
  x.beginPath(); x.moveTo(-12, -86); x.quadraticCurveTo(-13, -97, -5, -99); x.quadraticCurveTo(0, -96.6, 5, -99.4); x.quadraticCurveTo(12.6, -97.6, 12.4, -87); x.quadraticCurveTo(0, -83.6, -12, -86); x.closePath(); fyll(x, '#221a12'); drag(x, K, 1.1);
  x.strokeStyle = '#8a6a3a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-11.8, -88); x.quadraticCurveTo(0, -85.4, 12.4, -88.6); x.stroke();
  eldljus(x, -46, 40, -104, 18);
}
function malaRojasHuk(x) {
  var K = '#0c0906';
  // på huk, med soldatstövlarna under sig
  x.beginPath(); x.moveTo(-12, 0); x.lineTo(-13, -8); x.lineTo(-4, -8); x.lineTo(-3.4, -3); x.lineTo(6, -1.4); x.lineTo(6, 2); x.lineTo(-12, 2); x.closePath(); fyll(x, '#17120d'); drag(x, K, 1.1);
  x.beginPath(); x.moveTo(6, 0); x.lineTo(5, -9); x.lineTo(14, -9); x.lineTo(14.6, -3); x.lineTo(24, -1.4); x.lineTo(24, 2); x.lineTo(6, 2); x.closePath(); fyll(x, '#1d1711'); drag(x, K, 1.1);
  x.beginPath(); x.moveTo(-14, -8); x.quadraticCurveTo(-16, -22, -4, -27); x.lineTo(18, -24); x.quadraticCurveTo(24, -18, 15, -8); x.closePath(); fyll(x, '#3a3a44'); drag(x, K, 1.2);
  // ponchon över axlarna
  x.beginPath(); x.moveTo(-3, -52); x.quadraticCurveTo(-18, -48, -22, -36); x.quadraticCurveTo(-25, -24, -22, -14); x.quadraticCurveTo(-4, -10, 12, -13); x.quadraticCurveTo(24, -16, 27, -22); x.quadraticCurveTo(26, -40, 14, -49); x.quadraticCurveTo(8, -53, 3, -52.6); x.closePath(); fyll(x, '#3c3a52'); drag(x, K, 1.3);
  x.save(); x.clip(); x.strokeStyle = '#8a8cb0'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-26, -22); x.quadraticCurveTo(-4, -16.6, 12, -19.6); x.quadraticCurveTo(22, -22, 30, -28); x.stroke(); x.strokeStyle = 'rgba(8,8,14,0.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-8, -50); x.quadraticCurveTo(-14, -30, -12, -13); x.moveTo(6, -51); x.quadraticCurveTo(10, -32, 8, -14); x.stroke(); x.restore();
  // armarna över knäna
  x.beginPath(); x.moveTo(12, -40); x.lineTo(28, -27); x.lineTo(25, -22.6); x.lineTo(9, -33); x.closePath(); fyll(x, '#34324a'); drag(x, K, 1); x.beginPath(); x.ellipse(29.6, -23.6, 3.6, 3, 0.5, 0, TAU); fyll(x, '#b98a62'); drag(x, K, 0.9);
  // huvudet vänt mot förmannen, med mustasch och en lånad hatt
  x.fillStyle = '#9a7250'; x.fillRect(-1, -57, 7, 6);
  x.beginPath(); x.moveTo(-7.6, -66); x.quadraticCurveTo(-8.6, -75, 1, -75.6); x.quadraticCurveTo(10, -75.4, 10.6, -67); x.lineTo(13.2, -63); x.lineTo(10.8, -61.6); x.quadraticCurveTo(11, -55.4, 4.4, -53.4); x.quadraticCurveTo(-5, -53, -7.6, -66); x.closePath(); fyll(x, '#bd9068'); drag(x, K, 1.1);
  x.fillStyle = '#17110c'; x.beginPath(); x.moveTo(-7.8, -68); x.quadraticCurveTo(-9.4, -60, -4.6, -56); x.quadraticCurveTo(-4.6, -64, -1.6, -69.4); x.closePath(); x.fill();
  x.strokeStyle = '#17110c'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(4.4, -67.6); x.lineTo(9, -68); x.stroke(); x.fillStyle = '#0d0907'; x.beginPath(); x.arc(7, -65.6, 1, 0, TAU); x.fill();
  x.fillStyle = '#17110c'; x.beginPath(); x.moveTo(4.4, -59.6); x.quadraticCurveTo(9, -61.4, 12.4, -58.4); x.quadraticCurveTo(8.6, -58.6, 4.6, -57.6); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(1.6, -72, 20, 4.2, -0.05, 0, TAU); fyll(x, '#2a2018'); drag(x, K, 1.1);
  x.beginPath(); x.moveTo(-8.6, -73); x.quadraticCurveTo(-9, -82.6, -2, -84); x.quadraticCurveTo(2, -82, 6, -84.2); x.quadraticCurveTo(12.4, -82.6, 12, -73.6); x.quadraticCurveTo(2, -70.6, -8.6, -73); x.closePath(); fyll(x, '#33271c'); drag(x, K, 1.1);
  eldljus(x, 36, -30, -90, 6);
}
function malaNatt(c, M, ex, ey, s) {
  var B = M.B, H = M.H, i, r = U.rng(14), hy = ey - 70 * s;
  var g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, '#05070d'); g.addColorStop(1, '#101a26'); c.fillStyle = g; c.fillRect(0, 0, B, hy + 1);
  for (i = 0; i < 80; i++) { var sy = r() * hy * 0.9; c.fillStyle = 'rgba(214,224,240,' + (0.25 + r() * 0.6) * (1 - sy / hy * 0.6) + ')'; c.beginPath(); c.arc(r() * B, sy, (0.5 + r() * 0.8) * Math.max(0.8, s * 0.8), 0, TAU); c.fill(); }
  // trädlinjen och hästarna i mörkret
  c.fillStyle = '#070b08'; c.beginPath(); c.moveTo(0, hy + 2); for (i = 0; i <= 70; i++) c.lineTo(B * i / 70, hy - (6 + 6 * Math.abs(Math.sin(i * 0.7)) + 5 * Math.sin(i * 0.23 + 1) + r() * 4) * s); c.lineTo(B, hy + 2); c.closePath(); c.fill();
  var m = c.createLinearGradient(0, hy, 0, H); m.addColorStop(0, '#0c110c'); m.addColorStop(0.3, '#0e130d'); m.addColorStop(1, '#050705'); c.fillStyle = m; c.fillRect(0, hy, B, H - hy);
  [[0.08, 1], [0.86, -1], [0.94, 1], [0.16, -1]].forEach(function (q, n) { var hx = B * q[0], yy = hy + (10 + n * 3) * s, k = (0.8 + n * 0.08) * s * q[1]; c.fillStyle = '#060806'; c.beginPath(); c.ellipse(hx, yy - 14 * Math.abs(k), 15 * Math.abs(k), 6 * Math.abs(k), 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(hx + 10 * k, yy - 18 * Math.abs(k)); c.lineTo(hx + 19 * k, yy - 30 * Math.abs(k)); c.lineTo(hx + 26 * k, yy - 26 * Math.abs(k)); c.lineTo(hx + 16 * k, yy - 12 * Math.abs(k)); c.closePath(); c.fill(); c.fillRect(hx - 11 * Math.abs(k), yy - 12 * Math.abs(k), 2.6 * Math.abs(k), 13 * Math.abs(k)); c.fillRect(hx + 8 * Math.abs(k), yy - 12 * Math.abs(k), 2.6 * Math.abs(k), 13 * Math.abs(k)); });
  // de andra eldarna, långt borta, med män i motljus
  [[0.14, 0.4], [0.3, 0.2], [0.72, 0.26], [0.9, 0.46]].forEach(function (q) { var fx = B * q[0], fy = hy + (8 + q[1] * 30) * s, k = (0.5 + q[1]) * s; U.glod(c, fx, fy, 44 * k, '255,150,60', 0.36); c.fillStyle = '#ffb040'; c.beginPath(); c.ellipse(fx, fy - 1.6 * k, 2.4 * k, 4 * k, 0, 0, TAU); c.fill(); c.fillStyle = '#060705'; [-9, 8, -15].forEach(function (d, j) { c.beginPath(); c.ellipse(fx + d * k, fy - 1 * k, 3.4 * k, 4.6 * k, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(fx + d * k, fy - 6.4 * k, 2 * k, 0, TAU); c.fill(); if (j === 0) { c.beginPath(); c.ellipse(fx + d * k, fy - 7.6 * k, 4.4 * k, 1 * k, 0, 0, TAU); c.fill(); } }); });
  for (i = 0; i < 300; i++) { var dj = Math.pow(r(), 1.4), y = hy + 8 * s + dj * (H - hy), x = r() * B, h = (2 + 9 * dj) * s; c.strokeStyle = r() < 0.5 ? 'rgba(4,6,4,0.5)' : 'rgba(50,66,40,' + (0.2 + 0.2 * dj) + ')'; c.lineWidth = Math.max(0.5, (0.5 + dj) * s * 0.7); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.3) * h * 0.5, y - h); c.stroke(); }
}

function rita(M, c) {
  var S = M.s, a = yta(M), i, tal = S.fas === 'tal', lugn = Mo.lugnt(), t = lugn ? 0 : M.t;
  if (tal) {                    // närbild: elden, förmannen på sin stock och Rojas på huk
    var ex = M.B / 2, ey = Math.max(150, M.H * 0.3), s = Math.max(0.8, Math.min(M.B / 520, M.H / 640)), fl = lugn ? 1 : 0.9 + 0.1 * Math.sin(M.t * 11) * Math.sin(M.t * 5.3);
    c.drawImage(duk(M, 'natt', function (x) { malaNatt(x, M, ex, ey, s); }), 0, 0, M.B, M.H);
    U.glod(c, ex, ey, 260 * s * fl, '255,150,60', 0.42);
    var lm = c.createRadialGradient(ex, ey + 10 * s, 0, ex, ey + 10 * s, 250 * s); lm.addColorStop(0, 'rgba(255,150,60,' + 0.5 * fl + ')'); lm.addColorStop(0.5, 'rgba(180,90,30,0.16)'); lm.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(0, ey + 10 * s); c.scale(1, 0.3); c.translate(0, -(ey + 10 * s)); c.fillStyle = lm; c.beginPath(); c.arc(ex, ey + 10 * s, 250 * s, 0, TAU); c.fill(); c.restore();
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(ex + 124 * s, ey + 16 * s, 60 * s, 6 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(ex - 118 * s, ey + 14 * s, 44 * s, 5 * s, 0, 0, TAU); c.fill();
    stall(c, figur(M, 'forman', s, -50, -106, 100, 126, malaForman), ex + 100 * s, ey, s);
    stall(c, figur(M, 'rojas', s, -32, -92, 70, 98, malaRojasHuk), ex - 100 * s, ey + 12 * s, s);
    // veden och lågorna
    c.strokeStyle = '#0c0906'; c.lineWidth = 9 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 34 * s, ey + 12 * s); c.lineTo(ex + 30 * s, ey + 4 * s); c.moveTo(ex + 34 * s, ey + 12 * s); c.lineTo(ex - 30 * s, ey + 4 * s); c.stroke(); c.strokeStyle = '#3a2412'; c.lineWidth = 6 * s; c.stroke();
    c.strokeStyle = 'rgba(255,140,50,0.7)'; c.lineWidth = 1.4 * s; c.beginPath(); c.moveTo(ex - 20 * s, ey + 9 * s); c.lineTo(ex + 16 * s, ey + 4.6 * s); c.stroke();
    for (i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffb040' : '#ff7a20'; c.beginPath(); c.moveTo(ex - 22 * s + i * 11 * s, ey + 6 * s); c.quadraticCurveTo(ex - 20 * s + i * 11 * s + Math.sin(t * 7 + i) * 5 * s, ey - 22 * s, ex - 16 * s + i * 11 * s, ey - (30 + 12 * Math.sin(t * 9 + i * 2)) * s); c.quadraticCurveTo(ex - 10 * s + i * 11 * s, ey - 12 * s, ex - 10 * s + i * 11 * s, ey + 6 * s); c.fill(); }
    for (i = 0; i < 4; i++) { c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(ex - 16 * s + i * 10 * s, ey + 6 * s); c.quadraticCurveTo(ex - 15 * s + i * 10 * s + Math.sin(t * 8 + i * 1.7) * 3 * s, ey - 10 * s, ex - 11 * s + i * 10 * s, ey - (15 + 6 * Math.sin(t * 10 + i * 2.4)) * s); c.quadraticCurveTo(ex - 7 * s + i * 10 * s, ey - 6 * s, ex - 7 * s + i * 10 * s, ey + 6 * s); c.fill(); }
    // gnistor och rök
    for (i = 0; i < 9; i++) { var gp = ((t * (0.28 + i * 0.03) + i * 0.37) % 1), gx = ex + (Math.sin(i * 2.3 + gp * 5) * 14 + (i - 4) * 4) * s, gyy = ey - (26 + gp * 120) * s; c.fillStyle = 'rgba(255,200,110,' + (1 - gp) * 0.9 + ')'; c.beginPath(); c.arc(gx, gyy, (1.4 - gp * 0.7) * s, 0, TAU); c.fill(); }
    for (i = 0; i < 4; i++) { var rp = ((t * 0.14 + i * 0.25) % 1); moln(c, ex + (rp * 26 + Math.sin(rp * 5 + i) * 6) * s, ey - (50 + rp * 130) * s, (14 + rp * 34) * s, (14 + rp * 26) * s, 0.2 * (1 - rp), '70,60,60'); }
    // hur långt han har kommit: glöden i förmannens blick, som en rad små eldar
    for (i = 0; i < 7; i++) { if (i < S.poang) U.glod(c, ex - 54 * s + i * 18 * s, ey + 50 * s, 10 * s, '255,200,110', 0.45); c.fillStyle = i < S.poang ? '#f0d48a' : 'rgba(240,212,138,0.2)'; c.beginPath(); c.arc(ex - 54 * s + i * 18 * s, ey + 50 * s, 4.5 * s, 0, 6.3); c.fill(); }
    M.status(Txt('Förmannen lyssnar')); return;
  }
  var u = a.s * 0.03;
  c.drawImage(duk(M, 'lager', function (x) { malaLager(x, M, a); }), 0, 0, M.B, M.H);
  var nH = Object.keys(S.hort).length, alla = ELDAR.concat([{ x: FORMAN.x, y: FORMAN.y, forman: true }]);
  // eldskenet först, så att männen runt elden syns i det
  alla.forEach(function (e) {
    var p = px(a, [e.x, e.y]), fl = lugn ? 1 : 0.9 + 0.1 * Math.sin(M.t * 9 + e.x * 30), yttre = a.s * (e.forman ? 0.13 : 0.19);
    U.glod(c, p[0], p[1], yttre * 1.15 * fl, e.forman && nH >= 3 ? '255,214,120' : '255,150,60', e.forman && nH < 3 ? 0.14 : 0.36);
  });
  c.drawImage(duk(M, 'eldfolk', function (x) { malaEldfolk(x, M, a); }), 0, 0, M.B, M.H);
  alla.forEach(function (e) {
    var p = px(a, [e.x, e.y]), yttre = a.s * (e.forman ? 0.13 : 0.19), inre = a.s * (e.vakt ? 0.115 : 0.085), sv = e.forman && nH < 3 ? 0.5 : 1, k;
    if (!e.forman) { c.strokeStyle = 'rgba(255,120,80,0.35)'; c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.arc(p[0], p[1], inre, 0, 6.3); c.stroke(); c.setLineDash([]); }
    // lågan
    for (k = 0; k < 3; k++) { var fh = (1.2 + 0.5 * Math.sin(t * (8 + k) + e.x * 20 + k * 2)) * u * sv, fx = p[0] + (k - 1) * u * 0.3; c.fillStyle = k === 1 ? '#ffd070' : '#ff8a2a'; c.beginPath(); c.moveTo(fx - u * 0.28, p[1] + u * 0.2); c.quadraticCurveTo(fx - u * 0.3 + Math.sin(t * 7 + k) * u * 0.14, p[1] - fh * 0.5, fx, p[1] - fh); c.quadraticCurveTo(fx + u * 0.3, p[1] - fh * 0.5, fx + u * 0.28, p[1] + u * 0.2); c.closePath(); c.fill(); }
    c.fillStyle = '#ffb040'; c.beginPath(); c.arc(p[0], p[1], Math.min(4.5, u * 0.5), 0, 6.3); c.fill();
    if (e.id && S.hort[e.id]) { c.fillStyle = '#9fd08a'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('✓', p[0], p[1] - inre - 4); }
    else if (e.id && S.lyss[e.id]) { c.strokeStyle = '#f0d48a'; c.lineWidth = 3; c.beginPath(); c.arc(p[0], p[1], inre + 5, -1.57, -1.57 + 6.283 * S.lyss[e.id]); c.stroke(); }
    if (e.forman && nH >= 3) { c.fillStyle = '#f0d48a'; c.font = '13px Georgia, serif'; c.textAlign = 'center'; c.fillText(Txt('förmannen'), p[0], p[1] - yttre * 0.7); }
    if (e.vakt) { c.fillStyle = 'rgba(240,212,138,0.7)'; c.font = '12px Georgia, serif'; c.textAlign = 'center'; c.fillText(Txt('officerarna'), p[0], p[1] + yttre * 0.75); }
  });
  POSTER.forEach(function (P) {
    var p = px(a, post(P, M.t)), q = px(a, post(P, M.t + 0.4)), an = Math.atan2(q[1] - p[1], q[0] - p[0]);
    U.glod(c, p[0], p[1], a.s * 0.13, '255,214,150', 0.3); c.strokeStyle = 'rgba(255,214,150,0.3)'; c.lineWidth = 1; c.beginPath(); c.arc(p[0], p[1], a.s * 0.13, 0, 6.3); c.stroke();
    gaende(c, p[0], p[1], Math.max(9, u * 0.9), an, lugn ? 0.2 : M.t * 1.4 % 1, '#24407c', 'kepi', true);
  });
  // Rojas, och dit han är på väg
  var me = px(a, [S.x, S.y]), mal = px(a, [S.mx, S.my]);
  if (S.gar) { c.strokeStyle = 'rgba(234,223,196,0.3)'; c.lineWidth = 1; c.setLineDash([2, 5]); c.beginPath(); c.moveTo(me[0], me[1]); c.lineTo(mal[0], mal[1]); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(mal[0], mal[1], 5, 0, 6.3); c.stroke(); }
  var ra = S.fas === 'flykt' ? Math.PI : S.gar ? Math.atan2(mal[1] - me[1], mal[0] - me[0]) : (M._ura == null ? -0.6 : M._ura); M._ura = ra;
  c.fillStyle = 'rgba(201,116,74,0.28)'; c.beginPath(); c.arc(me[0], me[1], Math.max(9, u * 0.95), 0, TAU); c.fill(); c.strokeStyle = 'rgba(201,116,74,0.75)'; c.lineWidth = 1.2; c.stroke();
  gaende(c, me[0], me[1], Math.max(8.5, u * 0.82), ra, lugn || !(S.gar || S.fas === 'flykt') ? 0 : M.t * (S.fas === 'flykt' ? 3.4 : 1.6) % 1, '#c9744a', 'hatt', false);
  // mätaren
  var bw = Math.min(220, M.B * 0.5), bx = M.B / 2 - bw / 2, by = a.y + 8; c.fillStyle = 'rgba(0,0,0,0.5)'; U.rund(c, bx, by, bw, 9, 4); c.fill(); c.fillStyle = S.sedd > 0.6 ? '#d9584a' : '#d9b45a'; U.rund(c, bx, by, Math.max(2, bw * S.sedd), 9, 4); c.fill();
  c.fillStyle = 'rgba(234,223,196,0.8)'; c.font = '11.5px Georgia, serif'; c.textAlign = 'center'; c.fillText(Txt('upptäckt'), M.B / 2, by + 22);
}

var DEF = {
  id: 'urquiza', titel: Txt('Urquiza i Entre Ríos'),
  intro: ['Juni 1865. General Urquiza har samlat åttatusen ryttare från Entre Ríos i lägret vid Basualdo. De ska marschera mot Paraguay, och ingen av dem vill det.', 'Teniente Rojas går in ensam i natt. Först lyssnar han. Sedan talar han.'],
  hjalp: ['Tryck dit Rojas ska smyga. Håll dig i kanten av eldskenet: där hörs samtalen, och där syns du inte.', 'För nära elden blir du sedd. Posterna med lykta ser dig också. Mätaren upptill visar hur nära det är.', 'Lyssna vid tre eldar. Gå sedan till förmannens eld uppe till vänster.', 'Officerarnas eld är bevakad men värd besväret.'],
  init: function (M) {
    M.s = { fas: 'smyg', x: 0.06, y: 0.95, mx: 0.06, my: 0.95, sedd: 0, hort: {}, lyss: {}, sagt: {}, poang: 0, ljugit: 0, runda: 0, marg: Mo.marg(M.krig, 'rojas') };
    M.ljud.slinga('natt', 300, 0.5, 'lowpass'); M.ljud.styrka('natt', 0.05, 1); M.ljud.slinga('eld', 900, 0.8); M.ljud.styrka('eld', 0.02, 1);
    if (!M.under._urq) { M.under._urq = true; M.under.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-u]'), S = M.s; if (!b || M.paus || S.fas !== 'tal') return; var v = S.val[+b.getAttribute('data-i')]; M.ljud.start(); M.ljud.klick();
      var genomskadad = v.lögn && S.ljugit >= 1 && v.sedd; if (v.lögn) { S.ljugit++; if (v.sedd) S.rykte = true; }
      if (v.gor) v.gor(); S.poang += genomskadad ? -2 : v.p; S.sist = genomskadad ? v.sedd : v.svar; S.runda++; samtal(M);
    }); }
    M.dom('');
  },
  borja: function (M) { M.dom(Txt('<div class="sg-ruta"><div class="sg-text"><p>Tryck dit Rojas ska smyga. Lyssna vid tre eldar, i kanten av skenet.</p></div></div>')); },
  ner: function (M, p) { var S = M.s, a = yta(M); if (S.fas !== 'smyg') return; S.mx = U.klam((p.x - a.x) / a.b, 0.02, 0.98); S.my = U.klam((p.y - a.y) / a.h, 0.02, 0.98); },
  dra: function (M, p, nere) { if (nere) DEF.ner(M, p); },
  steg: function (M, dt) {
    var S = M.s, a = yta(M), i;
    if (S.fas === 'flykt') { S.flykt += dt; S.x -= dt * 0.5; if (S.flykt > 1.8) M.klar({ grad: 'nederlag', rubrik: Txt('Upptäckt'), rader: [Txt('Någon ropar. Rojas springer inte mot eldarna utan från dem, till hästen han band vid bäcken, och rider utan att se sig om. Ingen skjuter efter en ensam ryttare i mörkret.'), Txt('Lägret är varnat. I morgon marscherar ryttarna, om än motvilligt.')], data: {} }); return; }
    if (S.fas !== 'smyg') return;
    var dx = (S.mx - S.x) * a.b, dy = (S.my - S.y) * a.h, d = Math.hypot(dx, dy), fart = a.s * 0.12 * dt;
    if (d > 1) { var k = Math.min(1, fart / d); S.x += (S.mx - S.x) * k; S.y += (S.my - S.y) * k; S.gar = true; } else S.gar = false;
    var fara = 0, me = px(a, [S.x, S.y]), nHort = Object.keys(S.hort).length;
    ELDAR.forEach(function (e) {
      var ep = px(a, [e.x, e.y]), av = Math.hypot(me[0] - ep[0], me[1] - ep[1]), inre = a.s * (e.vakt ? 0.115 : 0.085), yttre = a.s * 0.19;
      if (av < inre) fara = Math.max(fara, 0.4);
      else if (av < yttre && !S.hort[e.id]) { S.lyss[e.id] = (S.lyss[e.id] || 0) + dt / (e.vakt ? 4.5 : 3.5); if (S.lyss[e.id] >= 1) { S.hort[e.id] = true; M.ljud.bra(); M.dom(Txt('<div class="sg-ruta"><div class="sg-rad">Vid elden hos {0}</div><div class="sg-text"><p class="sg-rost">{1}</p><p>{2}</p></div></div>', U.esc(e.namn), U.esc(e.hort), Object.keys(S.hort).length >= 3 ? Txt('Du har hört nog. Förmannens eld är den uppe till vänster.') : Txt('Det minns du. {0} till.', 3 - Object.keys(S.hort).length))); } }
    });
    POSTER.forEach(function (P) { var pp = px(a, post(P, M.t)), av = Math.hypot(me[0] - pp[0], me[1] - pp[1]); if (av < a.s * 0.13) fara = Math.max(fara, 0.5); });
    S.sedd = U.klam(S.sedd + (fara ? fara / S.marg : -0.22) * dt, 0, 1);
    if (fara && Math.floor(M.t * 3) !== Math.floor((M.t - dt) * 3)) M.ljud.ton(220, 200, 0.06, 'triangle', 0.05);
    if (S.sedd >= 1) { S.fas = 'flykt'; S.flykt = 0; M.dom(''); M.ljud.illa(); M.toast(Txt('– Vem där?'), 2); return; }
    if (nHort >= 3) { var fp = px(a, [FORMAN.x, FORMAN.y]); if (Math.hypot(me[0] - fp[0], me[1] - fp[1]) < a.s * 0.13) { S.fas = 'tal'; S.sist = ''; samtal(M); } }
    M.status(Txt('Hört: {0} av 3{1}', nHort, nHort >= 3 ? Txt(' · gå till förmannens eld') : ''));
  },
  rita: function (M, c) { rita(M, c); }
};
Mo.spel.urquiza = function (opt) { return Mo.scen(DEF, opt); };
Mo.spel.urquiza._d = { ELDAR: ELDAR, FORMAN: FORMAN, POSTER: POSTER, post: post, yta: yta, px: px };
})();
