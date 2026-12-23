/* ============================================================
   GITARTH GANGA — AI LAYER FOR THE TWO DIRECTORIES
   ------------------------------------------------------------
   DESIGN RULE, and the reason this file is separate:

     The AI is never allowed to state a bibliographic fact.

   Publishers, years, page counts, authors and cross-references
   come only from the parsed catalogues. The model is used for
   three jobs where language, not fact, is the difficulty:

     1. askInPlainLanguage()  a sentence -> search filters.
        The model returns filters as JSON; the SEARCH then runs
        deterministically on the real data. The reader is shown
        how the question was read, so nothing happens invisibly.

     2. explainRecord()  expands the shorthand of one record into
        a short plain-English note. Shown under an "AI note"
        heading, beside the source fields, never replacing them.

     3. translateRecord()  renders a title / contents note into
        English or Hindi.

   REMOVING THE TRANSLATION FEATURE:
     delete translateRecord() below and the three buttons in
     product.html marked data-ai="translate". Search, explain and
     the whole directory keep working — nothing else refers to it.
   ============================================================ */

var SUCHI_AI = {
  proxy: '',                 /* set to /api/chat when a backend key is found */
  /* Paid engines first (billed to the OpenRouter key) — fast and reliable
     with Devanagari. If the key has no credit (402), the free rotation
     below still answers. */
  models: [
    'openai/gpt-4.1-mini',
    'google/gemini-2.5-flash',
    'anthropic/claude-haiku-4.5',
    'deepseek/deepseek-chat-v3-0324:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'openrouter/free'
  ],
  timeoutSec: 30
};

/* Same probe the Kosh page uses: ask the backend whether it holds a key.
   Re-runnable, so adding the key and clicking again works without a reload. */
SUCHI_AI.healthSeen = null;   /* null = never reached, true/false = key present */
function suchiProbe(){
  return (async function(){
    if (location.protocol === 'file:') return false;
    for (var i = 0; i < 3; i++){
      try {
        var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, 4000);
        var r = await fetch('/api/health', { cache:'no-store', signal:c.signal });
        clearTimeout(t);
        if (r.ok){
          var j = await r.json();
          SUCHI_AI.healthSeen = !!j.key;
          if (j.key){ SUCHI_AI.proxy = '/api/chat'; return true; }
          return false;
        }
      } catch (e) {}
      await new Promise(function(res){ setTimeout(res, 800 * (i + 1)); });
    }
    return false;
  })();
}
SUCHI_AI.ready = suchiProbe();

async function suchiAsk(system, user, maxTokens){
  var ok = await SUCHI_AI.ready;
  if (!ok){
    /* the key may have been added since the page loaded — check once more */
    SUCHI_AI.ready = suchiProbe();
    ok = await SUCHI_AI.ready;
  }
  if (!SUCHI_AI.proxy) throw new Error('nokey');
  var lastErr = '';
  for (var i = 0; i < SUCHI_AI.models.length; i++){
    var c = new AbortController();
    var t = setTimeout(function(){ c.abort(); }, SUCHI_AI.timeoutSec * 1000);
    try {
      var res = await fetch(SUCHI_AI.proxy, {
        method:'POST', headers:{ 'Content-Type':'application/json' }, signal:c.signal,
        body: JSON.stringify({
          model: SUCHI_AI.models[i],
          max_tokens: maxTokens || 500,
          temperature: 0.2,
          messages: [{ role:'system', content:system }, { role:'user', content:user }]
        })
      });
      clearTimeout(t);
      if (res.status === 401) throw new Error('badkey');
      if (res.status === 402){ lastErr = 'no credit'; continue; }  /* fall to the free engines */
      if (!res.ok){ lastErr = 'http ' + res.status; continue; }
      var data = await res.json();
      if (data.error){ lastErr = data.error.message || 'error'; continue; }
      var txt = data.choices && data.choices[0] && data.choices[0].message.content;
      if (txt && txt.trim()) return txt.trim();
      lastErr = 'empty';
    } catch (e) {
      clearTimeout(t);
      if (e.message === 'badkey') throw e;
      lastErr = e.message || 'failed';
    }
  }
  throw new Error(lastErr || 'failed');
}

