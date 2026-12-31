/* Fälttåget – AI-anropen för samtalen och ordern (ft_hjarna.js).
   I claude.ai frågar sidan Claude direkt (ingen nyckel behövs). Annars används den egna
   nyckel som spelaren har sparat för AI-amiralen vid Riachuelo (FT.SjoAI.inst).
   H.fraga(system, meddelanden, opt) ger svaret som text. meddelanden = [{ role, content }]
   och slutar alltid med användaren. I testläge svarar H._mock i stället för en modell. */
(function () {
'use strict';
var FT = window.FT, H = FT.Hjarna = {};
function A() { return FT.SjoAI || {}; }
H.kalla = function () { if (H._mock) return { id: 'test', namn: 'Testsvar' }; return A().kalla ? A().kalla() : null; };
H.finns = function () { return !!H.kalla(); };
// Förmågan i claude.ai kan dyka upp en stund efter att sidan laddats
H.narFinns = function (fn) { if (H.finns()) return fn(); var n = 0, i = setInterval(function () { if (H.finns() || ++n > 40) { clearInterval(i); if (H.finns()) fn(); } }, 500); };
function postJson(url, headers, body) {
  return fetch(url, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, headers), body: JSON.stringify(body) })
    .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error('HTTP ' + r.status + ': ' + t.slice(0, 160)); return JSON.parse(t); }); });
}
function oai(url, headers, modell, system, msgs) {
  var body = { messages: [{ role: 'system', content: system }].concat(msgs), temperature: 0.7 }; if (modell) body.model = modell;
  return postJson(url, headers, body).then(function (j) { return j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : ''; });
}
H.fraga = function (system, msgs, opt) {
  opt = opt || {};
  if (H._mock) return Promise.resolve().then(function () { return H._mock(system, msgs, opt); });
  var a = A(), inst = a.inst || {}, p;
  if (a.sample) {
    var m = msgs.map(function (x, i) { return { role: x.role, content: i === 0 ? system + '\n\n' + x.content : x.content }; }), o = { cache: false, modelTier: opt.tier || 'default' };
    if (opt.onText) o.onText = function (e) { if (e && e.text && e.text !== 'Thinking...') opt.onText(e.text); };
    p = a.sample(m, o).then(function (r) { return r.text; });
  } else if (!inst.nyckel) {
    return Promise.reject(new Error('Ingen AI hittades.'));
  } else if (inst.leverantor === 'anthropic') {
    p = postJson('https://api.anthropic.com/v1/messages', { 'x-api-key': inst.nyckel, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, { model: inst.modell || 'claude-sonnet-5-5', max_tokens: opt.max || 700, system: system, messages: msgs })
      .then(function (j) { return (j.content || []).map(function (c) { return c.text || ''; }).join(''); });
  } else if (inst.leverantor === 'openai') p = oai('https://api.openai.com/v1/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, msgs);
  else if (inst.leverantor === 'xai') p = oai('https://api.x.ai/v1/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, msgs);
  else if (inst.leverantor === 'google') {
    p = postJson('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(inst.modell) + ':generateContent?key=' + encodeURIComponent(inst.nyckel), {},
      { systemInstruction: { parts: [{ text: system }] }, contents: msgs.map(function (x) { return { role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }; }), generationConfig: { temperature: 0.7 } })
      .then(function (j) { var c = j.candidates && j.candidates[0]; return c && c.content ? c.content.parts.map(function (x) { return x.text || ''; }).join('') : ''; });
  } else if (inst.leverantor === 'azure') p = oai((inst.adress || '').replace(/\/+$/, '') + '/openai/deployments/' + encodeURIComponent(inst.deployment || inst.modell) + '/chat/completions?api-version=2024-10-21', { 'api-key': inst.nyckel }, null, system, msgs);
  else p = oai((inst.adress || '').replace(/\/+$/, '') + '/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, msgs);
  return p.then(function (t) { if (!t) throw new Error('Tomt svar'); return String(t); });
};
H.felText = function (e) {
  var k = e && e.code;
  if (k === 'not_granted') return 'Du har inte gett sidan lov att fråga Claude. Välj färdiga repliker i stället.';
  if (k === 'rate_limited') return 'Claude behöver vila en stund. Försök igen om en liten stund, eller välj färdiga repliker.';
  return 'AI:n svarade inte' + (e && e.message ? ' (' + String(e.message).slice(0, 90) + ')' : '') + '. Försök igen, eller välj färdiga repliker.';
};
// Plocka ut ett JSON-objekt ur ett svar som kan ha text runt om
H.json = function (text) {
  var a = String(text).indexOf('{'), b = String(text).lastIndexOf('}'); if (a < 0 || b < a) throw new Error('inget JSON i svaret');
  return JSON.parse(String(text).slice(a, b + 1));
};
H.kanRost = function () { return !!(A().kanRost && A().kanRost()); };
H.rost = function (ombyt, klar, fel) { return A().rost ? A().rost(ombyt, klar, fel) : null; };
// Kort förklaring när ingen AI finns
H.saknasText = 'Fritt samtal kräver en AI. I claude.ai finns den utan nyckel. Annars kan du spara en egen nyckel under AI-amiralen i sjöslaget vid Riachuelo.';
})();
