// Kollar översättningarna: varje Txt('…') i koden och varje text i spel.html och arkad.html ska finnas på alla fem språken, med samma {0}, {1} …
//   node test/sprak.js
const fs=require('fs'),path=require('path'),ROT=path.join(__dirname,'..');
const TABELLER=['js/mobil/sprak_texter.js'],MAPPAR=['js/mobil','js/falttag','js/aventyr','js/narstrid'],EGNA=/^(Paraguay 1864|Sangre, Barro y Caña|II|Sargento "Bloom"|Capitana Gómez|Cabo Villalba|Teniente Rojas|Payé Arandú|"Sensei" Takeda)$/;
// Arkadens undertexter (js/narstrid/sprak_arkad.js) har engelska även i franskan och italienskan, så de räknas bara in som kända nycklar.
const ARK=new Set();global.CanvasRenderingContext2D=function(){};
const tabell=new Map();let fel=0;const miss=t=>{fel++;console.log('  '+t)};
global.Sprak={texter(r){for(const x of r){
  if(x.length!==5||x.some(y=>typeof y!=='string'||!y))miss('fel antal språk: '+x[0]);
  const h=s=>[...new Set(s.match(/\{\d+\}|<\/?\w+/g)||[])].sort().join();for(let i=1;i<5;i++)if(h(x[i]||'')!==h(x[0]))miss(['','en','fr','es','it'][i]+' har andra hål eller taggar: '+x[0]);
  if(tabell.has(x[0])&&tabell.get(x[0]).join()!==x.join())miss('står två gånger: '+x[0]);tabell.set(x[0],x)}}};
for(const f of TABELLER)new Function(fs.readFileSync(path.join(ROT,f),'utf8'))();
{const t=global.Sprak.texter;global.Sprak.texter=r=>r.forEach(x=>ARK.add(x[0]));global.Sprak.alla=()=>[];new Function(fs.readFileSync(path.join(ROT,'js/narstrid/sprak_arkad.js'),'utf8'))();global.Sprak.texter=t}
const anv=new Set();
function kolla(s,var_){
  const t=s.trim();if(!t||EGNA.test(t)||ARK.has(t)||!/[A-Za-zÅÄÖåäö]{2}/.test(t.replace(/\{\d+\}|&[a-z]+;/g,'')))return;
  if(tabell.has(s)){anv.add(s);return}if(tabell.has(t)){anv.add(t);return}
  if(/<[a-z/!]/i.test(s)){for(const d of s.split(/(<[^>]*>)/))if(d[0]==='<'){for(const m of d.matchAll(/\b(aria-label|title|placeholder|alt)="([^"]*)"/g))kolla(m[2],var_)}else kolla(d,var_);return}
  miss(var_+' saknas: '+t);
}
let n=0;
for(const mapp of MAPPAR)for(const f of fs.readdirSync(path.join(ROT,mapp)).filter(x=>x.endsWith('.js')&&!x.startsWith('sprak'))){
  const src=fs.readFileSync(path.join(ROT,mapp,f),'utf8').replace(/^\s*(\/\/|\*).*$/gm,'');
  for(const m of src.matchAll(/\bTxt\((?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")/g)){n++;kolla((m[1]===undefined?m[2]:m[1]).replace(/\\(.)/g,(_,c)=>c==='n'?'\n':c),f)}
}
for(const f of ['spel.html','arkad.html'])kolla(fs.readFileSync(path.join(ROT,f),'utf8').replace(/<!--[\s\S]*?-->|<(script|style|svg|head)[\s\S]*?<\/\1>|<!DOCTYPE[^>]*>/gi,''),f);
// Bilderboken har sina texter i js/bok/text_<språk>.js. Alla fem ska ha samma rader, och varje rad ska ha en röst i bok/rost/<språk>/.
{
  const L=['sv','en','fr','es','it'],alla={};for(const l of L){const BOK={};new Function('BOK',fs.readFileSync(path.join(ROT,'js/bok/text_'+l+'.js'),'utf8'))(BOK);alla[l]=BOK}
  const w={};new Function('window',fs.readFileSync(path.join(ROT,'js/bok/bok_data.js'),'utf8').replace(/^BOK\./gm,'window.BOK.'))(w);
  for(const del of ['T','U'])for(const l of L){for(const k in alla.sv[del])if(!alla[l][del][k])miss('boken, '+l+' saknar '+k);for(const k in alla[l][del])if(!alla.sv[del][k])miss('boken, sv saknar '+k)}
  for(const l of L)for(const k in alla.sv.T)if(!/^(k\d+|v\d|titel|undertitel)$/.test(k)){const f='bok/rost/'+l+'/'+k.replace(/[:.]/g,'_')+'.mp3';if(!fs.existsSync(path.join(ROT,f)))miss('rösten saknas: '+f);if(!alla[l].R[k])miss('röstens tider saknas: '+l+' '+k)}
  for(const s of w.BOK.SIDOR){if(s.typ!=='sant'&&s.typ!=='tom'&&!alla.sv.T[s.id]&&!alla.sv.T[s.id+':o'])miss('boken, sidan '+s.id+' har ingen text');const b=s.typ==='spel'?'bok/spel/'+s.bild:'bok/bild/'+(s.bild||s.id);if(s.typ!=='sant'&&!s.rals&&!fs.existsSync(path.join(ROT,b+'.webp')))miss('bilden saknas: '+b);if(s.film&&!fs.existsSync(path.join(ROT,'bok/film/'+s.id+'.mp4')))miss('filmen saknas: '+s.id)}
  console.log('Bilderboken: '+w.BOK.SIDOR.length+' sidor, '+Object.keys(alla.sv.T).length+' texter');
}
console.log(n+' texter i koden, '+tabell.size+' rader i tabellen, '+fel+' fel');process.exit(fel?1:0);