/* strip a ```json fence if the model adds one */
function suchiJSON(t){
  var s = String(t || '').replace(/```(?:json)?/gi, '').trim();
  var a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a > -1 && b > a) s = s.slice(a, b + 1);
  return JSON.parse(s);
}

/* ---------- 1. A sentence becomes search filters ---------- */
/* The model only chooses filter values from lists we give it. */
async function askInPlainLanguage(question, kind){
  if (kind === 'pariv'){
    var sysP =
      'You convert a researcher\'s question into search filters for a family index of Jain kritis. ' +
      'Reply with ONLY a JSON object, no prose and no code fence.\n' +
      'Fields you may set: type (one of: ' + (window.PARIV_TYPES||[]).join(', ') + '), ' +
      'language (Prakrit, Sanskrit, Gujarati, Hindi, English, Maru-Gurjara), ' +
      'text (any other words to match against work names and authors).\n' +
      'Also include "reading": one short English sentence saying how you understood the question. ' +
      'Omit any field you are not confident about.';
    return suchiJSON(await suchiAsk(sysP, question, 400));
  }
  var agams = (kind === 'aagam' ? AAGAM_AGAMS : KRUTI_AGAMS)
                .map(function(a){ return a.s + '=' + a.name; }).join('; ');
  var extra = (kind === 'aagam')
    ? 'Fields you may set: agamSerial (number from the list), publisher (a word that appears in the publisher name), ' +
      'yearFrom and yearTo (Vikram Samvat numbers), text (any other words to match).'
    : 'Fields you may set: agamSerial (number from the list), type (one of: ' +
      [].concat.apply([], [Object.keys((function(){ var o = {}; KRUTI.forEach(function(k){ if (k.t) o[k.t] = 1; }); return o; })())]).slice(0, 64).join(', ') +
      '), language (Prakrit, Sanskrit, Gujarati, Hindi, English, Maru-Gurjara, German, French), text (any other words).';

  var sys =
    'You convert a researcher\'s question into search filters for a bibliographic catalogue of ' +
    'Jain Agamic literature. Reply with ONLY a JSON object, no prose and no code fence.\n' +
    extra + '\n' +
    'Also include "reading": one short sentence, in English, saying how you understood the question.\n' +
    'Omit any field you are not confident about. Never invent an agamSerial that is not in the list.\n' +
    'Agam sutras available: ' + agams;

  var out = await suchiAsk(sys, question, 400);
  return suchiJSON(out);
}

/* ---------- 2. Explain one record in plain English ---------- */
async function explainRecord(rec, kind){
  var facts, sys;
  if (kind === 'aagam'){
    var sp = splitPublisher(rec.pu);
    facts =
      'Publication number: ' + rec.n + '\n' +
      'Agam sutra: ' + rec.a + '\n' +
      'Title as printed: ' + rec.nm + '\n' +
      'Publisher: ' + (sp.name || 'not stated') + '\n' +
      (sp.series ? 'Series: ' + sp.series + '\n' : '') +
      'Editor / researcher: ' + orNotStated(rec.ed) + '\n' +
      'Year: ' + (rec.y ? 'Vikram Samvat ' + rec.y + ' (about ' + vsToCE(rec.y) + ' CE)' : 'not stated') + '\n' +
      'Extent: ' + (rec.pg ? rec.pg + ' pages' : 'not stated') + '\n' +
      'Kruti numbers contained: ' + ((rec.kr || []).join(', ') || 'none recorded');
    sys =
      'You are a librarian at a Jain scriptural research institute, writing for a researcher who ' +
      'is new to Agamic bibliography. In 70-120 words of plain English, explain what this printed ' +
      'volume is: which scripture it presents, what commentarial layers are bound with it, and what ' +
      'kind of reader it suits. Expand abbreviations. Use ONLY the facts given \u2014 never add a fact, ' +
      'a date or a name that is not listed. If something is not stated, do not speculate about it. ' +
      'No headings, no bullet points, no preamble.';
  } else {
    facts =
      'Kruti number: ' + rec.n + '\n' +
      'Agam sutra: ' + rec.a + '\n' +
      'Kind of work: ' + (rec.t || '') + (rec.te ? ' (' + rec.te + ')' : '') + '\n' +
      'Author: ' + orNotStated(rec.au) + '\n' +
      'Date: ' + orNotStated(rec.d) + '\n' +
      'Language: ' + ((rec.l || []).join(', ') || 'not stated') + '\n' +
      'Form: ' + ((rec.f || []).join(' and ') || 'not stated') + '\n' +
      'Extent: ' + orNotStated(rec.sz) + '\n' +
      'Opening and closing words: ' + (rec.o || 'not recorded') + '\n' +
      'Number of printed editions recorded: ' + ((rec.kr || rec.pb || []).length);
    sys =
      'You are a librarian at a Jain scriptural research institute, writing for a researcher who ' +
      'is new to Agamic literature. In 70-120 words of plain English, explain what this work is: ' +
      'where it sits in the commentarial chain on its Agam sutra, who composed it and roughly when, ' +
      'and what a researcher would use it for. Expand abbreviations. Use ONLY the facts given \u2014 ' +
      'never add a fact, a date or a name that is not listed. If something is not stated, do not ' +
      'speculate. No headings, no bullet points, no preamble.';
  }
  return await suchiAsk(sys, facts, 400);
}

/* ---------- 3. Translation (removable; see the header) ---------- */
var SUCHI_LANG_NAME = { en:'English', hi:'Hindi' };

async function translateRecord(payload, lang){
  var target = SUCHI_LANG_NAME[lang] || 'English';
  var sys =
    'You translate short bibliographic and scriptural material for a research library. ' +
    'Translate into ' + target + '. Keep proper names of people, works and publishers in their ' +
    'usual scholarly Roman transliteration rather than translating them. Where a scriptural ' +
    'phrase is quoted, give its sense, not a word-for-word gloss. ' +
    'Reply with ONLY a JSON object with the same keys you were given, no prose, no code fence.';
  var out = await suchiAsk(sys, JSON.stringify(payload), 700);
  return suchiJSON(out);
}
