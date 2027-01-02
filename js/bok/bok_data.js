/* Bokens sidor i ordning. Texterna ligger i text_sv.js, text_en.js … (görs av manusfilen, se README).
   id     texten, bilden bok/bild/<id>.webp och rösten bok/rost/<språk>/<id>.mp3
   kap    sidan öppnar ett nytt kapitel
   m      märket: oga (Tomasa såg det), brev (någon av dem var där), ora (sånt man säger). Inget märke = det står i böckerna
   v      texten beror på hur spelet gick: <id>:ja, <id>:nej eller <id>:o (spelet hoppades över). Utan egen rad används <id>
   film   bilden rör sig: bok/film/<id>.mp4
   ljud   bakgrunden, en = ett ljud när sidan kommer, musik = bokens visa
   typ    spel (sidan före ett spel), tryck (gnid fram bilden), tom (ingen text, inget ljud), sant (sista bladet) */
window.BOK = { T: null, U: null, R: null, SIDOR: [
  { id: 's01', kap: 0, m: '', ljud: 'vind:.25 syrsor:.10', musik: .35 },
  { id: 's02', ljud: 'vind:.2' },
  { id: 's03', kap: 1, m: 'oga', film: 1, ljud: 'syrsor:.12', en: 'vissla:.35 tuff:.5:1.4 tuff:.5:1.9 tuff:.45:2.35 tuff:.4:2.75' },
  { id: 's04', m: 'oga', ljud: 'syrsor:.12' },
  { id: 'rals.in', typ: 'spel', spel: 'rals', bild: 'g_rals', ljud: 'vind:.2 syrsor:.1' },
  { id: 's05', v: 'rals', rals: 1, ljud: 'vind:.2', en: 'vissla:.3' },
  { id: 's06', ljud: 'back:.12 syrsor:.1' },
  { id: 's07', kap: 2, ljud: 'hav:.10' },
  { id: 's08', ljud: 'flod:.28' },
  { id: 's09', m: 'brev', ljud: 'vind:.2 eld:.12' },
  { id: 's10', kap: 3, m: 'brev', film: 1, ljud: 'flod:.34 natt:.12', en: 'tuff:.3 tuff:.3:.9 tuff:.3:1.8' },
  { id: 'maskin.in', typ: 'spel', spel: 'maskin', bild: 'g_maskin', m: 'brev', ljud: 'rum:.5 eld:.2' },
  { id: 's11', m: 'brev', ljud: 'flod:.3', en: 'fjarran:.4:1.2 fjarran:.3:4 fjarran:.35:7.5' },
  { id: 's12', kap: 4, ljud: 'natt:.25 syrsor:.1', musik: .22 },
  { id: 'band.in', typ: 'spel', spel: 'band', bild: 'g_band', m: 'oga', ljud: 'rum:.5' },
  { id: 's13', m: 'oga', ljud: 'syrsor:.14' },
  { id: 's14', m: 'oga', film: 1, ljud: 'natt:.35' },
  { id: 's15', kap: 5, ljud: 'vind:.25' },
  { id: 's16', film: 1, ljud: 'vind:.4', en: 'fjarran:.3:3' },
  { id: 's17', m: 'brev', ljud: 'vind:.35' },
  { id: 's18', ljud: 'rum:.4' },
  { id: 's19', kap: 6, m: 'brev', ljud: 'vind:.2 syrsor:.12' },
  { id: 'vatten.in', typ: 'spel', spel: 'vatten', bild: 'g_lager', m: 'brev', ljud: 'vind:.2 syrsor:.12' },
  { id: 's20', v: 'vatten', m: 'brev', ljud: 'eld:.3 vind:.15' },
  { id: 's21', m: 'brev', ljud: 'eld:.3 natt:.12' },
  { id: 'tryck.in', typ: 'tryck', bild: 's22', m: 'brev', ljud: 'eld:.25 natt:.12' },
  { id: 's22', m: 'brev', ljud: 'eld:.25 natt:.12' },
  { id: 's23', kap: 7, ljud: 'flod:.32' },
  { id: 'tross.in', typ: 'spel', spel: 'tross', bild: 'g_natt', m: 'brev', ljud: 'flod:.34 natt:.16' },
  { id: 's24', v: 'tross', m: 'brev', ljud: 'flod:.32' },
  { id: 's25', m: 'oga', film: 1, ljud: 'vind:.25', en: 'hov:.2:.4 hov:.2:1 hov:.18:1.6 hov:.16:2.2' },
  { id: 's26', kap: 8, m: 'brev', ljud: 'eld:.28 natt:.16' },
  { id: 'fest.in', typ: 'spel', spel: 'fest', bild: 'g_fast', m: 'brev', ljud: 'eld:.25 natt:.16' },
  { id: 's27', v: 'fest', m: 'brev', film: 1, ljud: 'flod:.3 natt:.2' },
  { id: 's28', ljud: 'rum:.35' },
  { id: 's29', kap: 9, m: 'oga', film: 1, ljud: 'vind:.45' },
  { id: 's30', v: 'rals', rals: 2, m: 'oga', ljud: 'vind:.45' },
  { id: 's31', m: 'ora', ljud: 'natt:.4', en: 'pombero:.22:.5' },
  { id: 's32', m: 'oga', ljud: 'eld:.35 natt:.15' },
  { id: 's33', m: 'ora', ljud: 'rum:.35' },
  { id: 's34', m: 'oga', ljud: 'vind:.25' },
  { id: 's35', film: 1, ljud: 'vind:.5' },
  { id: 's36', typ: 'tom', ljud: '' },
  { id: 's37', m: 'ora', ljud: 'back:.3' },
  { id: 'torg.in', kap: 10, typ: 'spel', spel: 'torg', bild: 'g_torg0', m: 'oga', ljud: 'vind:.25 syrsor:.14' },
  { id: 's39', m: 'oga', ljud: 'syrsor:.12', musik: .22 },
  { id: 's38', m: 'oga', ljud: 'rum:.35' },
  { id: 's40', m: 'oga', ljud: 'syrsor:.2' },
  { id: 's41', ljud: 'vind:.2' },
  { id: 's42', m: 'oga', ljud: 'eld:.25', en: 'sliper:.12:1 sliper:.1:2.2 sliper:.12:3.1' },
  { id: 's43', m: 'oga', ljud: 'vind:.25 syrsor:.1' },
  { id: 's44', m: 'oga', film: 1, ljud: 'syrsor:.1', musik: .4, en: 'vissla:.4:.3 tuff:.3:2 tuff:.35:2.6 tuff:.4:3.1' },
  { id: 'sant', typ: 'sant', ljud: '', musik: .25 }
] };
/* matt: var de lösa delarna satt i sina bilder [x, y, bredd, höjd], och var fingertoppen sitter på handen */
BOK.DEL = {"g_band0": [158, 683, 104, 142], "g_band1": [219, 682, 103, 143], "g_band2": [282, 688, 100, 130], "g_band3": [345, 694, 99, 116], "g_band4": [406, 700, 99, 104], "g_kors": [472, 400, 94, 228], "g_stang": [487, 568, 67, 290], "g_vevskiva": [411, 781, 217, 218]};
BOK.HANDTIPP = [0.291, 0.03];
