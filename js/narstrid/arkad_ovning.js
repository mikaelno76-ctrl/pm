/* Närstriden som vänskapsmatch (arkad_ovning.js). Bara på grenen utfylld-tutorial.

   Skaparens idé: resan till Chile slutar med att Bloom får möta en av presidentens vakter, så att spelaren
   har prövat närstriden innan den kommer i kriget. Samma stridskod och samma knappar som i arkaden, men
   det är en match mellan vänner: inget blod, inga röntgenbilder, inga avslutningar och inga vapen.
   Den som slår ut den andra har vunnit, och sedan räcker man varandra handen.

   Filen ändrar ingenting i den vanliga närstriden. Allt här gäller bara medan ArkadOvning.pa är sant:
     ArkadOvning.start(cfg, klar)   cfg = { motst, seger: [rubrik, rad], forlust: [rubrik, rad] }
     klar({ spelad: true, vann: true/false }) anropas ett par sekunder efter att matchen är avgjord. */
(function () {
'use strict';
var EM = window.EliteMelee, A = window.Arkad; if (!EM || !A || window.ArkadOvning) return;
var O = window.ArkadOvning = { pa: false, cfg: null, klar: null, res: null };
var css = document.createElement('style'); css.textContent = 'body.ark-ovning #ark-x{display:none!important}'; document.head.appendChild(css);

O.start = function (cfg, klar) {
  O.pa = true; O.cfg = cfg || {}; O.klar = klar || null; O.res = null; document.body.classList.add('ark-ovning');
  A.uppdrag = true; A.blandat = false; A.onVictory = null; A.onMenu = null;
  A.start('bloom', 'pampas');
  if (window.ArkadRoster) { ArkadRoster.tyst(); ArkadRoster.aktiv = false; }      // gatloppets repliker hör inte hemma i en vänskapsmatch
  EM._kneeFirstDone = true; EM._pendingCue = null; EM.gauntlet.soldierTarget = 99;
  if (EM.addLog) EM.addLog(Txt('Vänskapsmatch: den som ligger har förlorat.'), '#ffd54f');
};
O.stopp = function () { O.pa = false; O.klar = null; document.body.classList.remove('ark-ovning'); skymning(EM); };

// Dagsljus. Matchen går på Playa Ancha före lunch, och pampas är byggd som en blodröd skymning med en grav
// i kanten. Medan matchen pågår byts himlen mot hav och förmiddag, och graven, koskallen och estancian göms.
function dagHimmel() {
  var c = document.createElement('canvas'), W = c.width = 1024, H = c.height = 512, g = c.getContext('2d'), hy = H * 0.673, i;      // 0,673: ögonhöjd på himmelsplanet
  var gr = g.createLinearGradient(0, H * 0.42, 0, hy); gr.addColorStop(0, '#3f7cc0'); gr.addColorStop(0.6, '#7fb0de'); gr.addColorStop(1, '#d3e3ee');
  g.fillStyle = gr; g.fillRect(0, 0, W, hy);
  function moln(x, y, b, h, a) { var m = g.createRadialGradient(x, y, 0, x, y, b); m.addColorStop(0, 'rgba(255,255,255,' + a + ')'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(x, y); g.scale(1, h / b); g.translate(-x, -y); g.fillStyle = m; g.fillRect(x - b, y - b, b * 2, b * 2); g.restore(); }
  var mo = [[300, 262, 90, 14, .8], [352, 270, 70, 10, .6], [470, 292, 110, 12, .55], [590, 250, 80, 13, .75], [640, 258, 60, 9, .6], [730, 300, 100, 10, .5], [420, 318, 130, 8, .4], [820, 276, 70, 11, .6]];
  for (i = 0; i < mo.length; i++) moln.apply(null, mo[i]);
  g.fillStyle = '#7f95a6'; g.beginPath(); g.moveTo(240, hy); g.lineTo(262, hy - 5); g.lineTo(300, hy - 9); g.lineTo(336, hy - 6); g.lineTo(372, hy - 8); g.lineTo(420, hy - 3); g.lineTo(446, hy); g.closePath(); g.fill();      // uddens kullar i diset
  var hv = g.createLinearGradient(0, hy, 0, hy + 60); hv.addColorStop(0, '#3d6f97'); hv.addColorStop(1, '#2c5578'); g.fillStyle = hv; g.fillRect(0, hy, W, H - hy);
  g.fillStyle = 'rgba(235,245,250,.75)'; g.fillRect(0, hy - 0.5, W, 1);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (i = 0; i < 90; i++) g.fillRect(260 + ((i * 97) % 520), hy + 2 + ((i * 31) % 22), 3 + (i % 5), 1);
  var sx = 640; g.fillStyle = '#1f2a33'; g.fillRect(sx - 11, hy - 2.5, 22, 2.5); g.fillRect(sx - 7, hy - 12, 1, 10); g.fillRect(sx, hy - 14, 1, 12); g.fillRect(sx + 7, hy - 11, 1, 9);      // en korvett för ankar
  g.fillStyle = 'rgba(31,42,51,.8)'; g.fillRect(sx - 10, hy - 9, 7, 1); g.fillRect(sx - 3, hy - 10, 7, 1); g.fillRect(sx + 4, hy - 8, 7, 1);
  return c;
}
function dag(S) {
  var env = S._env, T = window.THREE; if (!env || env._dag || env.biome !== 'pampas' || !env.pSky || !T) return;
  env._dag = { map: env.pSky.material.map };
  if (!O._himmel) { O._himmel = new T.CanvasTexture(dagHimmel()); if (env._dag.map) { if ('colorSpace' in env._dag.map) O._himmel.colorSpace = env._dag.map.colorSpace; else if ('encoding' in env._dag.map) O._himmel.encoding = env._dag.map.encoding; } }
  env.pSky.material.map = O._himmel; env.pSky.material.needsUpdate = true;
  env.pHor.visible = false; (env.pGrav || []).forEach(function (m) { m.visible = false; }); if (env.seeds) env.seeds.visible = false;
  var sc = S.webglScene; if (sc) { sc.background = new T.Color(0xc4d6e2); sc.fog = new T.FogExp2(0xc4d6e2, 0.006); }
  env.hemi.color.set(0xdbe8ff); env.hemi.groundColor.set(0x8a7658); env.hemi.intensity = 0.9;
  env.key.color.set(0xfff1d6); env.key.intensity = 2.0;
  env.rim.color.set(0xffffff); env.rim.intensity = 0.6;
}
function skymning(S) {      // tillbaka till kvällen: nästa bild lägger pampas eget ljus på igen
  var env = S && S._env; if (!env || !env._dag) return;
  env.pSky.material.map = env._dag.map; env.pSky.material.needsUpdate = true;
  env.pHor.visible = true; (env.pGrav || []).forEach(function (m) { m.visible = true; }); if (env.seeds) env.seeds.visible = true;
  env._dag = null; env.biome = null;
}

// Motståndaren: en vakt i chilensk uniform, utan vapen
var origCreate = EM.createGauntletEnemy;
EM.createGauntletEnemy = function (stage) {
  if (!O.pa) return origCreate.apply(this, arguments);
  return { type: 'assassin', nation: 'chi', name: O.cfg.motst || Txt('Vakten'), x: 640, y: 432, hp: 120, maxHp: 120, pose: 'idle', poseTimer: 0, aiCooldown: 0.8, facing: -1, injuries: this.freshInjuries() };
};
function avgjord(S, vann) {
  if (O.res) return; S._clearCombatState(); S.phase = 'over'; S.victory = vann; var t = (vann ? O.cfg.seger : O.cfg.forlust) || ['', ''];
  S.cinemaBanner = t[0]; S.cinemaSubBanner = t[1]; S.slowMoTimer = 0; if (S.updateTopBars) S.updateTopBars();
  O.res = { spelad: true, vann: vann };
  setTimeout(function () { if (!O.pa || !O.klar) return; var k = O.klar; O.klar = null; k(O.res); }, 2400);
}
// Ingen avslutning: den som är slagen ger sig
var origDizzy = EM.enterDizzy; EM.enterDizzy = function () { if (!O.pa) return origDizzy.apply(this, arguments); this.enemy.hp = 0; avgjord(this, true); };
var origDef = EM.heroDefeated; EM.heroDefeated = function () { if (!O.pa) return origDef.apply(this, arguments); this.hero.hp = 0; avgjord(this, false); };
// Inget blod och inget som knakar
var origGore = EM.spawnGore; EM.spawnGore = function () { if (!O.pa) return origGore.apply(this, arguments); };
var origCrunch = EM.playBoneCrunch; EM.playBoneCrunch = function () { if (!O.pa) return origCrunch.apply(this, arguments); if (this.playHollowKnock) this.playHollowKnock(false); };
var origSpeak = EM.speakLine; EM.speakLine = function () { if (!O.pa) return origSpeak && origSpeak.apply(this, arguments); };
function stada(S) {
  dag(S);
  S.xrayTimer = 0; S.xrayTargetPart = null; S._pendingCue = null; S._kneeFirstDone = true;
  ['bloodParticles', 'bloodMist', 'boneParticles', 'severedLimbs', 'visceraChains', 'groundBlood', 'corpsePile', 'webglBloodDrops', 'webglBoneChunks'].forEach(function (k) { if (S[k] && S[k].length) S[k].length = 0; });
  [S.hero, S.enemy].forEach(function (e) { if (!e || !e.injuries) return; var f = S.freshInjuries(); f.bloodCoat = 0; for (var k in f) e.injuries[k] = f[k]; });
  if (S.hero) S.hero.rage = Math.min(S.hero.rage || 0, 90);      // raseriattacken hör till kriget
  if (S.gauntlet) { S.gauntlet.soldierTarget = 99; S.gauntlet.stage = 'soldiers'; }
  [S.webglHeroRig, S.webglEnemyRig].forEach(function (r) { if (r && r.userData && r.userData.weaponGroup) r.userData.weaponGroup.visible = false; });
}
var origUpd = EM.updateCombat; EM.updateCombat = function () { var r = origUpd.apply(this, arguments); if (!O.pa) return r; stada(this); return r; };
// Slutskärmen: matchens egna ord i stället för VICTORIA och DERROTA
O.rubrik = function () { return O.pa && O.res ? ((O.res.vann ? O.cfg.seger : O.cfg.forlust) || [''])[0] : null; };
})();
