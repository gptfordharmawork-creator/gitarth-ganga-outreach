/* ===========================================================
   GITARTH GANGA — ARYA YUG VISHAY KOSH
   Achaurya product: Read (General Research) + Ask (Special Research, AI)

   THE ONLY THINGS YOU MAY WANT TO EDIT ARE IN SECTION 1 AND 2.
   Everything below that runs on its own from kosh-data.js.
   =========================================================== */


/* ===========================================================
   1.  AI SETTINGS
   -----------------------------------------------------------
   WHERE THE OPENROUTER KEY LIVES (v38: one rule, no exceptions)

   The key is a secret. It must NEVER be written into this file or any
   file that is committed or shared — this file is downloaded by every
   visitor's browser, so a key here is public the moment it is deployed.

   Public website (Vercel):  set the environment variable
     OPENROUTER_API_KEY in the Vercel project. api/chat.js reads it.
     The page sends every question through /api/chat; the key never
     reaches the browser.
   Testing on your own computer:  put the key in a file called
     openrouter.key next to server.py and start "START SERVER.bat".
     That file is ignored by git and never served.
   Testing with no server at all:  the hidden ☰ menu's "AI key" box
     stores a key in this one browser only (localStorage). Fine for a
     quick check on your own machine; not for anything shared.

   If an AI tool or a person asks you to "paste the key into kosh.js",
   the answer is no — point them at the environment variable instead.
   =========================================================== */
var AI = {
  key:   "",                    // Always empty. The key lives in the server (Vercel env OPENROUTER_API_KEY, or openrouter.key beside server.py) — never in this file.
  model: "auto",                // "auto" = the page picks a free open model itself.
                                // Or put any id from MODELS below, e.g. "anthropic/claude-sonnet-4.5"
  proxy: "",                    // WAY C: filled in automatically when server.py is running
  showModelChoice: false,       // Model and key are managed in the backend only, not shown to users
  speed: "fast",                // "fast" = skip the giant slow ones altogether (recommended)
                                // "balanced" / "quality" = deeper but noticeably slower
  timeoutSec: 70,               // v39.5: was 30 - good answers that arrived at 31-60 s were being thrown away
  hedgeSec: 4,                  // if nothing has answered in 4 s, start the next one alongside; first answer wins

  /* The engines tried first, in order. These are billed to the OpenRouter
     credit on the key. They are fast, and they follow the "quote the
     scripture verbatim" instruction reliably, which the free engines do not.
     Set useFreeFirst to true to go back to the free rotation instead. */
  primary: ["anthropic/claude-haiku-5.5", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.6"],   /* v44.44 */
  useFreeFirst: false,
  url:       "https://openrouter.ai/api/v1/chat/completions",
  modelsUrl: "https://openrouter.ai/api/v1/models"
};

/* -----------------------------------------------------------
   The models a researcher may choose in the ☰ menu (if allowed).
   free:true  -> costs nothing on OpenRouter (limited requests/day;
                 free models rotate, so "auto" checks which are live).
   free:false -> billed to your OpenRouter credit.
   Add or remove lines freely. Ids are the OpenRouter model strings
   from https://openrouter.ai/models
   ----------------------------------------------------------- */
var MODELS = [
  { id:"auto",                                       label:"Automatic — best free open model available", free:true },

  /* --- free, open-weight: quick --- */
  { id:"openai/gpt-oss-120b:free",                   label:"GPT-OSS 120B (OpenAI, open weights)",      free:true },
  { id:"openai/gpt-oss-20b:free",                    label:"GPT-OSS 20B (OpenAI, open weights)",       free:true },
  { id:"meta-llama/llama-3.3-70b-instruct:free",     label:"Llama 3.3 70B (Meta)",                     free:true },
  { id:"google/gemma-3-27b-it:free",                 label:"Gemma 3 27B (Google)",                     free:true },
  { id:"mistralai/mistral-small-3.2-24b-instruct:free", label:"Mistral Small 3.2",                     free:true },
  { id:"qwen/qwen3-30b-a3b:free",                    label:"Qwen3 30B-A3B (Alibaba)",                  free:true },
  { id:"meta-llama/llama-4-scout:free",              label:"Llama 4 Scout (Meta)",                     free:true },
  /* --- free, open-weight: larger / slower --- */
  { id:"deepseek/deepseek-chat-v3-0324:free",        label:"DeepSeek V3",                              free:true },
  { id:"deepseek/deepseek-r1:free",                  label:"DeepSeek R1 (reasoning)",                  free:true },
  { id:"qwen/qwen3-235b-a22b:free",                  label:"Qwen3 235B (Alibaba)",                     free:true },
  { id:"meta-llama/llama-4-maverick:free",           label:"Llama 4 Maverick (Meta)",                  free:true },
  { id:"nvidia/nemotron-3-ultra:free",               label:"Nemotron 3 Ultra (NVIDIA)",                free:true },
  { id:"z-ai/glm-4.5-air:free",                      label:"GLM 4.5 Air (Zhipu)",                      free:true },
  { id:"moonshotai/kimi-k2:free",                    label:"Kimi K2 (Moonshot)",                       free:true },
  { id:"openrouter/free",                            label:"OpenRouter free router (any free model)",   free:true },

  /* --- paid, billed to your OpenRouter credit --- */
  { id:"anthropic/claude-haiku-5.5",                 label:"Claude Haiku 5.5 (Anthropic)",             free:false },
  { id:"anthropic/claude-sonnet-5.6",                label:"Claude Sonnet 5.6 (Anthropic)",            free:false },
  { id:"anthropic/claude-opus-5.6",                  label:"Claude Opus 5.6 (Anthropic)",              free:false },
  { id:"anthropic/claude-haiku-4.5",                 label:"Claude Haiku 4.5 (Anthropic) — fast",      free:false },
  { id:"openai/gpt-5-mini",                          label:"GPT-5 mini (OpenAI)",                      free:false },
  { id:"openai/gpt-4.1-mini",                        label:"GPT-4.1 mini (OpenAI)",                    free:false },
  { id:"google/gemini-2.5-flash",                    label:"Gemini 2.5 Flash (Google)",                free:false },
  { id:"deepseek/deepseek-chat-v3.1",                label:"DeepSeek V3.1",                            free:false },
  { id:"mistralai/mistral-large",                    label:"Mistral Large",                            free:false }
];

/* Order of preference when model is "auto". The page asks OpenRouter which
   free models are live right now, keeps the ones that match this list (by
   family), and tries them in this order. Anything not live is skipped. */
var FREE_PREFERENCE = [
  /* first choices */
  "deepseek/deepseek-chat", "nvidia/nemotron-3-ultra",
  /* then the quick ones */
  "openai/gpt-oss-120b", "meta-llama/llama-3.3-70b", "google/gemma-3-27b", "openai/gpt-oss-20b",
  "mistralai/mistral-small", "qwen/qwen3-30b", "meta-llama/llama-4-scout",
  /* then the other large ones */
  "deepseek/deepseek-r1", "qwen/qwen3-235b", "qwen/qwen3", "meta-llama/llama-4-maverick",
  "z-ai/glm-4.5", "moonshotai/kimi-k2", "google/gemma", "meta-llama/llama-3.1-8b", "openrouter/free"
];
var BIG_PATTERNS = SLOW_PATTERNS;
/* Skipped entirely when AI.speed is "fast" (huge or reasoning models = long waits) */
var SLOW_PATTERNS = /ultra|405b|235b|671b|deepseek-r1|-r1|reasoning|thinking|qwq|glm-4\.5|kimi/i;


/* ===========================================================
   2.  PLANS — prices, if they change on the website
   =========================================================== */
/* v44.75 (2 Jan 2027): the three plans of the site (plans-config.js, site.js: free, basic, unlimited) were missing here. A signed-in reader on
   Basic or Unlimited met "PLANS[S.plan] is undefined" in paintMenu while this page started, and everything after it (runKosh, paintAI) never ran.
   The five older names stay, so that a session kept from before still opens. planInfo() is the one way to read a plan: never PLANS[S.plan] bare.
   Only Free counts questions in the browser, as before; nothing is charged (demo). */
var PLANS = {
  free:          { label:"Free",          inr:"₹0",       usd:"$0",      ai:true,  products:'single', quota:3 },
  basic:         { label:"Basic",         inr:"₹85",      usd:"$1",      ai:true,  products:'all'     },
  unlimited:     { label:"Unlimited",     inr:"₹699",     usd:"$8",      ai:true,  products:'all'     },
  tiny:          { label:"Tiny",          inr:"₹85",      usd:"$1",      ai:true,  products:'single'  },
  individual:    { label:"Individual",    inr:"₹699",     usd:"$8",      ai:true,  products:'all'     },
  institutional: { label:"Institutional", inr:"₹8,499",   usd:"$100",    ai:true,  products:'all'     },
  partner:       { label:"Partner",       inr:"Custom",   usd:"Custom",  ai:true,  products:'all'     }
};
function planInfo(id){ return PLANS[id] || PLANS.free; }


/* ===========================================================
   2b. SUBJECT DISPLAY NAMES
   -----------------------------------------------------------
   A few subjects are stored in kosh-data.js under one Devanagari
   name but are shown to readers on the subject strip under the
   catalogue's canonical name. This map keeps every place that
   prints a subject name in agreement with the strip. The KEY is
   exactly the value of the `vishay` field in the data; the VALUE
   is what the reader should see. Add a line here — never rename
   the data — if another subject ever drifts.

   Note: the alias matcher (subjectWithoutRefs) still matches on
   the raw data name, so search behaviour is unchanged.
   =========================================================== */
var VISHAY_DISPLAY = {
  '\u0905\u0922\u093e\u0930\u0939 \u0939\u091c\u093e\u0930 \u0930\u0925':          // अढारह हजार रथ
    '\u0967\u096e\u0966\u0966\u0966 \u0936\u0940\u0932\u093e\u0902\u0917 \u0930\u0925', // १८००० शीलांग रथ
  '\u092e\u0930\u0923 \u090f\u0935\u0902 \u0938\u0902\u0932\u0947\u0916\u0928\u093e': // मरण एवं संलेखना
    '\u0905\u0928\u0936\u0928',                                                       // अनशन
  /* v42: Part 2 of the printed books records Vishay 5 as 'अनुयोगशैली संबंधी'; readers see the catalogue name */
  '\u0905\u0928\u0941\u092f\u094b\u0917\u0936\u0948\u0932\u0940 \u0938\u0902\u092c\u0902\u0927\u0940':    // अनुयोगशैली संबंधी
    '\u0905\u0928\u0941\u092f\u094b\u0917 \u0936\u0948\u0932\u0940'                                     // अनुयोग शैली
};
function vishayName(v){ return VISHAY_DISPLAY[v] || (window.ggBookName && ggBookName(v)) || v; }   /* v43: names of Vishays new on the site come from books/parts.js */
/* v44.7 A4c (owner 20 Nov 2026): where the page prints the name a Vishay is STORED under (books/names.js "show"), the reader
   sees it through the one display-name override, ggVishayShow in gg-arrange.js (Vishay 4: अनशन, v44.8). This is for the
   reader's eyes only. The AI is sent what it was sent before: vishayName() above in the reference header, and the stored name
   in the overview list and in the router's list (round10.js, round13.js) - so a proof the AI copies from that list is still
   found in it word for word. */
function vishayShown(name){ return window.ggVishayShow ? ggVishayShow(name) : name; }
/* v43: a sub-subject from a printed book holds its passages only once they are loaded (kosh-books.js); until then its
   counts come from the list. */
function scN(t){ return t ? (t.sc ? t.sc.length : (t.scCount || 0)) : 0; }
function grN(t){ return t ? (t.granths ? t.granths.length : (t.granthN || 0)) : 0; }


/* ===========================================================
   3.  SESSION — kept in this browser until Log out
   =========================================================== */
var S = { user:null, plan:null, ai:false, cur:"inr", method:"UPI", scope:"all", current:null,
          script:"hi", model:null, liveFree:null, hist:true };

var LS = {
  get:function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set:function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} },
  del:function(k){ try{ localStorage.removeItem(k); }catch(e){} }
};

function loadSession(){
  var s = LS.get('gg.session');
  if (s){ try{ s = JSON.parse(s); S.user = s.user; S.plan = s.plan; S.ai = !!s.ai; }catch(e){} }
  if (window.GG_OPEN && !S.user){ S.user = GG_GUEST.user; S.plan = GG_GUEST.plan; S.ai = true; }   /* v44.32: a browser that stores nothing can ask as well */
  S.script = LS.get('gg.script') || 'hi';
  /* v39.6: there is no model picker (showModelChoice:false), so a choice saved by an OLD build must not
     linger. One browser still had "deepseek/deepseek-chat-v3-0324:free" saved; OpenRouter retired that model,
     and because a saved choice skipped the paid chain, every question went to slow free engines and failed. */
  if (AI.showModelChoice){ S.model = LS.get('gg.model') || AI.model || 'auto'; }
  else { S.model = 'auto'; LS.del('gg.model'); }
  if (AI.key){
    console.error('[Kosh] A key was found inside kosh.js and is being IGNORED. Keys never go in this file: it is downloaded by every visitor. ' +
                  'Put OPENROUTER_API_KEY in .env (local) or in Vercel > Settings > Environment Variables (live), then remove it from kosh.js.');
    AI.key = '';
  }
  /* v39.2: a key kept in THIS browser (localStorage 'gg.orkey') is honoured on your own computer only
     (localhost / file). It is never part of any shipped file. On the live site it is deleted, as v39 did everywhere
     (v39 deleted it everywhere, which broke local testing that had worked in v38 - restored here). */
  var storedKey = LS.get('gg.orkey');
  if (storedKey){
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:'){
      AI.key = storedKey;
      console.info('[Kosh] Using the AI key stored in this browser (local testing only).');
    } else LS.del('gg.orkey');
  }
  S.hist = LS.get('gg.hist') !== '0';
}
function saveSession(){
  if (S.user){
    var old = null; try { old = JSON.parse(LS.get('gg.session')); } catch(e){}
    var ses = { user:S.user, plan:S.plan, ai:S.ai }; if (window.GG_OPEN) ses.guest = true; if (old && old.since) ses.since = old.since;   /* v44.1 fb1: keep `since` (gg.session shape) */
    LS.set('gg.session', JSON.stringify(ses));
  }
  else LS.del('gg.session');
}
function logOut(){
  function doLogOut(){
    if (window.ggAuth && window.ggAuth.mode === 'firebase') window.ggAuth.signOut();   /* v44.1 fb1: out of Firebase too */
    S.user = null; S.plan = null; S.ai = false; chat = [];
    LS.del('gg.session');
    var m = document.getElementById('aiMsgs'); if (m) m.innerHTML = '';
    markSignedIn(); paintAI(); paintMenu(); closeMenu();
    showProduct('general');
  }
  if (window.ggTools && typeof window.ggTools.dialog === 'function'){
    window.ggTools.dialog({ title:'Log out?', body:'You will need to sign in again to access your plan and research notes.', ok:'Log out', cancel:'Stay signed in', danger:true })
      .then(function(y){ if (y) doLogOut(); });
  } else if (confirm('Are you sure you want to log out?')){
    doLogOut();
  }
}


/* ===========================================================
   PRODUCT 1 — READ THE KOSH
   =========================================================== */
(function fillVishay(){
  var opts = '', all;
  VISHAY_LIST.forEach(function(v){
    opts += '<option value="' + v.v + '">Vishay ' + v.v + ' · ' + vishayShown(v.dev) + (v.latin ? ' · ' + v.latin : '') + ' (' + v.count + ')</option>';
  });
  all = '<option value="all">All vishays (' + KOSH.length + ')</option>';
  ['fVishay','aiVishay'].forEach(function(id){
    var el = document.getElementById(id); if (el) el.innerHTML = opts + all;
  });
})();

/* v39: an anonymous random id for this browser, so the server can rate-limit
   per visitor as well as per network address. It identifies nobody. */
function visitorId(){
  var v = LS.get('gg.vid');
  if (!v){ v = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36); LS.set('gg.vid', v); }
  return v;
}

/* Which subject is this workspace showing? Set from ?v= in the address,
   so kosh.html can send the researcher straight into one subject. */
var WS_VISHAY = (function(){
  var v = new URLSearchParams(location.search).get('v');
  return (v && /^[1-9]\d*$/.test(v)) ? +v : null;
})();

function currentSet(){
  return KOSH;   /* one workspace, every subject searchable */
}
function haystack(t){
  return [t.dev, t.no, t.vishay, t.en || '', t.fields || '',
          (t.sub || []).join(' '), t.app || '', t.hi, t.gu,
          (t.alt_names || []).map(function(a){ return a.name; }).join(' ')].join(' ').toLowerCase();   /* v43: alternate names help search; they are not separate entries */
}
function firstLine(text, n){
  var s = (text || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n).replace(/\S+$/, '') + '…' : s;
}
function scriptName(){ return 'हिन्दी'; }

function runKosh(){
  var qEl = document.getElementById('q'), fEl = document.getElementById('fField');
  var box = document.getElementById('koshResults');
  var cnt = document.getElementById('koshCount');
  if (!qEl || !box) return;                         // Read UI not present on this page
  var term  = (qEl.value || '').trim().toLowerCase();
  var field = fEl ? fEl.value : '';
  var set   = currentSet();

  // Require a search term or field filter
  if (!term && !field){
    box.innerHTML = '<div class="k-none"><p>Search by keyword, sub-subject name, or field to find relevant entries.</p></div>';
    cnt.textContent = set.length + ' sub-subjects · ' + set.reduce(function(a, t){ return a + scN(t); }, 0) + ' scriptural references';   /* v43: counted, not a fixed number */
    return;
  }

  var hits = set.filter(function(t){
    if (term  && haystack(t).indexOf(term) === -1) return false;
    if (field && (!t.tags || t.tags.indexOf(field) === -1)) return false;
    return true;
  });

  if (!hits.length){
    box.innerHTML = '<div class="k-none"><div class="r-ref">Nothing matches \u201c' + esc(term) + '\u201d</div>' +
      '<p>Try a broader word, clear the field filter, or widen to all vishays.</p></div>';
    cnt.textContent = '';
    return;
  }

  var CAP = 8;
  var showing = hits.slice(0, CAP);
  var more = hits.length > CAP ? hits.length - CAP : 0;
  cnt.textContent = hits.length + ' found \u00b7 showing ' + showing.length;

  box.innerHTML = showing.map(function(t){
    var tags = '';
    if (t.fields){
      tags += '<span class="k-tag">' + esc(t.fields) + '</span>';
      (t.sub || []).forEach(function(s){ tags += '<span class="k-tag plain">' + esc(s) + '</span>'; });
    } else {
      tags += '<span class="k-tag plain">Vishay ' + t.v + ' \u00b7 ' + esc(vishayName(t.vishay)) + '</span>';
    }
    var scLine = '';
    if (scN(t)){
      /* v44.10 A7 (A6-P1, owner: yes): this DISPLAY line no longer prints the count of stored address lines ("N granths"). It says
         "N scriptural references" and gg-find.js adds "· N granth" from the search index (ggGranthFill). The AI prompt line is untouched. */
      scLine = '<span class="k-sc" data-gn="' + esc(t.no) + '" data-gn-text="' + scN(t) + ' scriptural references · {n}">' + scN(t) + ' scriptural references</span>';
    }
    // Preview the first scriptural reference (shloka), never the parichay
    var snip = '';
    if (t.sc && t.sc.length){
      var first = t.sc.find(function(x){ return x.t === 'स्वरूप' || x.t === 'लक्षण' || x.t === 'व्याख्या'; }) || t.sc[0];
      snip = firstLine(first.s, 110);
      if (first.g && first.g.length) snip += '  [' + first.g[0] + ']';
    } else if (t.lead){   /* v43: a book sub-subject whose passages are not loaded yet: the list carries its first lines */
      snip = firstLine(t.lead.s, 110);
      if (t.lead.g) snip += '  [' + t.lead.g + ']';
    }
    return '<button class="k-card v' + t.v + '" onclick="openTopic(\'' + t.no + '\')">' +
             '<span class="k-top"><span class="k-dev">' + esc(t.dev) + '</span>' +
             '<span class="k-no">' + t.no + '</span></span>' +
             (t.dev ? '<p class="r-roman"><span class="r-lbl">Term</span>' + esc(iastTitle(t.dev)) + '</p>' : '') +
             (t.en ? '<span class="k-en"><span class="r-lbl">Meaning</span>' + esc(t.en) + '</span>' : '') +
             koshXlate(t) +
             scLine +
             (snip ? '<span class="k-snip"><span class="r-lbl">Excerpt</span>' + esc(snip) + '</span>' : '') +
             '<span class="k-tags">' + tags + '</span>' +
           '</button>';
  }).join('') + (more ? '<div class="k-more">' + more + ' more \u2014 narrow your search to see them.</div>' : '');
  if (window.ggGranthFill) ggGranthFill();   /* v44.10 A7 (A6-P1) */
}

function byNo(no){ return KOSH.filter(function(t){ return t.no === no; })[0]; }

function openTopic(no){
  var t = byNo(no); if (!t) return;
  /* v43: a sub-subject from a printed book loads its passages first (small files, this sub-subject only) */
  if (!t.sc && t.part && window.ggPassages){
    S.current = t;
    var sb0 = document.getElementById('tmScriptures');
    document.getElementById('tmNo').textContent = 'Vishay ' + t.v + ' · ' + vishayName(t.vishay) + ' · ' + t.no;
    document.getElementById('tmDev').textContent = t.dev;
    if (sb0){ sb0.innerHTML = '<span class="mini-label">Loading the scriptural references…</span>'; sb0.hidden = false; }
    openModal('topicModal');
    ggPassages(t).then(function(){ if (S.current === t) openTopic(no); })
      .catch(function(){ if (sb0) sb0.innerHTML = '<span class="mini-label">The references could not be loaded. Check the connection and open the sub-subject again.</span>'; });
    return;
  }
  S.current = t;
  if (window.ggDash) ggDash.markRead(t.no);   /* v38: feeds "Continue" and the coverage map */
  document.getElementById('tmNo').textContent  = 'Vishay ' + t.v + ' · ' + vishayName(t.vishay) + ' · ' + t.no;
  document.getElementById('tmDev').textContent = t.dev;
  var tmRomanEl = document.getElementById('tmRoman');
  if (tmRomanEl) tmRomanEl.textContent = t.dev ? iastTitle(t.dev) : '';
  document.getElementById('tmEn').textContent  = t.en || '';

  var cls = '';
  if (t.fields){
    cls += '<span class="k-tag">' + esc(t.fields) + '</span>';
    (t.sub || []).forEach(function(s){ cls += '<span class="k-tag plain">' + esc(s) + '</span>'; });
  }
  /* v43: the bracket label as printed in the contents, alternate names (not separate sub-subjects), later-volume notes */
  if (t.contents_label) cls += '<span class="k-tag plain">' + esc(t.contents_label) + '</span>';
  (t.alt_names || []).forEach(function(a){ cls += '<span class="k-tag plain">also: <span class="dev">' + esc(a.name + (a.label ? ' ' + a.label : '')) + '</span></span>'; });
  var lvn = window.ggLaterNote ? ggLaterNote(t.no) : '';
  if (lvn) cls += '<span class="k-tag plain k-later">' + esc(lvn) + '</span>';
  document.getElementById('tmClass').innerHTML = cls;

  // Scripture references section
  var scBox = document.getElementById('tmScriptures');
  if (quotable(t).length){
    /* v43: the परिचय box is AI context only - never listed here as a reference (in either data style) */
    /* v44.10 A7 (A6-P1, owner: yes): display only - the granth number comes from the search index (ggGranthFill, gg-find.js) */
    var html = '<span class="mini-label" data-gn="' + esc(t.no) + '" data-gn-text="Scriptural references — ' + quotable(t).length + ' from {n}">Scriptural references — ' + quotable(t).length + '</span>';
    // Group by vishay type
    var byType = {};
    quotable(t).forEach(function(s){ if (!byType[s.t]) byType[s.t] = []; byType[s.t].push(s); });
    Object.keys(byType).forEach(function(vt){
      html += '<div class="sc-type"><span class="sc-type-label">' + esc(window.ggTypeShow ? ggTypeShow(vt) : vt) + ' (' + byType[vt].length + ')</span>';   /* v44.3: the label comes from ggTypeShow; v44.7: स्वरूप is shown as स्वरूप */
      byType[vt].forEach(function(s){
        html += '<div class="sc-entry">';
        /* v43: a passage is never cut. A long one is folded: its first lines, and the whole text on one click. */
        /* v44.3 (A4b): arranged by the shared ggArrange (gg-arrange.js) - the stored text and granth list are not changed */
        var ar = window.ggArrange ? ggArrange(s) : { text:s.s, chips:(s.g || []).slice() };
        html += window.ggFoldHTML ? ggFoldHTML(ar.text, { cls:'sc-text' }) : '<div class="sc-text">' + esc(ar.text) + '</div>';   /* v43: real buttons both ways */
        if (s.g && s.g.length){
          html += '<div class="sc-granth">';
          s.g.forEach(function(g, gi){
            var shown = ar.chips[gi] == null ? g : ar.chips[gi], extra = shown.indexOf(g) === 0 ? shown.slice(g.length) : null;
            html += '<span class="sc-ref">' + esc(hasCleanTitle() ? (extra == null ? cleanTitle(shown) : cleanTitle(g) + extra) : shown) + '</span>'; });
          html += '</div>';
        }
        html += '</div>';
      });
      html += '</div>';
    });
    scBox.innerHTML = html;
    scBox.hidden = false;
    if (window.ggGranthFill) ggGranthFill();   /* v44.10 A7 (A6-P1) */
  } else {
    scBox.innerHTML = '';
    scBox.hidden = true;
  }

  paintTopicScript();
  document.getElementById('tmApp').hidden = !t.app;
  document.getElementById('tmApp').innerHTML = t.app
    ? '<span class="mini-label">Where research on this can contribute</span>' + esc(t.app) : '';
  document.getElementById('tmAsk').hidden = false;
  openModal('topicModal');
}
function paintTopicScript(){
  var t = S.current, par = document.getElementById('tmPar'); if (!t || !par) return;
  par.textContent = t.hi;
  var hi = document.getElementById('tmHi');
  if (hi) hi.classList.add('sel');
}
function setScript(s, fromTopic){
  S.script = 'hi';
  LS.set('gg.script', S.script);
  paintTopicScript(); paintMenu(); runKosh();
}

function askAboutTopic(){
  var t = S.current; if (!t) return;
  closeModal('topicModal');
  showProduct('special');
  paintAI();
  document.getElementById('aiIn').value = 'Explain ' + t.dev + ' (' + t.no + ') and how it bears on my field.';
  document.getElementById('aiIn').focus();
}


/* ===========================================================
   PRODUCT SWITCH — both Read and Ask are subscriber-only
   =========================================================== */
function showProduct(which){
  var gen = which === 'general';
  var pg = document.getElementById('panel-general'), ps = document.getElementById('panel-special');
  var kg = document.getElementById('ksGen'), ks = document.getElementById('ksSpe');
  if (!pg){ paintAI(); return; }                    // Ask-only page
  pg.hidden = !gen; ps.hidden = gen;
  if (kg){ kg.classList.toggle('sel', gen);  kg.setAttribute('aria-selected', gen);  }
  if (ks){ ks.classList.toggle('sel', !gen); ks.setAttribute('aria-selected', !gen); }
  if (gen) paintRead(); else paintAI();
}
function paintRead(){
  var gate = document.getElementById('readGate');
  var room = document.getElementById('readRoom');
  if (gate) gate.hidden = !!S.user;
  if (room) room.hidden = !S.user;
  if (S.user) runKosh();
}
function jumpSpecial(){
  showProduct('special');
  document.getElementById('panel-special').scrollIntoView({block:'start'});
}


/* ===========================================================
   REGISTRATION / SIGN IN
   =========================================================== */
/* v44.1 fb1 (15 Nov 2026): Firebase Auth when it loads (gg-firebase.js); the device-local code (*Local) only as the fallback */
function koshAuthOn(){ return (window.ggAuth && window.ggAuth.ready) ? window.ggAuth.ready : Promise.resolve(false); }
window.addEventListener('gg-session', function(){   /* repaint from gg.session, as loadSession() reads it */
  var s = null; try { s = JSON.parse(LS.get('gg.session')); } catch(e){}
  S.user = (s && s.user) || null; S.plan = s ? s.plan : null; S.ai = !!(s && s.ai);
  if (typeof markSignedIn === 'function') markSignedIn();
  if (typeof paintMenu === 'function') paintMenu();
  if (typeof paintAI === 'function') paintAI();
});
function submitReg(){ koshAuthOn().then(function(fb){ if (fb) submitRegFirebase(); else submitRegLocal(); }); }
function submitRegFirebase(){
  var name = val('rName'), email = val('rEmail'), pass = val('rPass');
  var err  = document.getElementById('regErr');
  if (!name)  { err.textContent = 'Enter your name.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6) { err.textContent = 'Password needs at least six characters.'; return; }
  err.textContent = '';
  var plan = document.getElementById('rPlan').value, A = window.ggAuth;
  A.signUp(name, email, pass, plan).then(function(r){
    /* this page has one dialog for both: an email that already has an account is signed in with the same password */
    return (!r.ok && r.code === 'auth/email-already-in-use') ? A.signIn(email, pass) : r;
  }).then(function(r){
    if (!r.ok){ err.textContent = r.message; return; }
    return A.mergeUser({ inst:val('rInst'), field:val('rField') }).then(function(ses){
      var rp = document.getElementById('rPass'); if (rp) rp.value = '';
      S.user = ses.user; S.ai = true;
      closeModal('regModal');
      if (plan === 'free' || ses.plan !== 'free'){ S.plan = ses.plan; markSignedIn(); paintMenu(); paintAI(); return; }   /* Free, or a plan already recorded */
      S.plan = plan; S.pendingPlan = plan;   /* kept apart: a late sign-in event repaints S.plan from gg.session ('free' until the trial) */
      document.getElementById('kpPlan').textContent = (PLANS[S.plan] || PLANS.individual).label;
      document.getElementById('kpEmail').value = email;
      kpCur(S.cur);
      openModal('koshPayModal');
    });
  });
}
function submitRegLocal(){
  var name = val('rName'), email = val('rEmail'), pass = val('rPass');
  var err  = document.getElementById('regErr');
  if (!name)  { err.textContent = 'Enter your name.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6) { err.textContent = 'Password needs at least six characters.'; return; }
  err.textContent = '';

  S.user = { name:name, email:email, inst:val('rInst'), field:val('rField') };
  S.plan = document.getElementById('rPlan').value;
  closeModal('regModal');

  if (S.plan === 'free'){
    // Free plan — read only, no AI, no payment
    S.ai = true; saveSession(); markSignedIn(); paintMenu(); paintAI();   // Free: Ask with a daily quota
    return;
  }

  // Paid plans go to payment
  document.getElementById('kpPlan').textContent = planInfo(S.plan).label;
  document.getElementById('kpEmail').value = email;
  kpCur(S.cur);
  openModal('koshPayModal');
}


/* ===========================================================
   PAYMENT — full flow, nothing charged. Completed with "Jai Jinendra".
   =========================================================== */
function kpCur(cur){
  S.cur = cur;
  var p = PLANS[S.plan] || PLANS.individual;
  document.getElementById('kpAmount').textContent = (cur === 'inr' ? p.inr : p.usd) + ' / month';
  document.getElementById('kpINR').classList.toggle('sel', cur === 'inr');
  document.getElementById('kpUSD').classList.toggle('sel', cur === 'usd');
  var methods = (cur === 'inr') ? ['UPI','Card','Netbanking','Wallet'] : ['Card','PayPal','Bank transfer'];
  document.getElementById('kpMethods').innerHTML = methods.map(function(m,i){
    return '<button class="pay-chip' + (i === 0 ? ' sel' : '') + '" onclick="kpMethod(this,\'' + m + '\')">' + m + '</button>';
  }).join('');
  kpMethodFields(methods[0]);
}
function kpMethod(el, m){
  el.parentElement.querySelectorAll('.pay-chip').forEach(function(c){ c.classList.remove('sel'); });
  el.classList.add('sel'); kpMethodFields(m);
}
function kpMethodFields(m){
  S.method = m;
  document.getElementById('kpCardWrap').hidden = (m !== 'Card');
  document.getElementById('kpUpiWrap').hidden  = (m !== 'UPI');
}
function completePay(){ koshAuthOn().then(function(fb){ if (fb) completePayFirebase(); else completePayLocal(); }); }   /* v44.1 fb1 */
function completePayFirebase(){
  var err = document.getElementById('kpErr');
  var jj  = val('kpJJ').toLowerCase().replace(/[\s\u200c]+/g,' ').trim();
  var ok  = ['jai jinendra','jay jinendra','जय जिनेन्द्र','जय जिनेंद्र','जय जिनेन्द्र।'].indexOf(jj) > -1;
  if (!/^\S+@\S+\.\S+$/.test(val('kpEmail'))){ err.textContent = 'Enter an email address for the receipt.'; return; }
  if (!ok){ err.textContent = 'Write “Jai Jinendra” to complete.'; return; }
  err.textContent = '';
  var plan = S.pendingPlan || S.plan || 'individual';
  var p = plan === 'free' ? Promise.resolve({ ok:true, session:null }) : window.ggAuth.activateTrial(plan, S.cur, val('kpEmail'));
  p.then(function(r){
    if (!r.ok){ err.textContent = r.message; return; }
    var ses = r.session || {}; S.user = ses.user || S.user; S.plan = ses.plan || plan; S.ai = true; S.pendingPlan = null;
    markSignedIn(); paintMenu();
    closeModal('koshPayModal');
    document.getElementById('dnWho').textContent =
      (S.user ? firstName(S.user.name) + ', ' : '') + (PLANS[S.plan] || PLANS.individual).label + ' plan is active.';
    openModal('doneModal');
    paintAI();
  });
}
function completePayLocal(){
  var err = document.getElementById('kpErr');
  var jj  = val('kpJJ').toLowerCase().replace(/[\s\u200c]+/g,' ').trim();
  var ok  = ['jai jinendra','jay jinendra','जय जिनेन्द्र','जय जिनेंद्र','जय जिनेन्द्र।'].indexOf(jj) > -1;
  if (!/^\S+@\S+\.\S+$/.test(val('kpEmail'))){ err.textContent = 'Enter an email address for the receipt.'; return; }
  if (!ok){ err.textContent = 'Write “Jai Jinendra” to complete.'; return; }
  err.textContent = '';
  S.ai = true; saveSession(); markSignedIn(); paintMenu();
  closeModal('koshPayModal');
  document.getElementById('dnWho').textContent =
    (S.user ? firstName(S.user.name) + ', ' : '') + planInfo(S.plan).label + ' plan is active.';
  openModal('doneModal');
  paintAI();
}

function markSignedIn(){
  var el = document.getElementById('navAuth'); if (!el) return;
  if (S.user){
    el.textContent = window.GG_OPEN ? 'My research' : firstName(S.user.name);
    el.classList.add('acct');
    el.onclick = function(){ openMenu(); return false; };
  } else {
    el.textContent = 'Sign in / Register';
    el.classList.remove('acct');
    el.onclick = function(){ if (typeof window.openAuth === 'function') openAuth('new'); return false; };
  }
}


/* ===========================================================
   ☰ MENU — account, settings, help, log out
   =========================================================== */
function openMenu(){
  paintMenu();
  document.getElementById('menu').classList.add('open');
  document.getElementById('menuBtn').setAttribute('aria-expanded','true');
  document.body.style.overflow = 'hidden';
}
function closeMenu(){
  document.getElementById('menu').classList.remove('open');
  document.getElementById('menuBtn').setAttribute('aria-expanded','false');
  document.body.style.overflow = '';
}
function toggleMenu(){
  document.getElementById('menu').classList.contains('open') ? closeMenu() : openMenu();
}

function paintMenu(){
  var acc = document.getElementById('mAccount'); if (!acc) return;
  if (S.user){
    acc.innerHTML =
      '<div class="m-name">' + esc(S.user.name) + '</div>' +
      '<div class="m-meta">' + esc(S.user.email) + '</div>' +
      '<div class="m-meta">' + planInfo(S.plan).label + ' plan</div>';
    document.getElementById('mLogout').hidden = false;
  } else {
    acc.innerHTML = '<button class="btn btn-solid btn-sm" onclick="closeMenu();openAuth(\'new\')">Sign in / Register</button>';
    document.getElementById('mLogout').hidden = true;
  }

  var ht = document.getElementById('mHistToggle'), hn = document.getElementById('mHistNote');
  if (ht) ht.textContent = 'Saving: ' + (S.hist ? 'On' : 'Off');
  if (hn) hn.textContent = S.hist ? 'Answers are kept on this device so you can return to them.' : 'Nothing is kept once you leave the page.';
  var mh = document.getElementById('mHi');
  if (mh) mh.classList.add('sel');
}


/* ===========================================================
   PRODUCT 2 — ASK THE KOSH (AI)
   Only the records that match the question are given to the model,
   so it answers strictly from the corpus.
   =========================================================== */
var chat = [];

function paintAI(){
  buildSuggestions();
  var g = document.getElementById('aiGate'), r = document.getElementById('aiRoom'); if (!g || !r) return;
  /* v44.78: the room is open to everybody; who is not signed in is asked for it when a question is put (askAI), and the question is kept */
  g.hidden = true;
  r.hidden = false;
  if (!chat.length){ greet(); if (S.ai && S.hist) histRestore(); }
  setAiScope();
}
function setAiScope(){
  /* ONE AI for the whole Kosh: every subject is always in scope. */
  S.scope = 'all';
  var refs = KOSH.reduce(function(a,t){ return a + scN(t); }, 0);
  var el = document.getElementById('aiScope');
  /* v43: every page can answer from every Part (books/names.js); a Vishay page asks its own Vishay first */
  var pv = pageVishay(), all = (window.KOSH_NAMES ? KOSH_NAMES.k : []);
  var nS = all.length || KOSH.length, nR = all.length ? all.reduce(function(a, e){ return a + (e.n || 0); }, 0) : refs;
  if (el) el.textContent = (pv ? 'This page: Vishay ' + pv + ' \u00b7 ' + vishayShown(vishayShow(pv)) + ', asked first \u00b7 ' : '') +
    'All subjects \u00b7 ' + nS + ' sub-subjects \u00b7 ' + nR.toLocaleString('en-IN') + ' references';   /* v44.14 F17 */
}
function greet(){
  ggOwnWords(push('ai', 'Jai Jinendra' + (S.user && S.user.name ? ', ' + firstName(S.user.name) : '') + '. Ask in the language of your own field. ' +
    'Every answer opens with the scriptural passage in the original Devanagari, followed by a scholarly translation and an explanation of how it connects to your research. Where the Kosh is silent, I will say so.'));
}

/* ===========================================================
   SUGGESTED QUESTIONS — built from the data, across subjects
   -----------------------------------------------------------
   These were four hardcoded Achaurya questions, which made the
   workspace look dedicated to one subject. Now they are drawn
   from whichever sub-subjects actually carry references, and
   from the research fields the Kosh itself records, so every
   subject with data is represented. Reshuffles on each visit.
   =========================================================== */
function buildSuggestions(){
  var host = document.getElementById('aiSide');
  if (!host || typeof KOSH === 'undefined') return;
  /* v43: drawn from every Part (books/names.js): one sub-subject from each Vishay that has references, a field the
     institute has recorded (Vishay 1), and an overview. A note appears only for a Vishay with no references anywhere
     (today there is none: Vishay 1 is in kosh-data.js, Vishays 2-7 in the printed Parts). */
  var byV = {}, empty = [], qs = [];
  KN.k.forEach(function(e){ (byV[e.v] = byV[e.v] || []).push(e); });
  Object.keys(byV).forEach(function(v){
    var L = byV[v].filter(function(e){ return e.n; });
    if (!L.length){ empty.push(vishayShown(vishayShow(+v))); return; }
    var e = L[Math.floor(Math.random() * L.length)];
    qs.push('What does the Kosh record under ' + e.d + ' (' + e.no + ')?');
  });
  qs.sort(function(){ return Math.random() - 0.5; });
  var fields = {};
  KOSH.forEach(function(t){ (t.sub || []).forEach(function(f){ fields[f] = 1; }); });
  var fk = Object.keys(fields).sort(function(){ return Math.random() - 0.5; });
  var pick = qs.slice(0, 3);
  if (fk[0]) pick.push('Which references bear on ' + fk[0] + '?');
  pick.push('Give an overview of the Kosh: its Vishays and how many sub-subjects each has.');
  host.innerHTML = pick.map(function(q){ return '<button class="eg" onclick="useEg(this)">' + esc(q) + '</button>'; }).join('') +
    (empty.length ? '<p class="eg-note">' + esc(empty.join(', ')) + (empty.length > 1 ? ' are' : ' is') + ' classified, but the ' +
      'references are still being entered, so the Kosh cannot quote ' + (empty.length > 1 ? 'them' : 'it') + ' yet.</p>' : '');
}

function useEg(b){
  document.getElementById('aiIn').value = b.textContent.trim();
  document.getElementById('aiIn').focus();
}

/* ===========================================================
   v43 (quality fix, 19 Oct 2026): HOW A QUESTION IS ROUTED AND WHAT THE AI READS
   -----------------------------------------------------------
   1. Every page knows every sub-subject of every Part (books/names.js); the passages of the
      chosen one are fetched only then (kosh-books.js ggPassages).
   2. A sub-subject is chosen only when the question NAMES it (its name - also in a plain Latin
      spelling like "antardvar", or in Gujarati script -, its number like 5.45, an alternate name)
      or shares real words with it. Having passages is only a tie-breaker (+2). If nothing is
      close enough, no sub-subject is sent to the AI: the reader is asked to choose (5 chips).
   3. A question about the whole Kosh or a whole Vishay (all, every, list, overview, how many,
      which fields, compare, सभी, सूची, बधा, યાદી ...) gets OVERVIEW MODE: the list of names,
      grouped by Vishay, no scripture.
   4. Reading depth: up to 30,000 characters of the chosen sub-subject per question - the whole
      परिचय, the lead passages up to 3,000 characters each, then the others by type; a long
      passage is given as its first piece plus the pieces that share most words with the question,
      always with its granth label. verifyQuotes still checks against the WHOLE stored passage.
   =========================================================== */
var KN = window.KOSH_NAMES || { vishay:[], k:[] };

/* ---------- question words that do not identify anything ---------- */
var ASK_STOP = {};
('what which does explain about tell means meaning define kosh record records please give describe fields field line ' +
 'word words short simple there with this that from into have more answer question vishay vishays subject subjects cover ' +
 'overview list all each every many much compare comparison summary summarise summarize kind kinds type types topic topics ' +
 'sub-subject sub-subjects subsubject subsubjects entries names name number numbers detail details something interesting ' +
 'is am are was were be been the an of in on to for by at as it its me my we our you your do did can could would should will ' +
 'shall may might and or not no yes these those here who whom whose how when where why also please kindly ' +
 'क्या क्यों कैसे किसे कहते होता होती बताइए बताओ समझाइए समझाओ इसका किसको विषय विषयों उप-विषय उपविषय सभी सारे ' +
 'प्रत्येक सूची सारांश कितने कितनी कौन-कौन क्या-क्या तुलना दीजिए बताएँ बताएं ' +
 'એટલે કેવી સમજાવો વિષય વિષયો બધા દરેક યાદી સારાંશ કેટલા').split(' ').forEach(function(w){ ASK_STOP[w] = 1; });
/* v43 round 10: generic words of a Hindi / Gujarati question ("kinds", "meaning", "is called") name no sub-subject */
('प्रकार प्रकारों भेद भेदों अर्थ परिभाषा मतलब कहलाता कहलाती कहलाते कहते कहा जाता जाती उसके इसके उनके किसे कितने कौनसे कौन-से बारे विषय में क्या-क्या ' +
 'પ્રકાર પ્રકારો ભેદ ભેદો અર્થ મતલબ કહેવાય કહેવામાં આવે તેના એના કોને કેટલા કયા વિશે').split(' ').forEach(function(w){ if (w) ASK_STOP[w] = 1; });

/* ---------- a plain Latin spelling and its consonant skeleton: for MATCHING ONLY, never shown ----------
   The same rules as Work/scripts/translit.py (books/names.js was made with it). */
var TR_CONS = {}, TR_VOW = {}, TR_MATRA = {};
(function(){
  var c = 'k kh g gh n ch chh j jh n t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h'.split(' ');
  for (var i = 0; i < c.length; i++) TR_CONS[0x915 + i] = c[i];
  var nk = { 0x958:'k', 0x959:'kh', 0x95A:'g', 0x95B:'z', 0x95C:'d', 0x95D:'dh', 0x95E:'f', 0x95F:'y' };
  for (var k in nk) TR_CONS[k] = nk[k];
  var v = 'a a i i u u ri li e e e ai o o o au'.split(' ');
  for (i = 0; i < v.length; i++) TR_VOW[0x905 + i] = v[i];
  var m = 'a i i u u ri ri e e e ai o o o au'.split(' ');
  for (i = 0; i < m.length; i++) TR_MATRA[0x93E + i] = m[i];
})();
function ggToDev(s){ return String(s || '').replace(/[ઁ-૯]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x180); }); }
function ggTranslit(s){
  s = ggToDev(s); var out = '', i = 0, SIGN = { 0x901:'n', 0x902:'n', 0x903:'h' };
  while (i < s.length){
    var o = s.charCodeAt(i);
    if (TR_CONS[o]){
      out += TR_CONS[o];
      var j = i + 1; if (j < s.length && s.charCodeAt(j) === 0x93C) j++;
      var n = j < s.length ? s.charCodeAt(j) : 0;
      if (TR_MATRA[n]){ out += TR_MATRA[n]; i = j + 1; continue; }
      if (n === 0x94D){ i = j + 1; continue; }
      if (TR_CONS[n] || SIGN[n] || n === 0x93C) out += 'a';
      i = j; continue;
    }
    if (TR_VOW[o]) out += TR_VOW[o];
    else if (TR_MATRA[o]) out += TR_MATRA[o];
    else if (SIGN[o]) out += SIGN[o];
    else if (o === 0x94D || o === 0x93C || o === 0x93D) {}
    else if (/[A-Za-z0-9]/.test(s[i])) out += s[i].toLowerCase();
    else out += ' ';
    i++;
  }
  return out.replace(/\s+/g, ' ').trim();
}
function ggSkel(lat){
  var s = String(lat || '').toLowerCase().replace(/[^a-z]/g, '');
  s = s.replace(/w/g, 'v').replace(/x/g, 'ks').replace(/q/g, 'k').replace(/z/g, 'j').replace(/f/g, 'p').replace(/m(?=[bp])/g, 'n');
  for (var r = 0; r < 2; r++) s = s.replace(/([bcdgjklmnprstv])h/g, '$1');
  var lead = /^[aeiou]/.test(s) ? 'a' : '';
  return lead + s.replace(/[aeiou]/g, '').replace(/(.)\1+/g, '$1');
}
function ggEdit1(a, b){   /* at most one letter different (changed, added or dropped) */
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length){
    if (a[i] === b[j]){ i++; j++; continue; }
    if (++d > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}
/* the index, prepared once: skeleton of each name (whole, and word by word) and of its alternate names */
KN.k.forEach(function(e){
  e.sk = ggSkel(e.l); e.wk = (e.l || '').split(' ').map(ggSkel).filter(function(x){ return x.length >= 3; });
  (e.a || []).forEach(function(a){ a.sk = ggSkel(a.l); });
});
KN.vishay.forEach(function(x){ x.sk = (x.l || []).map(function(l){ return ggSkel(l); }).filter(function(s){ return s.length >= 3; }); });
var KN_BY = {}; KN.k.forEach(function(e){ KN_BY[e.no] = e; });

/* the record for an index entry: the page's own record if it has one (Vishay 1-4 from kosh-data.js, or the page's Part
   list), else a record made from the index; a book record gets what is needed to fetch its passages */
function entryRec(e){
  var t = byNo(e.no);
  if (t){
    if (!t.part && e.p){ t.part = e.p; t.files = e.f; t.scCount = e.n; if (t.sc && !t.sc.length) delete t.sc; if (t.granths && !t.granths.length) delete t.granths; }
    if (!t.alt_names && e.a) t.alt_names = e.a.map(function(a){ return { name:a.n, label:a.lab || null }; });
    if (!t.contents_label && e.lab) t.contents_label = e.lab;
    return t;
  }
  t = { v:e.v, no:e.no, vishay:e.vb, dev:e.d, en:e.en || null, fields:e.fl || null, part:e.p, files:e.f, scCount:e.n,
        contents_label:e.lab || null, alt_names:(e.a || []).map(function(a){ return { name:a.n, label:a.lab || null }; }), fromIndex:true };
  KOSH.push(t);
  return t;
}
function pageVishay(){ return window.GG_BOOK_VISHAY || WS_VISHAY || null; }
function namesNo(q, no){ return !!no && new RegExp('(^|[^\\d.])' + no.replace('.', '\\.') + '(?!\\d)').test(q); }

/* ---------- ranking ---------- */
var ASK_THRESHOLD = 12;   /* below this the question does not identify a sub-subject */
/* step 5d 2 (7 Nov 2026): THE BEST-COVERING NAME. The content words of the question (3+ letters, not a question word, with a
   skeleton of 3+ letters) and, per sub-subject, which of them its name, its alternate names or its English meaning cover as
   whole words (the name itself, a word of it, the same skeleton, or one letter off for 5+ letters). Among the sub-subjects named
   in the question the one covering most distinct words goes first; ties keep the order. A name matched by ONE bare word, while
   another sub-subject's name covers a word of the question that it does not, is not a strong match: the router decides, with
   those sub-subjects added to the shortlist (ggBareName, read by round13.js). */
function ggContentToks(toks){ var out = [], seen = {}; toks.forEach(function(w){ if (ASK_STOP[w] || seen[w]) return; var k = ggSkel(ggTranslit(w)); if (k.length >= 3){ seen[w] = 1; out.push({ w:w, k:k }); } }); return out; }
function ggNameCover(e, t, ctoks){
  var dev = e.d.toLowerCase(), dw = dev.split(/\s+/), aw = [], en = (t.en || e.en || '').toLowerCase(), ew = en ? en.split(/[^\wऀ-ॿ'-]+/) : [];
  (e.a || []).forEach(function(a){ if (a.n) a.n.toLowerCase().split(/\s+/).forEach(function(x){ aw.push(x); }); });
  var cov = [], asks = (e.a || []).map(function(a){ return a.sk; });
  ctoks.forEach(function(c, i){
    var w = c.w, k = c.k;
    var hit = dev === w || dw.indexOf(w) > -1 || aw.indexOf(w) > -1 || (ew.length > 0 && ew.indexOf(w) > -1) ||
      k === e.sk || (e.wk || []).indexOf(k) > -1 || asks.indexOf(k) > -1;
    if (hit && cov.indexOf(w) < 0) cov.push(w);
    /* a compound name written as two or three words in the question (पैशुन्य पापस्थानक -> पैशुन्यपापस्थानक): all its words are covered */
    for (var L = 2; L <= 3 && i + L <= ctoks.length; L++){
      var part = ctoks.slice(i, i + L), joined = part.map(function(x){ return x.w; }).join('');
      if (joined === dev || ggSkel(ggTranslit(joined)) === e.sk || asks.indexOf(ggSkel(ggTranslit(joined))) > -1) part.forEach(function(x){ if (cov.indexOf(x.w) < 0) cov.push(x.w); });
    }
  });
  return cov;
}
function ggCoverOrder(out, ctoks){
  var pos = [], arr = [];
  out.forEach(function(x, i){ if (x.named){ pos.push(i); arr.push(x); } });
  if (arr.length > 1){
    var idx = arr.map(function(x, i){ return { x:x, i:i }; });
    idx.sort(function(a, b){ return (b.x.cov.length - a.x.cov.length) || (a.i - b.i); });
    pos.forEach(function(p, i){ out[p] = idx[i].x; });
  }
  S.bareName = null;
  var top = out[0];
  if (top && top.named && top.cov.length === 1 && ctoks.length > 1){
    var alts = out.filter(function(x){ return x !== top && x.cov.some(function(w){ return top.cov.indexOf(w) < 0; }); });
    alts.sort(function(a, b){ return (b.cov.length - a.cov.length) || (b.s - a.s); });
    if (alts.length) S.bareName = { top:top.e.no, word:top.cov[0], alts:alts.slice(0, 4).map(function(x){ return x.e.no; }) };
  }
  return out;
}
function ggBareName(){ return S.bareName || null; }
/* step 5d 1: the fall-through from the English / name match is due when the answer step ended in "fit: none" on a sub-subject
   the direct match picked (no router call), and not yet done for this question */
function ggFallThroughDue(out, how, fell){ return !!(out && out.noFit) && !fell && /^(english|name)$/.test(String(how || '')); }
var ABOUT = { 'स्वरूप':1, 'लक्षण':1, 'परिभाषा':1 }, ABOUT_RE = /स्वरूप|लक्षण|परिभाषा/;   /* v44.14 F10 */
function rank(query){
  var q = ggToDev(String(query || '')).toLowerCase(), PV = pageVishay();
  var words = q.split(/[^\wऀ-ॿ]+/).filter(function(w){ return w.length > 3 && !ASK_STOP[w]; });
  /* Latin and Gujarati words, and Devanagari words, as skeletons (single words and pairs, for "antar dvar") */
  var toks = q.split(/[^\wऀ-ॿ]+/).filter(function(w){ return w.length >= 3 && !ASK_STOP[w] && !/^\d+(\.\d+)?$/.test(w); });
  var sks = [], pairSk = {}, ENGLISH_Q = (typeof askLang === 'function') && askLang(q) === 'English';   /* real-engine round 1 */
  toks.forEach(function(w, i){
    var a = ggSkel(ggTranslit(w)); if (a.length >= 3) sks.push(a);
    if (i + 1 < toks.length){ var b = ggSkel(ggTranslit(w + toks[i + 1])); if (b.length >= 4){ sks.push(b); pairSk[b] = 1; } }   /* round 10: a pair must equal the name exactly */
  });
  var out = [], ctoks = ggContentToks(toks);   /* step 5d 2 */
  /* v44.14 F9 (ASK-P5): "लौकिक अदत्तादान" is the name लौकिकअदत्तादान (1.28): two or three neighbouring words, joined, against the whole name */
  var dws = q.split(/[^\wऀ-ॿ]+/).filter(Boolean), joined = {};
  dws.forEach(function(w, i){ for (var L = 2; L <= 3 && i + L <= dws.length; L++) joined[dws.slice(i, i + L).join('')] = dws.slice(i, i + L); });
  KN.k.forEach(function(e){
    var t = byNo(e.no) || {}, s = 0, named = false, fuzzy = false;   /* real-engine round 1: fuzzy = one letter off a Latin spelling only */
    var dev = e.d.toLowerCase();
    if (q.indexOf(dev) > -1){ s += 60 + Math.min(15, dev.length >> 1); named = true; }   /* a longer name found in the question wins over a shorter one inside it */
    else if (joined[dev]){ s += 60 + Math.min(15, dev.length >> 1); named = true; }   /* v44.14 F9 */
    if (namesNo(q, e.no)){ s += 60; named = true; }   /* v44.16 (see the end of rank): a number is exact - "आचार्य 5.45" is 5.45, not अचौर्य (1.1), whose name only sounds like a word of the question */
    (e.a || []).forEach(function(a){ if (a.n && q.indexOf(a.n.toLowerCase()) > -1){ s += 50; named = true; } });
    var en = (t.en || e.en || '').toLowerCase();
    if (en && q.indexOf(en) > -1){ s += 25; named = true; }
    /* the plain Latin spelling: whole-name skeleton equal, one letter off, or a whole word of the name */
    var exactNamed = named;   /* real-engine round 4: named by Devanagari, number, alias or English meaning - not by a Latin skeleton alone */
    sks.forEach(function(k){
      if (k === e.sk || (e.a || []).some(function(a){ return a.sk === k; })){ s += 60; named = true; return; }
      if (k.length >= 5 && !pairSk[k] && ggEdit1(k, e.sk)){ s += 45; fuzzy = true; return; }
      /* a name that begins with the word (13), has it as a whole word (12) or ends with it (11) */
      if (k.length >= 4){ if (e.sk.length > k.length && e.sk.indexOf(k) === 0) s += 13; else if (e.wk.indexOf(k) > -1) s += 12; else if (e.sk.length > k.length && e.sk.slice(-k.length) === k) s += 11; }
    });
    var hay = (t.dev ? haystack(t) : (e.d + ' ' + (e.en || '') + ' ' + (e.fl || ''))).toLowerCase();
    words.forEach(function(w){
      if (dev.indexOf(w) > -1)                                    s += 12;
      if (en.indexOf(w) > -1)                                     s += 9;
      if ((t.sub || []).join(' ').toLowerCase().indexOf(w) > -1)  s += 12;   /* a recorded sub-field identifies like a name word */
      if ((t.fields || e.fl || '').toLowerCase().indexOf(w) > -1) s += 10;
      if ((t.app || '').toLowerCase().indexOf(w) > -1)            s += 4;
      if (hay.indexOf(w) > -1)                                    s += 2;
    });
    if (!s) return;
    var raw = s, cov = ggNameCover(e, t, ctoks);   /* step 5d 2 */
    if (joined[dev]) joined[dev].forEach(function(w){ if (cov.indexOf(w) < 0) cov.push(w); });   /* v44.14 F9: the joined name covers each of its words */
    if (PV && e.v === PV) s += 15;                 /* this page's Vishay first; any Vishay can still be chosen */
    if (e.n || (t.sc && t.sc.length)) s += 2;      /* having passages only breaks ties */
    if (fuzzy && !named && !ENGLISH_Q) named = true;   /* real-engine round 1: "permission" is not परमज्ञान - in an English question a one-letter-off spelling scores but does not name */
    out.push({ e:e, s:s, raw:raw, named:named, fuzzy:fuzzy && !named, latin:named && !exactNamed, cov:cov });   /* real-engine round 4: latin = a name by Latin skeleton only */
  });
  /* v44.14 F10 (ASK-P6): स्वरूप, लक्षण, परिभाषा ask ABOUT a sub-subject. When the question names another one, a sub-subject that matched
     by such a word alone (1.37 स्वरूपअचौर्य, 5.76 लक्षण) is not a match */
  if (ABOUT_RE.test(q)){
    var q2 = dws.filter(function(w){ return !ABOUT[w]; }), other = out.some(function(x){ var d = x.e.d.toLowerCase(); return !ABOUT[d] && (x.named || (x.raw >= ASK_THRESHOLD && q2.some(function(w){ return w.length > 3 && !ASK_STOP[w] && d.indexOf(w) > -1; }))); });
    if (other) out = out.filter(function(x){
      var d = x.e.d.toLowerCase(); if (ABOUT[d]) return false;
      if (joined[d] || namesNo(q, x.e.no) || !/^(स्वरूप|लक्षण)|(स्वरूप|लक्षण)$/.test(d)) return true;
      return q.indexOf(d) > -1 || q2.some(function(w){ return w.length > 3 && !ASK_STOP[w] && d.indexOf(w) > -1 && x.named; });
    });
  }
  out.sort(function(a, b){ return b.s - a.s || (a.e.v === PV ? -1 : 0) - (b.e.v === PV ? -1 : 0); });
  out = ggCoverOrder(out, ctoks);   /* step 5d 2 */
  var byNum = out.filter(function(x){ return namesNo(q, x.e.no); });   /* v44.16: the sub-subjects named by number go first, and nothing else is then in doubt */
  if (byNum.length){ S.bareName = null; out = byNum.concat(out.filter(function(x){ return byNum.indexOf(x) < 0; })); }
  return out;
}
/* the confident matches, best first, as records (records are made for them from the index when needed) */
function retrieve(query, n){
  var all = rank(query);
  S.rankAll = all.slice(0, 12);
  return all.filter(function(x){ return x.named || x.raw >= ASK_THRESHOLD; }).slice(0, n || 3).map(function(x){ return entryRec(x.e); });
}

/* ---------- overview mode ---------- */
var OVERVIEW_RE = new RegExp([
  '\\boverview\\b', '\\bsummar(y|ies|ise|ize)\\b', '\\blist\\b', '\\bhow\\s+many\\b', '\\bwhich\\s+fields\\b', '\\bcompar(e|ison)\\b',
  '\\b(all|each|every)\\b[^.?!]{0,40}\\b(sub-?subjects?|subjects?|topics?|fields?|entries|terms|names|vishays?|kosh)\\b',
  '\\bwhat\\s+is\\s+in\\s+(this|the)\\s+(vishay|subject|kosh)\\b', '\\bwhat\\s+(does|do)\\s+(this|the)\\s+(vishay|subject|kosh)\\s+(cover|contain|include|hold|comprise|consist)', '\\bindex\\b',   /* step 5d 3: "what does the Kosh say about X" is a question about X */
  '(सभी|सारे|प्रत्येक|हर)\\s*[^।?]{0,25}(विषय|क्षेत्र|नाम)', 'सूची', 'सारांश', 'कितने', 'कितनी', 'कौन-?\\s?कौन', 'क्या-?\\s?क्या', 'तुलना',
  '(બધા|બધાં|દરેક)\\s*[^?]{0,25}(વિષય|ક્ષેત્ર|નામ)', 'યાદી', 'સારાંશ', 'કેટલા', 'કેટલી', 'કયા\\s*કયા', 'શું\\s*શું', 'સરખામણી'
].join('|'), 'i');
/* which Vishay does the question name? its number ("vishay 7"), "this vishay" (the page's), or one of its names */
function namedVishay(q){
  var ql = ggToDev(q).toLowerCase(), vm = vishayMention(q);
  if (vm.vs.length === 1) return vm.vs[0];
  if (vm.vs.length > 1 || vm.all) return null;   /* several Vishays, or all: not one */
  if (/\bthis\s+(vishay|subject)\b|इस\s*विषय|आ\s*विषय|આ\s*વિષય/i.test(q)) return pageVishay();
  var hit = null, sks = ql.split(/[^\wऀ-ॿ]+/).filter(Boolean).map(function(w){ return ggSkel(ggTranslit(w)); });
  for (var i = 0, n0 = sks.length; i + 1 < n0; i++) sks.push(sks[i] + sks[i + 1]);
  KN.vishay.forEach(function(x){
    if (x.names.some(function(nm){ return nm.length > 2 && ql.indexOf(nm.toLowerCase()) > -1; }) ||
        x.sk.some(function(k){ return k.length >= 4 && sks.indexOf(k) > -1; })) hit = x.v;
  });
  return hit;
}
/* overview or not: an overview word and no sub-subject named (a Vishay's own name may be named) */
/* round 6 (23 Oct 2026): words that really ask for an overview, a list, a count or a comparison */
var STRONG_OV_RE = /\boverview\b|\bsummar(y|ies|ise|ize)\b|\blist\b|\bhow\s+many\b|\bcompar(e|ison)\b|\b(all|each|every)\b[^.?!]{0,40}\b(sub-?subjects?|topics?|entries|vishays?)\b|सूची|सारांश|कितने|कितनी|तुलना|यादी|યાદી|સારાંશ|કેટલા|કેટલી|સરખામણી/i;
function overviewScope(q, refs){
  if (!OVERVIEW_RE.test(q)) return null;
  /* round 6: a question that names a sub-subject by its number ("What does the Kosh record under अदत्तादानपापस्थानक
     (2.1)?") is about that sub-subject - even though it starts "What does the Kosh" and the name contains a Vishay's
     name (पापस्थानक) - unless it really asks for an overview, a list, a count or a comparison */
  if (/(^|[^\d.])\d{1,2}\.\d{1,3}(?![\d.])/.test(ggDigits(String(q || ''))) && !STRONG_OV_RE.test(q)) return null;
  /* v44.14 F8 (ASK-P4): "अठारह पापस्थानक कौन-कौन से हैं?" - when the only overview word is कौन-कौन / क्या-क्या / कितने (or its Gujarati), the
     Kosh, a Vishay or its sub-subjects are not mentioned, and a sub-subject bears exactly the name asked about, it is that sub-subject's
     question (2.21 पापस्थानक), not a list of its Vishay's names */
  var WHICH = /कौन-?\s?कौन|क्या-?\s?क्या|कितने|कितनी|કયા\s*કયા|શું\s*શું|કેટલા|કેટલી/g;
  if (!OVERVIEW_RE.test(q.replace(WHICH, ' ')) && !/kosh|कोश|કોશ|vishay|विषय|વિષય/i.test(q) && (S.rankAll || []).some(function(x){ return x.named && !x.latin && !x.fuzzy; })) return null;
  var v = namedVishay(q);
  var named = (S.rankAll || []).filter(function(x){ return x.named; }).map(function(x){ return x.e; });
  var vx = v ? KN.vishay.filter(function(x){ return x.v === v; })[0] : null;
  named = named.filter(function(e){ return !vx || vx.names.indexOf(e.d) < 0; });   /* "अपरिग्रह के सभी उप-विषय": the Vishay, not 6.3 */
  var fam = named.filter(function(e){ return !named.some(function(o){ return o !== e && o.d.length < e.d.length && e.d.indexOf(o.d) > -1; }); });   /* round 10: one name per family */
  if (fam.length > 4 && /\bcompar|तुलना|સરખામણી/i.test(q)) return { v:null, nos:named.slice(0, 6).map(function(e){ return e.no; }) };
  if (named.length >= 2 && /\bcompar|तुलना|સરખામણી/i.test(q)) return null;
  if (named.length && !v) return null;
  if (!v && !/kosh|कोश|કોશ|vishay|विषय|વિષય|\b(?:all|every|each)\b|सभी|सारे|प्रत्येक|બધા|બધાં|દરેક|sub-?subjects?|उप-?विषय|પેટા|overview|\blist\b|सूची|यादी|યાદી|how many\b[^?]{0,30}\b(?:topics?|entries|references|subjects?|passages|granths?)\b/i.test(q)) return null;   /* round 10: "how many kinds of theft" is a question, not an overview of the whole Kosh; v44.20: nor is "how many kinds of trees" */
  /* v44.49: "list", "all" or "each" alone say nothing about the Kosh ("write a program that sorts a list"): what is to be listed must be named, or the message is only that ("list all") */
  if (!v && !/kosh|कोश|કોશ|vishay|विषय|વિષય|sub-?subjects?|પેટા|overview|\b(?:topics?|subjects?|fields?|entries|references|passages|granths?|everything|contents?)\b|ग्रंथ|ગ્રંથ|सब कुछ|બધું/i.test(q) && String(q).trim().split(/\s+/).length > 4) return null;
  return { v:v || null };
}
function byNumber(a, b){ var x = a.no.split('.'), y = b.no.split('.'); return (+x[0] - +y[0]) || (+x[1] - +y[1]); }
function vishayShow(v){ var x = KN.vishay.filter(function(y){ return y.v === v; })[0]; return x ? x.show : ''; }
/* v44.7 A4c: shown = true gives the text for the READER (the Vishay name through the display override); without it the text
   is the one sent to the AI and kept in the history, unchanged. */
function overviewLabel(ov, shown){
  if (ov.nos) return 'sub-subjects ' + ov.nos.join(', ');
  if (ov.vs) return 'Vishays ' + ov.vs.join(', ');
  return ov.v ? 'Vishay ' + ov.v + ' · ' + (shown ? vishayShown(vishayShow(ov.v)) : vishayShow(ov.v)) : 'the whole Kosh';
}
function overviewList(ov, shown){
  var list = KN.k.filter(function(e){ return inScope(ov, e); });
  var vs = []; list.forEach(function(e){ if (vs.indexOf(e.v) < 0) vs.push(e.v); });
  return vs.sort(function(a, b){ return a - b; }).map(function(v){
    var L = list.filter(function(e){ return e.v === v; }).sort(byNumber);
    var refs = L.reduce(function(a, e){ return a + (e.n || 0); }, 0);
    return 'VISHAY ' + v + ' — ' + (shown ? vishayShown(vishayShow(v)) : vishayShow(v)) + ' — ' + L.length + ' sub-subjects, ' + refs + ' scriptural references' +
      (L.some(function(e){ return e.en; }) ? '' : ' (no English names or fields recorded yet)') + ':\n' +
      L.map(function(e){
        var t = byNo(e.no) || {};
        return e.no + ' ' + e.d + (e.lab ? ' ' + e.lab : '') + ((t.en || e.en) ? ' — ' + (t.en || e.en) : '') + ((t.fields || e.fl) ? ' — ' + (t.fields || e.fl) : '');
      }).join('\n');
  }).join('\n\n');
}
function addOverviewNote(box, ov){
  if (!box) return;
  var p = document.createElement('p'); p.className = 'm-verify';
  p.textContent = 'Overview of ' + overviewLabel(ov, true) + ', built from the list of sub-subject names' +
    (KN.k.some(function(e){ return inScope(ov, e) && e.fl; }) ? ' and the fields the institute has recorded' : '') +
    '. No passage is quoted in an overview; name a sub-subject to see its passages.';
  var body = box.querySelector('.m-body');
  if (body && body.parentNode) body.parentNode.insertBefore(p, body.nextSibling); else box.appendChild(p);
}

/* ---------- the language of the question ---------- */
function askLang(q, t){
  var s = String(q || '');
  if (t && t.dev) s = s.split(t.dev).join(' ');
  var gu = (s.match(/[઀-૿]/g) || []).length, de = (s.match(/[ऀ-ॿ]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length;
  return gu ? 'Gujarati' : (la > de ? 'English' : (de ? 'Hindi' : ''));
}

/* ---------- reading depth: what of the chosen sub-subject the AI reads ---------- */
var CTX_BUDGET = 30000, LEAD_MAX = 3000, PIECE = 1500;
function sharedWords(text, q){
  var low = String(text).toLowerCase(), n = 0;
  String(q || '').toLowerCase().split(/[^\wऀ-ॿ઀-૿]+/).forEach(function(w){ if (w.length > 2 && !ASK_STOP[w] && low.indexOf(w) > -1) n++; });
  return n;
}
/* real-engine round 7 (1 Nov 2026): the concepts behind the question, from the understand step ("water-bodied beings (apkāya)"),
   as Latin skeletons: the term in brackets, and the bracketed aliases of the everyday lists (books/everyday.js) of the chosen
   sub-subjects whose phrase shares a word with the concept. A passage or a proof names a concept when the skeleton of a word of
   its transliteration carries one of them (Devanagari, Gujarati, Hindi and Latin spellings all go through ggTranslit + ggSkel). */
function ggConceptSkels(){
  var rt = S.route, out = [], seen = {};
  if (!rt || !rt.concepts || !rt.concepts.length) return out;
  function add(term){ String(term || '').split(/[,;\/]/).forEach(function(w){ var k = ggSkel(ggTranslit(String(w).normalize('NFD').replace(/[̀-ͯ]/g, ''))); if (k.length >= 3 && !seen[k]){ seen[k] = 1; out.push(k); } else if (k.length && k.length < 3 && !seen['=' + k]){ seen['=' + k] = 1; out.push('=' + k); } }); }   /* step 4c 1: a skeleton of 1 or 2 letters counts only as a whole word ("=ag") */
  var EV = (window.KOSH_EVERYDAY && KOSH_EVERYDAY.k) || {}, phrases = [];
  (rt.subs || []).forEach(function(no){ var y = EV[no]; if (y) phrases = phrases.concat(y.ph || [], y.pr || [], y.br ? [y.br] : []);
    var e = (typeof KN_BY !== 'undefined') && KN_BY[no]; if (e){ [e.sk].concat(e.wk || [], (e.a || []).map(function(a){ return a.sk; })).forEach(function(k){ if (k && k.length >= 3 && !seen[k]){ seen[k] = 1; out.push(k); } }); } });   /* the sub-subject's own name is the principle */
  (rt.forms || []).forEach(function(f){ (Array.isArray(f) ? f : []).forEach(add); });   /* verse search step 2: the router's spelling forms */
  rt.concepts.forEach(function(c){
    c = String(c);
    (c.match(/\(([^)]+)\)/g) || []).forEach(function(x){ add(x.slice(1, -1)); });
    var words = c.replace(/\([^)]*\)/g, ' ').toLowerCase().split(/[^a-z]+/).filter(function(w){ return w.length >= 4 && !ASK_STOP[w]; });
    phrases.forEach(function(ph){ var low = String(ph).toLowerCase(); if (!words.some(function(w){ return low.indexOf(w) > -1; })) return; (low.match(/\(([^)]+)\)/g) || []).forEach(function(x){ var inner = x.slice(1, -1); if (inner.split(/[,;\/]/).length >= 3) return; add(inner); }); });   /* step 4c 1: a bracket of 3+ items lists kinds (prithvi, ap, teu …), not spellings of the concept - left out */
  });
  return out;
}
function ggSkelNear(w, k){   /* the word skeleton carries the concept skeleton, or (6+ letters) is one letter off it or off a part of it */
  if (w.indexOf(k) > -1) return true;
  if (k.length < 6 || w.length < 5) return false;
  for (var L = k.length - 1; L <= k.length + 1; L++) for (var i = 0; i + L <= w.length; i++) if (ggEdit1(w.substr(i, L), k)) return true;
  return false;
}
function ggConceptHits(text, CSK){
  if (!CSK || !CSK.length) return 0;
  var words = ggTranslit(String(text || '')).split(' ').map(ggSkel).filter(Boolean), joined = ' ' + words.join(' ') + ' ', hits = 0;
  CSK.forEach(function(k){ if (k.charAt(0) === '='){ if (words.indexOf(k.slice(1)) > -1) hits++; return; } if (joined.indexOf(k) > -1 || words.some(function(w){ return ggSkelNear(w, k); })) hits++; });   /* step 4c 1: "=xx" only as a whole word */
  return hits;
}
function ggTermFits(term, proofs, CSK){   /* the engine's own "term": copied from a proof, and its skeleton belongs to a concept */
  term = String(term || '').trim(); if (!term || !CSK.length) return false;
  var h = HN(term); if (h.length < 2 || !proofs.some(function(x){ return HN(x.quote).indexOf(h) > -1; })) return false;
  var ts = ggSkel(ggTranslit(term)); if (ts.length < 3) return false;
  return CSK.some(function(k){ if (k.charAt(0) === '=') return ts === k.slice(1); return k.indexOf(ts) > -1 || ts.indexOf(k) > -1 || ggEdit1(ts, k); });   /* step 4c 1 */
}
function ggDispText(s){ return String(s == null ? '' : s).replace(/⟦[^⟧]*⟧/g, ''); }   /* real-engine round 7: decoder markers are never shown */
/* verse search step 2 (5 Nov 2026): for a question with no direct name / number / code match - the understand step chose the
   sub-subject, flagged analogy or found nothing - the concepts' spelling forms are searched over every reference of the Kosh
   (verse-norm.js + books/verse-index.js, loaded on demand only here), the top 12 grouped by sub-subject and sent to the answer
   engine beside the chosen sub-subject's text. Direct matches keep the old path untouched. */
var VERSE_N = 12, VERSE_PIECE = 1500;
function ggVerseLoad(){
  if (window.ggVerse && window.KOSH_VERSE_INDEX) return Promise.resolve(true);
  if (S.verseLoading) return S.verseLoading;
  function one(src){ return new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src + ((window.KOSH_BOOKS && KOSH_BOOKS.stamp) ? '?v=' + KOSH_BOOKS.stamp : ''); s.onload = function(){ res(true); }; s.onerror = function(){ rej(new Error(src + ' missing')); }; document.head.appendChild(s); }); }
  S.verseLoading = (window.ggVerse ? Promise.resolve(true) : one('verse-norm.js')).then(function(){ return window.KOSH_VERSE_INDEX ? true : one('books/verse-index.js'); }).catch(function(e){ console.warn('[Kosh] verse search not available', e); return false; });
  return S.verseLoading;
}
function ggVerseConcepts(rt){   /* the router's spelling forms per concept, plus the bracketed terms */
  var out = [];
  (rt.concepts || []).forEach(function(c, i){
    var forms = (rt.forms && Array.isArray(rt.forms[i])) ? rt.forms[i].map(String) : [];
    (String(c).match(/\(([^)]+)\)/g) || []).forEach(function(x){ x.slice(1, -1).split(/[,;\/]/).forEach(function(w){ if (w.trim()) forms.push(w.trim()); }); });
    if (forms.length) out.push(forms);
  });
  return out;
}
async function ggVerseHits(rt){
  var concepts = ggVerseConcepts(rt); if (!concepts.length) return [];
  if (!(await ggVerseLoad())) return [];
  var sub0 = (rt.refs || [])[0], subName = sub0 ? ((sub0.dev || '') + ' ' + (sub0.vishay || '')).trim() : '';   /* step 4b 3: the chosen sub-subject's name words */
  var t0 = Date.now(), hits = ggVerse.verseSearch(concepts, KOSH_VERSE_INDEX, VERSE_N, subName), out = [], seen = {};
  /* v44.16 hybrid search: the passages nearest in MEANING to the question as the understand step restated it, joined with those that name its concepts */
  var mean = window.ggMeaning ? await ggMeaning([rt.restated || S.askQ].concat(rt.concepts || []).join('. ')) : null;
  if (mean){ var ig = hits.ignored, en0 = hits.english; hits = ggFuse(hits, mean.hits.map(function(x){ return { no:x.no, i:x.i, score:x.s, hits:[] }; }), VERSE_N, 3); hits.ignored = ig; hits.english = en0; rt.meaning = true; }
  var ts = []; hits.forEach(function(h){ if (seen[h.no]) return; seen[h.no] = 1; var t = KN_BY[h.no] ? entryRec(KN_BY[h.no]) : byNo(h.no); if (t) ts.push(t); });
  try { if (window.ggEnsurePassages) await ggEnsurePassages(ts); } catch(e){}
  hits.forEach(function(h){ var t = byNo(h.no), s = t && t.sc && t.sc[h.i]; if (s && s.t === 'परिचय') return; if (!s || typeof s.s !== 'string') return; out.push({ no:h.no, i:h.i, dev:t.dev, type:s.t, g:(s.g && s.g.length) ? s.g.join('; ') : '', text:s.s, keys:h.hits.map(function(x){ return x.key; }), score:h.score }); });
  rt.verseMs = Date.now() - t0; rt.verses = out.map(function(v){ return v.no + '#' + v.i + ' ' + v.keys.join(','); });
  rt.verseIgnored = (hits.ignored || []).map(function(x){ return (rt.concepts || [])[x.concept] + (x.echo ? ' (echoes the chosen sub-subject\'s own name)' : x.empty ? ' (only English forms - nothing to search)' : ' (' + x.share + '% of all references)'); });   /* step 4 D; step 4b 3 */
  rt.verseEnglish = hits.english || [];   /* step 4b 2: English forms left out of the search */
  return out;
}
/* the block for the answer instructions: each verse cut to the piece that names a concept; every piece a unit for the proof check */
function ggVerseBlock(units, CSK, cap){   /* v44.16: cap = the most letters it may take (0 = no cap) */
  var V = S.verseHits || []; if (!V.length) return '';
  var p = '\n=== VERSES FOUND ACROSS THE KOSH (a search over all ' + ((window.KOSH_VERSE_INDEX && KOSH_VERSE_INDEX.n) || 11042) + ' references for the concepts behind the question; grouped by sub-subject) ===\n' +
          'Some of these may be FALSE HITS - the same letters in another sense (आउ = life-span in आउक्खय, not water; जल named as a danger beside tigers and fire, not water-bodied beings). Use only the verses that really speak of the concept asked about and leave the others unused. If only one verse fits, say so plainly in one sentence in "direct" and give only that point. Never add a claim, exception or condition the quoted text does not state.\n';
  if (V[0].quoted) p = '\n=== THE PASSAGE THE READER QUOTED (found word for word in the Kosh; the question is about this passage first) ===\n';   /* v44.16 */
  var last = '';
  V.forEach(function(v){
    var txt = v.text;
    if (txt.length > VERSE_PIECE && !v.quoted){ var ps = passageParts(txt, VERSE_PIECE), best = ps[0], bh = -1; ps.forEach(function(pc){ var h = ggConceptHits(pc, CSK); if (h > bh){ bh = h; best = pc; } }); txt = best; }
    if (cap && p.length + txt.length > cap) return;
    if (v.no !== last){ p += '\nSUB-SUBJECT ' + v.no + ' ' + v.dev + '\n'; last = v.no; }
    p += '  [' + v.no + ' ' + (v.g || v.type) + '] ' + txt + '\n';
    units.push({ kind:'verse', no:v.no, label:v.no + ' ' + (v.g || v.type), type:v.type, text:txt });
  });
  return p;
}
/* v44.16 (owner's decision, 30 Dec 2026): a question that names or compares SEVERAL sub-subjects (2 to 4) is answered from all of them;
   every other question still gets one. The room is shared out; each piece of text keeps the number of its sub-subject. */
function contextBlock(list){
  var units = window.GG_SENT_UNITS = [];   /* exactly the Kosh text sent: the proofs of an answer must be found in it */
  /* the verses found across the Kosh come off the top (at most a quarter with several sub-subjects), so that they never crowd out the sub-subjects themselves */
  var vUnits = [], vBlock = ggVerseBlock(vUnits, ggConceptSkels(), Math.floor((window.GG_CTX_NOW || CTX_BUDGET) / (list.length > 1 ? 4 : 2)));   /* v44.21: half at most with one sub-subject */
  return list.map(function(t, tn){
    var budget = Math.floor(((window.GG_CTX_NOW || CTX_BUDGET) - vBlock.length) / list.length), q = S.askQ || '', u0 = units.length;
    var p = 'REFERENCE ' + t.no + ' — ' + t.dev + ' (Vishay ' + t.v + ': ' + vishayName(t.vishay) + ')\n';
    if (t.contents_label) p += 'Label in the contents: ' + t.contents_label + '\n';
    if ((t.alt_names || []).length) p += 'Also called: ' + t.alt_names.map(function(a){ return a.name + (a.label ? ' ' + a.label : ''); }).join(', ') + '\n';
    if (t.en)     p += 'English name: ' + t.en + '\n';
    if (t.fields) p += 'Fields: ' + t.fields + '\n';
    if (t.sub && t.sub.length) p += 'Sub-fields: ' + t.sub.join(', ') + '\n';
    if (t.app)    p += 'Application note: ' + t.app + '\n';
    var pt = parichayText(t);
    if (pt){ p += '\nPARICHAY (the institute\'s own description of this sub-subject: the main source):\n' + pt.hi + '\n'; units.push({ kind:'parichay', label:'परिचय', text:pt.hi }); }
    budget -= p.length;
    var qs = quotable(t), total = 0, sent = 0;
    qs.forEach(function(s){ total += s.s.length; });
    if (!qs.length){
      p += '\nPASSAGES: none recorded for this sub-subject.\n';
    } else {
      var lead = leadPassages(t), RANK = { 'स्वरूप':0, 'लक्षण':1, 'सान्वर्थलक्षण':1, 'व्याख्या':2, 'विकल्पवाची':3, 'पर्यायवाची':4, 'व्युत्पत्तिअर्थ':5 };
      var rest = qs.map(function(s, i){ return { s:s, i:i }; }).filter(function(x){ return lead.indexOf(x.s) < 0; });
      rest.sort(function(a, b){ var ra = RANK.hasOwnProperty(a.s.t) ? RANK[a.s.t] : 2.5, rb = RANK.hasOwnProperty(b.s.t) ? RANK[b.s.t] : 2.5; return ra - rb || a.i - b.i; });
      var CSK = ggConceptSkels();   /* real-engine round 7: the passages that name the concepts behind the question go first */
      /* v43 depth round: on an "Explain in more detail" pass, the pieces already used as proof are left out */
      var usedQ = (S.moreMode && S.moreMode.quotes) || [], usedOut = 0;
      function usedIn(pc){ var h = HN(pc); return usedQ.some(function(u){ return h.indexOf(u) > -1; }); }
      var plan = lead.concat(rest.map(function(x){ return x.s; })).map(function(s, n){
        var ps = s.s.length > LEAD_MAX ? passageParts(s.s, PIECE) : [s.s];
        if (usedQ.length){ var left = ps.filter(function(pc){ return !usedIn(pc); }); usedOut += ps.length - left.length; ps = left; }
        return { s:s, lead:n < lead.length, ps:ps, keep:[], gr:(s.g && s.g.length) ? s.g.join('; ') : '' };
      }).filter(function(x){ return x.ps.length; });
      if (CSK.length){ plan.forEach(function(x, i){ x.ch = ggConceptHits(x.s.s, CSK); x.i0 = i; }); plan.sort(function(a, b){ return b.ch - a.ch || a.i0 - b.i0; }); }
      /* v44.18: the passages of this sub-subject that the search finds nearest to the question go first, best first (api/_search.js; learned, no rule about
         words here). Without the search the order above stands. */
      var bestP = (S.mean && S.mean.within && S.mean.within[t.no]) || [];
      if (bestP.length){ plan.forEach(function(x, i){ var r = bestP.indexOf((t.sc || []).indexOf(x.s)); x.r = r < 0 ? 1e6 + i : r; }); plan.sort(function(a, b){ return a.r - b.r; }); }
      /* v44.21: the passages the reader sees above the answer (स्वरूप first) are always among the first sent: after the best three, never crowded out */
      if (lead.length && plan.length > 3){ var L0 = plan.filter(function(x, i){ return x.lead && i > 2; }); if (L0.length){ plan = plan.filter(function(x){ return L0.indexOf(x) < 0; }); plan.splice.apply(plan, [3 - Math.min(L0.length, 2), 0].concat(L0)); } }
      var over = 90;   /* type, markers, label line */
      /* pass 1: each passage whole (if 3,000 or less), or its first piece plus the best pieces up to 3,000 */
      plan.forEach(function(x){
        if (budget < 300 + x.gr.length) return;
        var room = Math.min(LEAD_MAX, budget - x.gr.length - over), used = 0;
        if (x.ps.length === 1){ if (x.ps[0].length <= room){ x.keep = [0]; used = x.ps[0].length; } }
        else {
          if (x.ps[0].length <= room){ x.keep = [0]; used = x.ps[0].length; }
          x.ps.map(function(pc, i){ return { i:i, n:sharedWords(pc, q) + 3 * ggConceptHits(pc, CSK) }; }).filter(function(c){ return c.i > 0; })
            .sort(function(a, b){ return b.n - a.n || a.i - b.i; })
            .forEach(function(c){ if (x.keep.length && used + x.ps[c.i].length <= room){ x.keep.push(c.i); used += x.ps[c.i].length; } });
        }
        if (x.keep.length) budget -= used + x.gr.length + over;
      });
      /* pass 2: room left - more pieces of the long passages, best matching first, in plan order */
      plan.forEach(function(x){
        if (x.ps.length < 2 || !x.keep.length) return;
        x.ps.map(function(pc, i){ return { i:i, n:sharedWords(pc, q) + 3 * ggConceptHits(pc, CSK) }; }).filter(function(c){ return x.keep.indexOf(c.i) < 0; })
          .sort(function(a, b){ return b.n - a.n || a.i - b.i; })
          .forEach(function(c){ if (x.ps[c.i].length + 8 <= budget){ x.keep.push(c.i); budget -= x.ps[c.i].length + 8; } });
      });
      p += '\nPASSAGES (' + qs.length + ' in all, from ' + (t.granths || []).length + ' granths; the ones marked are already shown to the reader above your answer' + (CSK.length ? '; those that name the concepts behind the question come first' : '') + '):\n';
      var omitted = [];
      plan.forEach(function(x){
        if (!x.keep.length){ omitted.push(x); return; }
        x.keep.sort(function(a, b){ return a - b; });
        var body = x.keep.map(function(i){ return x.ps[i]; }).join(' … ');
        x.keep.forEach(function(i){ sent += x.ps[i].length; units.push({ kind:'passage', label:x.gr || x.s.t, type:x.s.t, text:x.ps[i] }); });
        var note = x.ps.length > 1 ? '(one passage of ' + x.s.s.length + ' letters; pieces ' + x.keep.map(function(i){ return i + 1; }).join(', ') + ' of ' + x.ps.length + ' given) ' : '';
        p += '  [' + x.s.t + ']' + (x.lead ? ' (already shown to the reader)' : '') + ' ' + note + body + '\n';
        if (x.gr) p += '    Granth: ' + x.gr + '\n';
      });
      if (omitted.length) p += '  Not given here for length: ' + omitted.length + ' more passage(s) of this sub-subject.\n';
      if (usedOut) p += '  Left out because already used as proof in the earlier answer: ' + usedOut + ' piece(s).\n';
    }
    if (list.length > 1 || S.article) for (var ui = u0; ui < units.length; ui++) units[ui].no = t.no;
    if (vBlock && tn === list.length - 1){ p += vBlock; vUnits.forEach(function(u){ units.push(u); }); }   /* verse search step 2 */
    window.GG_LAST_CTX = { no:t.no, total:total, sent:sent, pct: total ? Math.round(1000 * sent / total) / 10 : 100, chars:p.length, verses:vUnits.length };
    return p;
  }).join('\n---\n\n');
}

/* ---------- the instructions: short and clear ---------- */
/* ---------- output guard: an answer that recites its instructions is a failed answer ---------- */
var LEAK_RE = /output only|the provided instructions|absolute rule|shown above|already shown to the reader|=== ?references|references from the kosh|never repeat, mention or quote|list of sub-subjects \(|reply with json only|never mention these rules/i;

/* ===========================================================
   v43 Vishay overview round (20 Oct 2026): "vishay N" questions, and overviews built by the page itself
   -----------------------------------------------------------
   1. The question is read for Vishay numbers: "vishay 1", lists ("vishay 1,2,3", "1, 2 and 3"), ranges ("1 to 6",
      "1-6", "1 से 4", "1 થી 4"), "all vishays" (सभी विषय, બધા વિષય), typos (visahy, visay, vishai, vishya ...),
      Hindi and Gujarati numerals. "5.45" is a sub-subject number, never Vishay 5.
   2. An overview is built by CODE from the names index, never by the AI: one group per Vishay with its number, name,
      count, and every sub-subject as a clickable chip (Vishay 1 also with the English name and field). A long group
      shows the first 15 and a "Show all" button. It is instant, costs nothing, cannot be cut off and cannot invent.
   3. A follow-up that starts with "and", "what about", "also", "और", "અને" and names no sub-subject keeps the previous
      mode and scope (the previous overview, or the previous sub-subject).
   4. A bare "vishay" / "this vishay" on a Vishay page means that page's Vishay; on the plain page the reader gets
      buttons Vishay 1 to 7. The same buttons replace the "5 closest" chips whenever the question mentions "vishay".
   =========================================================== */
var VISHAY_WORD = /\b(?:v(?:ishay|isahy|isay|ishai|ishya|ishey|ishaya|isahay|ihsay|ishy|ihsya)a?s?|vishayon)\b|विषय(?:ों|ो)?|વિષય(?:ો)?/i;
var VISHAY_ALL = /\b(?:all|every|each)\b[^.?!]{0,12}\b(?:v(?:ishay|isahy|isay|ishai|ishya|ishey|ishaya|isahay|ihsay|ishy|ihsya)a?s?)\b|(?:सभी|सारे|सब|प्रत्येक|हर)\s*विषय|(?:બધા|બધાં|દરેક|સર્વ)\s*વિષય|\bv(?:ishay|isahy|isay|ishai|ishya|ishey|ishaya|isahay|ihsay|ishy|ihsya)a?s?\b\s*(?:1|एक|એક)?\s*(?:to|से|થી|-|–)\s*(?:7|सात|સાત)\b/i;
var FOLLOW_RE = /^\s*(?:and|what about|how about|also|और|तथा|અને|પણ)(?=\s|$)/i;
/* Devanagari and Gujarati digits as ASCII digits */
function ggDigits(s){ return String(s || '').replace(/[०-९]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x0966 + 48); }).replace(/[૦-૯]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x0AE6 + 48); }); }
/* which Vishays does the question name by number? {word, all, vs, bare} */
function vishayMention(q){
  var s = ggDigits(String(q || '')), out = { word: VISHAY_WORD.test(s), all: VISHAY_ALL.test(s), vs: [], bare: false };
  if (!out.word) return out;
  var NUM = '(\\d{1,2})(?![.\\d])';
  var LIST = NUM + '(?:\\s*(?:,|,?\\s*(?:and|&|और|अने|તથા|અને)|,?\\s*(?:to|till|upto|up to|through|se|से|થી|सं|-|–|—)|\\s+)\\s*' + NUM.replace('(\\d', '(?:\\d') + ')*';
  var RANGE = NUM + '\\s*(?:to|till|upto|up to|through|से|થી|-|–|—)\\s*' + NUM;
  var W = VISHAY_WORD.source;
  var after = new RegExp('(?:' + W + ')\\s*(?:no\\.?|number|नं\\.?|क्रमांक|नंबर|નં\\.?|નંબર)?\\s*' + LIST, 'i');
  var before = new RegExp(LIST + '\\s*(?:' + W + ')', 'i');
  var m = s.match(after) || s.match(before), span = m ? m[0] : '';
  if (span){
    var r = span.match(new RegExp(RANGE));
    if (r){ var a = +r[1], b = +r[2]; if (a >= 1 && b <= 7 && a <= b) for (var i = a; i <= b; i++) out.vs.push(i); }
    else (span.match(/\d{1,2}(?![.\d])/g) || []).forEach(function(d){ var n = +d; if (n >= 1 && n <= 7 && out.vs.indexOf(n) < 0) out.vs.push(n); });
  }
  if (out.all) out.vs = [1, 2, 3, 4, 5, 6, 7];
  out.bare = !out.vs.length && !out.all;
  return out;
}
/* the overview scope from a Vishay mention */
function scopeFromMention(vm){
  if (vm.all || vm.vs.length === 7) return { v:null };
  if (vm.vs.length === 1) return { v:vm.vs[0] };
  return { v:null, vs:vm.vs.slice() };
}
function inScope(ov, e){
  if (ov.nos) return ov.nos.indexOf(e.no) > -1;
  if (ov.vs) return ov.vs.indexOf(e.v) > -1;
  return !ov.v || e.v === ov.v;
}
/* the overview, drawn by the page: one group per Vishay, every sub-subject a chip, long groups folded at 15 */
var OV_SHOW = 15;
function askPrefix(){
  var l = ''; try { l = localStorage.getItem('gg.lang') || ''; } catch(e){}
  return l === 'hi' ? ['', ' क्या है?'] : l === 'gu' ? ['', ' શું છે?'] : ['What is ', '?'];
}
function showOverview(ov, q){
  var list = KN.k.filter(function(e){ return inScope(ov, e); });
  var vs = []; list.forEach(function(e){ if (vs.indexOf(e.v) < 0) vs.push(e.v); });
  vs.sort(function(a, b){ return a - b; });
  var box = push('ai', ''), body = box.querySelector('.m-body'); box.classList.add('m-overview');
  body.appendChild(ggEl('p', 'm-ov-intro', 'Overview of ' + overviewLabel(ov, true) + ': ' + list.length + ' sub-subject' + (list.length === 1 ? '' : 's') + ' in ' + vs.length + ' Vishay' + (vs.length === 1 ? '' : 's') + '.'));
  vs.forEach(function(v){
    var L = list.filter(function(e){ return e.v === v; }).sort(byNumber), refs = L.reduce(function(a, e){ return a + (e.n || 0); }, 0);
    var g = ggEl('div', 'm-ov-group'); g.setAttribute('data-v', v);
    g.appendChild(ggEl('p', 'm-ov-head', '<b>Vishay ' + v + '</b> · <span class="dev">' + esc(vishayShown(vishayShow(v))) + '</span> — ' + L.length + ' sub-subject' + (L.length === 1 ? '' : 's') + ' · ' + refs + ' reference' + (refs === 1 ? '' : 's')));
    var row = ggEl('div', 'm-cites m-ov-list'), hidden = ggEl('div', 'm-cites m-ov-more'); hidden.hidden = true;
    L.forEach(function(e, i){
      var t = byNo(e.no) || {}, en = t.en || e.en, fl = t.fields || e.fl;
      var b = document.createElement('button'); b.className = 'm-cite'; b.type = 'button';
      b.innerHTML = '<b>' + esc(e.no) + '</b> <span class="dev">' + esc(e.d) + '</span>' + (e.lab ? ' <span class="dev m-ov-lab">' + esc(e.lab) + '</span>' : '') +
        (en ? ' <i>' + esc(en) + '</i>' : '') + (fl ? ' <small>' + esc(fl) + '</small>' : '');
      b.onclick = function(){ var ta = document.getElementById('aiIn'), p = askPrefix(), q1 = p[0] + e.d + ' (' + e.no + ')' + p[1]; if (window.ggPrefill){ ggPrefill(q1, 'overviewList'); return; } if (ta){ ta.value = q1; askAI(); } };
      (i < OV_SHOW ? row : hidden).appendChild(b);
    });
    g.appendChild(row);
    if (L.length > OV_SHOW){
      g.appendChild(hidden);
      var more = document.createElement('button'); more.className = 'm-cite m-ov-all'; more.type = 'button'; more.setAttribute('aria-expanded', 'false');
      more.textContent = 'Show all ' + L.length + ' sub-subjects';
      more.onclick = function(){ var open = hidden.hidden; hidden.hidden = !open; more.setAttribute('aria-expanded', open ? 'true' : 'false'); more.textContent = open ? 'Show fewer' : 'Show all ' + L.length + ' sub-subjects'; };
      g.appendChild(more);
    }
    body.appendChild(g);
  });
  body.appendChild(ggEl('p', 'm-ov-close', 'Ask about any of these by name or number.'));
  addOverviewNote(box, ov);
  var msgs = document.getElementById('aiMsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
  S.lastOv = ov; S.lastRefs = [];
  histSave(q, 'Overview of ' + overviewLabel(ov) + '.\n' + overviewList(ov), []);
  return box;
}
/* the reader must say which Vishay: buttons 1 to 7, each giving that Vishay's overview */
function chooseVishay(q){
  var box = push('ai', 'Which Vishay do you mean? Choose one, or ask about a sub-subject by name or number.');
  box.appendChild(ggVishayRow());
  return box;
}
/* round 9: the row of Vishay 1-7 chips, also under an "outside the Kosh" reply */
function ggVishayRow(){
  var row = document.createElement('div'); row.className = 'm-cites m-choose m-choose-v';
  KN.vishay.slice().sort(function(a, b){ return a.v - b.v; }).forEach(function(x){
    var b = document.createElement('button'); b.className = 'm-cite'; b.type = 'button';
    b.innerHTML = 'Vishay ' + x.v + ' · <span class="dev">' + esc(vishayShown(x.show)) + '</span>';
    b.onclick = function(){ if (window.ggPrefill){ ggPrefill('Vishay ' + x.v, 'chooseVishay'); return; } var ta = document.getElementById('aiIn'); if (ta){ ta.value = 'Vishay ' + x.v; askAI(); } };
    row.appendChild(b);
  });
  return row;
}
window.ggVishayRow = ggVishayRow;
function ggEl(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

/* ---------- no sub-subject identified: the 5 closest, as chips to click ---------- */
function closestChoices(q){
  if (window.ggClosestFit) return ggClosestFit(q);   /* round 13: only names that really fit, never by spelling alone */
  var r = (S.rankAll || []).map(function(x){ return x.e; });
  if (r.length < 5){
    var qs = ggSkel(ggTranslit(q)), qd = ggToDev(q);
    function bi(s){ var o = {}; for (var i = 0; i + 1 < s.length; i++) o[s.substr(i, 2)] = 1; return o; }
    function dice(a, b){ var A = bi(a), B = bi(b), n = 0, x = Object.keys(A).length + Object.keys(B).length; for (var k in A) if (B[k]) n++; return x ? 2 * n / x : 0; }
    var PV = pageVishay();
    KN.k.map(function(e){ return { e:e, d:Math.max(dice(qs, e.sk), dice(qd, e.d)) + (e.v === PV ? 0.05 : 0) + (e.n ? 0.01 : 0) }; })
      .sort(function(a, b){ return b.d - a.d; })
      .forEach(function(x){ if (r.length < 5 && r.indexOf(x.e) < 0) r.push(x.e); });
  }
  return r.slice(0, 5);
}
async function noMatch(q){
  if (vishayMention(q).word) return { box:chooseVishay(q) };   /* v43 Vishay overview round */
  /* round 9: the question is outside the Kosh (or names nothing it holds). Say so, offer the closest names, say what the
     Kosh covers with the Vishay chips, and - when the knowledge mode allows - add the labelled wider section. */
  var wider = !!(window.ggKnow && ggKnow.get() !== 'kosh');
  var cl = closestChoices(q);   /* round 13: the chips only when they fit; the text says so when there are none */
  var box = push('ai', window.ggNoMatchText ? ggNoMatchText(wider, cl.length) : (wider ? 'The Kosh has no sub-subject on this question. The closest names are below — click one if it is what you meant.'
                             : 'I could not tell which sub-subject you mean. The closest are below — click one, or ask again with a name or a number (for example 5.45).'));
  var row = document.createElement('div'); row.className = 'm-cites m-choose';
  cl.forEach(function(e){
    var b = document.createElement('button'); b.className = 'm-cite'; b.type = 'button';
    b.textContent = e.d + ' · ' + e.no;
    b.onclick = function(){ var q1 = q + ' — ' + e.d + ' (' + e.no + ')'; if (window.ggPrefill){ ggPrefill(q1, 'closest'); return; } var ta = document.getElementById('aiIn'); if (ta){ ta.value = q1; askAI(); } };
    row.appendChild(b);
  });
  if (cl.length) box.appendChild(row);
  var beyond = window.ggOutside ? await ggOutside(q, box, null) : null;
  return { box:box, beyond:beyond };
}
/* testing copies: which engine answered, and the engines that failed before it (paid-model failures are kept) */
function ggTesting(){ return !!window.GG_NEEDS_ACCESS || location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname); }
/* v43 Batch 1C: the engine picker and Compare engines exist only in kosh-testbar.js, which is never zipped; on a live copy the
   file is absent and this does nothing (a failed script load is silent). */
if (ggTesting()){ try { var ggTb = document.createElement('script'); ggTb.src = 'kosh-testbar.js?v=' + Date.now(); ggTb.onerror = function(){}; document.head.appendChild(ggTb); } catch (eTb) {} }
/* v43 round 9: the test-only question runner (kosh-runner.js) loads the same way and is refused by zip_v43.py too */
if (ggTesting()){ try { var ggQr = document.createElement('script'); ggQr.src = 'kosh-runner.js?v=' + Date.now(); ggQr.onerror = function(){}; document.head.appendChild(ggQr); } catch (eQr) {} }
function ggEngineLog(q, used, attempts){
  var fails = (attempts || []).filter(function(a){ return /nocredit|http 40[24]|timeout|instructions/.test(a); });
  if (fails.length) console.warn('[Kosh] engines that failed before an answer: ' + fails.join('  |  '));
  try { var log = JSON.parse(localStorage.getItem('gg.engineLog') || '[]'); log.push({ t:Date.now(), q:String(q).slice(0, 80), used:used || '', fails:fails }); localStorage.setItem('gg.engineLog', JSON.stringify(log.slice(-50))); } catch(e){}
}
function addModelNote(box, used, attempts){
  if (!box || !ggTesting()) return;
  var p = document.createElement('p'); p.className = 'm-verify m-model';
  p.textContent = 'Answered by ' + String(used || '?').replace(/^[^\/]*\//, '') + (attempts && attempts.length ? ' · before it: ' + attempts.join('; ') : '');
  box.appendChild(p);
}

/* ===========================================================
   v43 GROUNDING (19 Oct 2026): "claims with proof"
   -----------------------------------------------------------
   The institute's rule: the AI must never add anything that is not in the Kosh text it was sent.
   The AI replies in JSON: a list of points, each with `text` (for the reader, in the language
   asked) and `proof` (1 or 2 exact copies of at most 200 characters from the परिचय or passages it
   was sent, with the label). The page keeps a point ONLY if every proof is found word for word in
   that sent text, after a harmless normalisation and nothing more:
     - Unicode NFC (composed and decomposed letters, e.g. ड़ written as one code or as ड + nukta, count as the same);
     - zero-width characters removed (U+200B-U+200D zero-width space/non-joiner/joiner, U+2060, U+FEFF, U+00AD soft hyphen);
     - all white space removed (so spaces around the danda, line breaks and double spaces do not matter).
   Anything else - a dropped hyphen, a changed word, an anusvara written another way, two pieces joined - is a
   different text and the point is dropped. Dropped points are never shown. verifyQuotes (unchanged) still checks
   any quotation inside a point's own text.
   =========================================================== */
/* v44.31 THE LANGUAGE OF AN ANSWER is the language of the question, whichever it is. askLang (above) stays what the matching rules use: English, Hindi or Gujarati.
   Hindi, Gujarati and other Indian words in Latin letters are still answered in English (owner's decision, 30 Dec 2026). The first step of a question names
   the language ("lang"); where that step was not needed, German and Malay are known by their small words. */
var IN_LATIN = /^(English|Hindi|Hinglish|Gujarati|Sanskrit|Prakrit|Marathi|Urdu|Punjabi|Bengali|Tamil|Telugu|Kannada|Malayalam|Rajasthani|Marwari|Nepali|Odia)$/i;
var SMALL = { German:/(?:^|[^\p{L}])(?:der|die|das|ist|sind|und|was|wie|warum|welche[rs]?|nicht|ein|eine|einen|für|über|von|mit|wer|wird|gibt|zwischen|kann|man)(?=$|[^\p{L}])/giu,
  Malay:/(?:^|[^\p{L}])(?:apa|apakah|yang|adalah|dan|dalam|mengapa|kenapa|bagaimana|siapa|siapakah|dengan|tentang|antara|untuk|tidak|ini|itu|menurut|boleh|perbezaan|maksud)(?=$|[^\p{L}])/giu,
  English:/(?:^|[^\p{L}])(?:the|is|are|what|how|why|who|which|of|and|in|does|do|can|between|with|for|not|to)(?=$|[^\p{L}])/giu };
function answerLang(q, t){
  var s = String(q || ''); if (t && t.dev) s = s.split(t.dev).join(' ');
  function n(re){ return (s.match(re) || []).length; }
  var ru = n(/[\u0400-\u04FF]/g), ar = n(/[\u0600-\u06FF]/g), la = n(/[A-Za-z]/g), ind = n(/[\u0900-\u097F\u0A80-\u0AFF]/g), other = n(/\p{L}/gu) - ru - ar - n(/\p{Script=Latin}/gu) - ind;
  var R = (typeof S !== 'undefined' && S.route && S.askQ === q && /^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(S.route.lang || '')) ? S.route.lang : '', far = R && !IN_LATIN.test(R) ? R : '';
  if (ru > la && ru > ind) return far || 'Russian';
  if (ar > la && ar > ind) return R && R !== 'English' ? R : 'Arabic';
  if (other > la && other > ind) return far || 'the language of the question';
  if (la > ind){ if (far) return far; if (!R){ var e = n(SMALL.English), g = n(SMALL.German), m = n(SMALL.Malay); if (g > 1 && g > e && g >= m) return 'German'; if (m > 1 && m > e) return 'Malay'; } }
  return askLang(q, t);
}
window.answerLang = answerLang;
function HN(s){ return String(s || '').normalize('NFC').replace(/[​-‍⁠﻿­]/g, '').replace(/\s+/g, ''); }

/* ---------- the instructions (JSON with proofs) ---------- */
function systemPrompt(list){
  if (list && list.overview) return overviewPrompt(list.overview);
  S.groundMode = true;
  var t = (list || [])[0], lang = answerLang(S.askQ, t) || 'the language of the question', strict = !!S.groundStrict;
  /* round 10: a style request in the question (simpler, an example, shorter, another language) and the audience it names */
  var st = S.style || {}, aud = st.audienceNow || S.audience || '', role = (window.ggTools && ggTools.roleGet) ? ggTools.roleGet() : '';
  var why = !!(window.ggWhy && ggWhy.on());   /* round 11: the why line is asked for only when the switch is On */
  if (st.lang) lang = st.lang;
  S.askLang = lang;
  var refs = t && quotable(t).length, par = !!(t && parichayText(t)), more = S.moreMode;
  /* round 9: length by answer level - Min about 250-400 words, Moderate 500-700, Max 800-1200 (the points' text together) */
  var LEN = ({ min:[250, 400, '4 to 6'], moderate:[500, 700, '6 to 9'], max:[800, 1200, '9 to 13'] })[window.ggLevel ? ggLevel() : 'min'] || [250, 400, '4 to 6'];
  return [
    'You are the research assistant of the Arya Yug Vishay Kosh of Gitarth Ganga, a Jain scriptural research institute.',
    'Answer ONLY from the Kosh text supplied below' + (t ? ' for sub-subject ' + list.map(function(x){ return x.no + ' ' + x.dev; }).join(', ') : '') + ': its परिचय is the main source' + (refs ? ', and its passages support it' : '') + '.',
    '',
    'RULES',
    '- Use only the supplied text in "direct", "points", "differs" and "gaps": no outside knowledge, no general examples, no modern applications, unless the supplied text itself says them. An example, analogy or number of your own goes ONLY in the "example" field, and only when the reader asked for one or an audience is named.',
    '- STANDPOINT: the Kosh is compiled in the Śvetāmbara Mūrtipūjaka tradition. Where the supplied text itself records another tradition\'s view, present it fairly and say which view the Kosh follows; never state another tradition\'s view wrongly.',
    (!S.mayNone && (S.analogy || (S.verseHits && S.verseHits.length))) ? '- Reply {"covered": false, "points": []} ONLY if neither the supplied text nor the verses found across the Kosh hold a definition, rule, kind or example on ANY of the concepts named below; otherwise state what they hold on them. A verse found across the Kosh that truly speaks of one of these concepts rules out "covered": false and "fit": "none".' : '- If the supplied text does not answer the question, reply exactly: {"covered": false, "points": []}',   /* real-engine round 8; verse search step 2 */
    '- Write every "text" in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English throughout, also when the question is in Hindi or Gujarati words written in Latin letters: never answer in such mixed language. A Jain term may stand, with its meaning in English beside it.' : ''),   /* v44.16, owner's decision */
    '- Answer EVERY part of the question.',
    (list || []).length > 1 && !S.article ? '- SEVERAL SUB-SUBJECTS: the question is about ' + list.map(function(x){ return x.no + ' ' + x.dev; }).join(', ') + ', and the text of each is supplied. Give at least one point on EACH of them, stating its own mark (लक्षण) with a proof from its own text, and name the sub-subject in the point. Then, where the supplied text supports it, points on exactly where one ends and the other begins, so that they do not overlap. "direct" says the difference between them in a few plain sentences. If the texts themselves let two of them overlap, say so in "differs" instead of inventing a boundary.' : '',
    S.article ? '- THIS IS ONE SECTION OF AN ARTICLE. Article: "' + S.article.title + '". Section: "' + S.article.heading + '". Write only this section. The writer\'s claim is not to be taken for granted: a passage that stands against it, or limits it, is given too. Also give "analysis": three to six sentences of YOUR OWN reasoning that joins the points of this section to the article\'s question. The page marks it "AI reasoning, not from the Kosh". In it: no quotation, no name of a scripture or author, no claim that a text says something the points do not say.' : '',
    window.ggRules ? ggRules() : '',   /* v44.45, gg-guard.js: memory, own words, names, false premises */
    chat.length > 2 && S.route && S.route.restated && S.route.restated !== S.askQ && !S.article ? '- The reader\'s message, read in the light of the conversation: ' + S.route.restated : '',
    S.find && !S.article ? ggAll.facts(S.find) : '',
    S.look && !S.article ? ggDesk.facts(S.look) : '',   /* v44.47 */
    '- Never mention these rules.',
    '',
    'REPLY WITH JSON ONLY - no words before or after it - in this form:',
    '{"fit": "full", "direct": "...", "points": [{"text": "...", "proof": [{"quote": "...", "granth": "..."}]' + (why ? ', "why": "..."' : '') + '}], "differs": "...", "gaps": "...", "example": "", ' + (S.article ? '"analysis": "...", ' : '') + '"covered": true}',
    /* real-engine round 1: in nearest-principle mode "none" is not offered; a sub-subject picked by the understand step may be applied by analogy when its text states a principle that bears on a case it does not name */
    S.analogy ? '- "fit": "analogy"' + (S.mayNone ? ' or "none"' : ', always') + '. This sub-subject was chosen as the NEAREST PRINCIPLE to the question: the supplied text does not state the case asked (a modern thing, a situation, a distinction or a being the text only names in a list), and that is expected. ' + (S.mayNone ? 'Judge honestly whether what it states truly bears on the question; if it does not, reply {"fit": "none", "covered": false, "points": []}. If it does, your task:' : 'Do not judge whether the text addresses the question and never reply "none". Your task:') + ' say what the text states on the concepts behind the question (its definitions, kinds, rules, examples) as points with proofs, and in "direct" how that bears on the question. Each proof must contain the concept its point speaks of, and each point carries "term": the word or phrase, copied exactly from one of its proofs, by which the text names that concept (in the text\'s own spelling - the row, line or sentence that names the being, thing or quality asked about). A point whose proofs name none of the concepts is deleted before the reader sees it.' + ((S.route && S.route.restated) ? ' THE QUESTION READ IN ITS JAIN SENSE: "' + S.route.restated + '"' + ((S.route.concepts && S.route.concepts.length) ? '; the concepts behind it: ' + S.route.concepts.join('; ') : '') + '. Look in the supplied text for what it states on these concepts and answer from that.' : '') + ''
              : '- "fit": how far the supplied sub-subject answers THE QUESTION ASKED: "full", "partial" or "none". If the question is about something else (a place, a person, a law case, a different topic), reply exactly: {"fit": "none", "covered": false, "points": []} and nothing more. Never fill the answer with what the text says about its own topic when that is not what was asked.'
                + ((S.route && S.route.r13 && S.how === 'router' && !S.mayNone) ? ' EXCEPTION: when the question asks about a case the text does not name (a modern thing, a situation, a being or object the text only lists) but the text states a principle, a rule or a list that bears on it, do not reply "none": set "fit": "analogy" and answer from that principle (the page labels the answer "Applied by analogy, not stated in the texts").' + ((S.verseHits && S.verseHits.length) ? ' The same holds when a verse found across the Kosh (the last section) truly speaks of a concept behind the question: "none" is not allowed then; set "fit": "analogy" and give the points those verses support.' : '') + ((S.route && S.route.restated) ? ' THE QUESTION READ IN ITS JAIN SENSE: "' + S.route.restated + '"' + ((S.route.concepts && S.route.concepts.length) ? '; the concepts behind it: ' + S.route.concepts.join('; ') : '') + '. Look in the supplied text for what it states on these concepts and answer from that.' : '') + '' : ''),
    (S.analogy || (S.route && S.route.r13 && S.how === 'router')) ? '- APPLIED BY ANALOGY ("fit": "analogy"): "direct": first one sentence saying that the Kosh texts do not speak of this case directly and naming the principle they do state, then one or two sentences on how that principle bears on the question. Each point still says only what its proofs say; the application to the reader\'s case goes in "direct" and "gaps", never into a point.' : '',   /* round 13; real-engine round 1 */
    /* v44.22 (owner's yes, 30 Dec 2026): the second reading may say none too; it is never pushed into a comparison */
    S.mayNone ? '- SECOND READING: ' + (S.fellOnce ? 'another sub-subject did not answer this question.' : 'your first reply said that the texts do not answer the question.') + ' Look once more at the supplied text' + ((S.verseHits && S.verseHits.length) ? ' and at the verses found across the Kosh' : '') + '. If something there truly states a principle that bears on the question, give it as an analogy ("fit": "analogy") and state the gaps. If the link would be forced, reply {"fit": "none", "covered": false, "points": []}: no answer is better than a strained one.' : '',
    '- "direct": two or three sentences, in ' + lang + ', that answer the question directly and say only what the points below prove. Nothing else goes in it.',
    (S.verseHits && S.verseHits.length) ? '- VERSES FOUND ACROSS THE KOSH (the last section below): verses from other sub-subjects that name the concepts behind the question. A point may rest on one of them; its "granth" is then the label printed in brackets before that verse (sub-subject number and source). Judge each one: a verse that uses the letters in another sense is a false hit and is left unused. When one or more of these verses TRULY speak of a concept behind the question, ' + (S.mayNone ? '' : 'do not reply "fit": "none" or "covered": false: ') + 'give the points those verses support - "fit": "analogy" when the texts do not state the question itself directly - and say plainly in "gaps" what the texts do not say. Each point still says only what its quoted verse states: never add a claim, exception or condition the text does not state.' : '',   /* verse search step 2; step 4 C */
    '- NOTHING ADDED: no exception, condition, permission, qualification, consequence or claim that the supplied text does not state - not in "direct", not in any "text". The text is read as it stands. If only one passage bears on the question, say so plainly in one sentence in "direct" and give only that point.',   /* real-engine round 7 */
    '- PROSE GUARD: a name of a source, text or author, a number, a count or a list that stands in "direct" or in a "text" must stand in the supplied text itself (its परिचय, its passages or the verses sent) - never from memory. When the supplied text names the members of a list, give them ALL, exactly as it names them; when it does not name them all, say that the list is not fully in the text instead of completing it. Never name a source or author that the supplied text does not name.',   /* step 5d 4 */
    '- "points": ' + ((list || []).length > 1 && !S.article ? 'at least ' + (list.length + 1) + ', at most ' + ggMaxPoints() : LEN[2]) + ' developed points' + (strict ? ' (fewer, each exact)' : '; all the "text" fields together about ' + LEN[0] + ' to ' + LEN[1] + ' words') + '. Each "text": two to four sentences for the reader that say only what its proofs say. Explain a technical term the first time it is used, with the meaning the supplied text gives it (if the text gives none, leave the term as it stands). With "fit": "partial", give only the points that answer the question.',
    why ? '- "why": with each point, at most 25 words in ' + lang + ' saying how THAT point answers the question that was asked. No new facts, no new quotes, nothing the point does not already rest on; "" if it would only repeat the point.' : '',   /* round 11 */
    '- "differs": one or two sentences on where the supplied texts differ from one another on the question, only if the supplied text states a difference; otherwise "".',
    '- "gaps": one or two sentences on what the question asks that the supplied text does not cover; "" if nothing.',
    '- "example": "" unless the reader asked for an example or an audience is named; then ONE everyday example or analogy of your own, in ' + lang + ', two or three sentences, which the page shows marked "Example, not from the Kosh". Never put an example inside "direct" or "points".',
    aud ? '- THE READER ASKED, IN THE QUESTION, TO BE ANSWERED AS "' + aud + '". Write every "text" and "direct" in that voice: short plain sentences, every technical term explained in everyday words the first time, and in "example" one everyday example from that reader\'s own field or life. This request overrides the field and role settings below. Quoted proofs stay exact.' : '',
    st.simpler ? '- THE READER ASKED FOR A SIMPLER EXPLANATION' + (st.toddler ? ' (as to a very small child)' : '') + ': the plainest words, one idea per sentence, no term left unexplained; earlier points may be said again more simply.' : '',
    st.example && !aud ? '- THE READER ASKED FOR AN EXAMPLE: give one in "example".' : '',
    st.shorter ? '- THE READER ASKED FOR A SHORTER ANSWER: 2 or 3 points of one or two sentences each, and a one-sentence "direct".' : '',
    (!aud && role === 'student') ? '- The reader chose "Student" in Options: plain words, every Sanskrit or Prakrit term glossed in brackets the first time.' : '',
    (!aud && role === 'teacher') ? '- The reader chose "Teacher" in Options: in "example", three short discussion questions for a class, each tied to one of the points.' : '',
    '- ORDER: first the meaning; then the listed items; then the cause or significance; then differences between texts, only if the supplied text states them.',
    '- LISTS: when the supplied text lists items (a number such as eleven or four, a numbered list, names), name EVERY listed item, one point per item, each with its own proof from the place that names it. "There are eleven" without the eleven names is not an answer.',
    '- NO FILLER: a point that only says the texts agree or are consistent, or repeats an earlier point, is deleted.',
    '- "proof": 1 to 3 exact copies, character for character, each of 20 to 120 characters where possible (the one sentence or clause that proves the point; never more than 200) from ONE place in the supplied परिचय or passages.',
    '  "granth": the label printed with that passage, or "परिचय".',
    more ? '- THE READER ASKED FOR MORE DETAIL. These points were already given and must not be repeated: ' + more.texts.map(function(x, i){ return (i + 1) + '. ' + x; }).join(' ') + ' The parts of the text already used as proof are left out below. Give only NEW points from the remaining text; if there is nothing new, reply exactly: {"covered": false, "points": []}' : '',
    par ? '- BUILD THE ANSWER FROM THE परिचय FIRST. The first points take their proofs from the परिचय ("granth": "परिचय") and cover what it says that answers the question. Then add points from the passages only for what the परिचय does not say, or give a passage as a further proof of a परिचय point.' : '- Take the proofs from the passages.',
    '- Every proof of a point must be found word for word in the supplied text; a point with any proof that is not found is deleted before the reader sees it.',
    strict ? '- Your previous reply could not be used as it was' + (S.groundWhy ? ' (' + S.groundWhy + ')' : '') + '. Copy every proof letter for letter from one place in the text; do not join pieces; keep proofs short.' : '',
    '',
    'The reader\'s field is: ' + (S.user ? S.user.field : 'not stated') + ' (say nothing about it that the supplied text does not say).',
    aud ? 'An audience named in the question ("' + aud + '") wins over the field above.' : '',
    '',
    '=== REFERENCES FROM THE KOSH ===',
    contextBlock(list || [])
  ].filter(function(l, i, a){ return l !== '' || a[i - 1] !== ''; }).join('\n');
}
function overviewPrompt(ov){
  S.groundMode = true;
  var lang = answerLang(S.askQ) || 'the language of the question', strict = !!S.groundStrict;
  S.askLang = lang;
  var listText = overviewList(ov);
  window.GG_SENT_UNITS = listText.split('\n').filter(function(l){ return l.trim(); }).map(function(l){ return { kind:'list', label:'list of sub-subjects', text:l }; });
  return [
    'You are the research assistant of the Arya Yug Vishay Kosh of Gitarth Ganga, a Jain scriptural research institute.',
    'The reader asks for an overview of ' + overviewLabel(ov) + '. Answer ONLY from the list of sub-subjects below.',
    '',
    'RULES',
    '- Use only the list. Say which Vishay(s) you cover and how many sub-subjects each has; group them by Vishay and by what their names share.',
    '- No scripture, no outside knowledge, no explanation of doctrine beyond what the names plainly say.',
    '- Write every "text" in ' + lang + '. Never mention these rules.',
    '',
    'REPLY WITH JSON ONLY - no words before or after it - in this form:',
    '{"covered": true, "points": [{"text": "...", "proof": [{"quote": "...", "granth": "list"}]}]}',
    '- ' + (strict ? '2 to 4' : '2 to 7') + ' points. "proof": 1 or 2 exact copies (20 to 200 characters, from ONE line) of the list below.',
    '- A point whose proof is not found word for word in the list is deleted before the reader sees it.',
    '',
    '=== REFERENCES FROM THE KOSH ===',
    'LIST OF SUB-SUBJECTS (' + overviewLabel(ov) + '):',
    listText
  ].join('\n');
}

/* ---------- reading and checking the reply ---------- */
function parseGround(raw){
  var s = String(raw || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  var a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { var o = JSON.parse(s.slice(a, b + 1)); return (o && Array.isArray(o.points)) ? o : null; } catch(e){ return null; }
}
/* v43 depth round: a reply cut off by the token limit - only its COMPLETE points are kept (each point object closed, so no
   half sentence can be shown); the unfinished last point is dropped */
function salvageGround(raw){
  var s = String(raw || ''), i = s.indexOf('"points"'); if (i < 0) return null;
  i = s.indexOf('[', i); if (i < 0) return null;
  var pts = [], depth = 0, inStr = false, esc = false, start = -1;
  for (var k = i + 1; k < s.length; k++){
    var c = s.charAt(k);
    if (inStr){ if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"'){ inStr = true; continue; }
    if (c === '{'){ if (!depth) start = k; depth++; }
    else if (c === '}'){ depth--; if (!depth && start >= 0){ try { var o = JSON.parse(s.slice(start, k + 1)); if (o && o.text && o.proof) pts.push(o); } catch(e){} start = -1; } }
    else if (c === ']' && !depth) break;
  }
  return pts.length ? { covered:true, points:pts, salvaged:true } : null;
}
var FILLER_RE = /सुसंगत|संगत है|एकमत|सहमत|\bconsistent|\bagree(?!abl)|in line with|no contradiction|विरोध नहीं|मतभेद नहीं|સુસંગત|સહમત/i;
var DIFF_RE = /तरतमता|भिन्न|अलग|अंतर|फर्क|differ|vary|varies|variation|differen|ભિન્ન|તફાવત|જુદ/i;
/* v43 round 11: the "why this point answers your question" line - at most 25 words, no quotes of its own, hidden when missing,
   empty, or merely a repeat of the point (the same text, contained in it, or four-fifths of its words already in the point) */
function whyLine(raw, txt, refs){
  if (!(window.ggWhy && ggWhy.on())) return '';
  var w = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!w || LEAK_RE.test(w) || /["\u201c\u201d\u00ab\u00bb]/.test(w)) return '';
  if (verifyQuotes(w, refs || []).missing) return '';
  var hw = HN(w), ht = HN(txt);
  if (hw === ht || ht.indexOf(hw) > -1 || hw.indexOf(ht) > -1) return '';
  var ws = w.toLowerCase().match(/[^\s,.;:!?()\-"']{4,}/g) || [], tl = txt.toLowerCase(), hit = ws.filter(function(x){ return tl.indexOf(x) > -1; }).length;
  if (ws.length >= 4 && hit / ws.length >= 0.8) return '';
  var parts = w.split(' '); if (parts.length > 25) w = parts.slice(0, 25).join(' ') + '…';
  return w;
}
/* proof check step 3 (5 Nov 2026): a quote the engine re-spelt (इंदिअ / इंदिय, long / short vowels, nasals, the same verse in
   Gujarati or Latin letters) is accepted when its normalized words (verse-norm.js vnorm - the verse search's own key) stand as
   ONE unbroken run of words in ONE unit that was sent to the engine: at least PROOF_MIN words, or the whole unit when it is
   shorter. The Kosh's own stretch of text is shown, never the engine's spelling. Runs only after the word-for-word check failed. */
var PROOF_WORD = /[ऀ-ॿ઀-૿A-Za-zÀ-ɏḀ-ỿ]+/g, PROOF_MIN = 3;
function ggNormLoad(){   /* verse-norm.js alone (a small file; the verse index is not needed here) */
  if (window.ggVerse) return Promise.resolve(true);
  if (S.normLoading) return S.normLoading;
  S.normLoading = new Promise(function(res){ var s = document.createElement('script'); s.src = 'verse-norm.js' + ((window.KOSH_BOOKS && KOSH_BOOKS.stamp) ? '?v=' + KOSH_BOOKS.stamp : ''); s.onload = function(){ res(true); }; s.onerror = function(){ console.warn('[Kosh] verse-norm.js missing: proofs are checked word for word only'); res(false); }; document.head.appendChild(s); });
  return S.normLoading;
}
function ggProofWords(text){   /* every word with its key and its place in the text (short words such as का, च, अ count too: a swap with one of them must break the run) */
  var out = [], m, re = new RegExp(PROOF_WORD.source, 'g');
  text = String(text || '');
  while ((m = re.exec(text))){ var k = ggVerse.vnorm(m[0]); if (k) out.push({ k:k, a:m.index, b:m.index + m[0].length }); }
  return out;
}
function ggProofSame(a, b){   /* the same key; the same but for a final nasal (करइं / करइ, आरंभं / आरंभ, चैतन्यम् / चैतन्यं); a stand-alone Prakrit glide (अ / य) */
  if (a === b) return true;
  if ((a === 'a' || a === 'y') && (b === 'a' || b === 'y')) return true;
  function cut(k){ return (k.length >= 4 && /[nm]$/.test(k)) ? k.slice(0, -1) : k; }
  if (cut(a) === cut(b)) return true;
  var na = a.replace(/[nm]/g, ''), nb = b.replace(/[nm]/g, '');   /* step 4b 4: a nasal in another place (करंइ / करइं) when 4+ letters remain and only nasals differ */
  return a.length >= 4 && b.length >= 4 && na.length >= 3 && na === nb;   /* keys are shorter than the words (every inner a is dropped): 4 letters in each key, 3 of them left after the nasals go */
}
function ggProofStrong(words){ var n = 0; words.forEach(function(w){ if (w.k.length >= 2) n++; }); return n; }   /* words of 2+ letters: the ones that count towards the minimum */
function ggProofTolerant(qt, U){
  if (!window.ggVerse || !ggVerse.vnorm) return null;
  var qw = ggProofWords(qt), q = qw.map(function(w){ return w.k; }), strong = ggProofStrong(qw); if (!q.length) return null;
  for (var i = 0; i < U.length; i++){
    var o = U[i]; if (!o.t) o.t = ggProofWords(o.u.text);
    var t = o.t, need = Math.min(PROOF_MIN, ggProofStrong(t));
    if (!t.length || strong < need || q.length > t.length) continue;
    for (var s = 0; s + q.length <= t.length; s++){
      var j = 0; while (j < q.length && ggProofSame(q[j], t[s + j].k)) j++;
      if (j < q.length) continue;
      var src = String(o.u.text), end = t[s + q.length - 1].b, tail = (src.slice(end).match(/^[\s।॥\d०-९]*/) || [''])[0];
      var text = (src.slice(t[s].a, end) + tail).trim();
      (window.GG_PROOF_TOL = window.GG_PROOF_TOL || []).push({ quote:qt, text:text, label:o.u.label });   /* for the test runner */
      return { o:o, text:text };
    }
  }
  return null;
}
/* step C 1 (9 Nov 2026): A SOURCE LABEL IS NOT A PROOF. Every passage sent ends with its source in brackets ("…, [राजप्रश्नीयसूत्र
   उपांग मलयगिरिसूरि टीका, सूत्र 4]"), so a "proof" that is only that label used to pass the word-for-word path. ggCitations
   gathers the labels of the units sent (the unit label, with and without its leading sub-subject number, and each bracketed
   piece of a unit's text that reads like a citation); ggLabelOnly says whether a proof is left with fewer than 15 letters
   once those labels are taken out. A grammatical bracket such as [मृ+मनिन्] has no comma, page or text word and is kept. */
var CITE_WORD_RE = /,|पृ\.|पृष्ठ|गाथा|सूत्र|टीका|श्लोक|भाग|अध्ययन|प्रकरण|अधिकार|उद्देशक|द्वार|प्रस्ताव|सर्ग|वस्तु/;
/* step C3 1 (9 Nov 2026): the labels are compared WHOLE (ggCiteKey: no spaces, quote marks, brackets or closing punctuation) */
function ggCiteKey(s){ return HN(s).replace(/[\[\]“”"'‘’]/g, '').replace(/^[,;:।॥.\-–—]+|[,;:।॥.\-–—]+$/g, ''); }
function ggCitations(U){
  var out = [], seen = {};
  function add(s){ var h = ggCiteKey(s); if (h.length >= 6 && !seen[h]){ seen[h] = 1; out.push(h); } }
  (U || []).forEach(function(o){
    var u = o.u || o, lab = String(u.label || '');
    if (lab && lab !== 'परिचय'){ add(lab); add(lab.replace(/^\d+\.\d+\s+/, '')); }
    (String(u.text || '').match(/\[[^\[\]]{6,240}\]/g) || []).forEach(function(b){ if (CITE_WORD_RE.test(b)) add(b.slice(1, -1)); });
  });
  out.sort(function(a, b){ return b.length - a.length; });   /* the longest label first, so a shorter one inside it cannot leave pieces */
  return out;
}
function ggLabelOnly(qt, CIT){   /* step C3 1: a bare label is a proof that IS a label sent - "10 x 10 = 100 …" is not, and goes through the normal check */
  var h = ggCiteKey(qt);
  return !!h && (CIT || []).indexOf(h) > -1;
}
/* step C 1 (b): a DICTIONARY LINE - a word-meaning passage (व्युत्पत्तिअर्थ) from a कोश / कोष (आप्टेकोश, अभिधानव्युत्पत्तिप्रक्रियाकोश,
   न्यायकोश, शब्दकोश) - still counts as proof, but it proves a word's meaning, not a doctrine: its label says so. */
function ggDictUnit(u){ return !!u && u.kind !== 'parichay' && /व्युत्पत्तिअर्थ/.test(String(u.type || '')) && /कोश|कोष/.test(String(u.label || '')); }
var DICT_LABEL = 'Dictionary meaning — ';
/* step C 2 (9 Nov 2026): THE ANALOGY LABEL FROM THE LEAD. The label used to come only from the router and the engine's "fit";
   at Max the engine wrote "The Kosh does not describe the nature of life in fire." and still said "fit": "full". The rule is
   simple on purpose: if the FIRST sentence of the lead ("direct") says that the Kosh / the texts / the passages do not speak of
   (describe, address, mention, discuss ...) the matter asked, the answer is applied by analogy and gets the label. Only the
   first sentence is read, so a later "the text does not name a sixth one" inside an answered question does not trigger it. */
var LEAD_NOT_EN = /\b(?:kosh|texts?|passages?|scriptures?|sources?)\b[^.!?]{0,40}?\b(?:do|does|did)\s*(?:not|n['’]t)\s+(?:directly\s+|explicitly\s+|specifically\s+)?(?:describe|speak|address|discuss|mention|state|say|deal|cover|treat|tell|refer|name|answer|talk)/i;
var LEAD_NOT_HI = /(?:कोश|ग्रंथ|शास्त्र|पाठ|आगम)[^।?]{0,60}(?:सीधे|प्रत्यक्ष|स्पष्ट)[^।?]{0,40}नहीं|(?:उल्लेख|वर्णन|चर्चा|बात)\s*नहीं\s*(?:करते|करता|करती|है|हैं)/;
var LEAD_NOT_GU = /(?:કોશ|ગ્રંથ|શાસ્ત્ર|પાઠ|આગમ)[^।?.]{0,60}(?:સીધ|સ્પષ્ટ|પ્રત્યક્ષ)[^।?.]{0,40}નથી|(?:ઉલ્લેખ|વર્ણન|ચર્ચા|વાત)\s*(?:કરતા\s*|કરતું\s*)?નથી/;
function ggLeadNotInTexts(direct){
  var s = String(direct || '').trim(); if (!s) return false;
  var first = s.split(/(?<=[.!?।])\s+/)[0] || s;
  return LEAD_NOT_EN.test(first) || LEAD_NOT_HI.test(first) || LEAD_NOT_GU.test(first);
}
/* step C3 2 (9 Nov 2026): PADDING. (a) a point whose OWN prose says it is not about the question is dropped - only these sentence
   shapes count, never a bare "not", never the quoted proofs, never the last remaining point; (b) then at most MAX_POINTS points
   are shown, in their order, removed from the end (every kept point carries a checked proof, so proofs always stay on screen). */
var MAX_POINTS = 6;
function ggMaxPoints(){ return S.multi && S.multi.length > 1 ? Math.min(10, 3 * S.multi.length + 1) : MAX_POINTS; }   /* v44.16: room for several sub-subjects */
var OFFTOPIC_RES = [
  /\b(?:concerns?|is about|are about|speaks? of|deals? with|refers? to|relates? to)\s+[^.,;:]{1,40},\s*not\s+(?!merely\b|only\b|just\b|simply\b|because\b|by\b|through\b|as\b)(?:about\s+|of\s+|on\s+)?[^.,;:]{1,40}/i,   /* "concerns water, not fire" */
  /\b(?:is|are)\s+not\s+(?:directly\s+)?(?:about|related to|relevant to|concerned with)\s+(?:the\s+|this\s+)?(?:question|case asked|topic asked|matter asked)\b/i,
  /\bdoes not (?:directly\s+)?(?:concern|address|answer|bear on|apply to)\s+(?:the|this)\s+question\b/i,
  /\b(?:unrelated|irrelevant) to (?:the|this) question\b/i,
  /\bnothing to do with (?:the|this) question\b/i,
  /के\s+(?:बारे|विषय)\s+में\s+(?:है|हैं)\s*,?\s*[^।,]{1,30}?\s+के\s+(?:बारे|विषय)\s+में\s+नहीं/,   /* "… जल के बारे में है, अग्नि के बारे में नहीं" */
  /प्रश्न\s+(?:से|के\s+साथ)\s+(?:सीधे\s+)?(?:संबंधित|जुड़ा\s+हुआ|जुड़ा|संबंध\s+रखता)\s+नहीं/,
  /प्रश्न\s+का\s+(?:सीधा\s+)?उत्तर\s+नहीं/,
  /વિશે\s+છે\s*,?\s*[^।.,]{1,30}?\s+વિશે\s+નથી/,   /* "… પાણી વિશે છે, અગ્નિ વિશે નથી" */
  /પ્રશ્ન\s+સાથે\s+(?:સીધો\s+)?(?:સંબંધ|સંબંધિત)\s+(?:ધરાવતું\s+|ધરાવતો\s+)?નથી/,
  /પ્રશ્નનો\s+(?:સીધો\s+)?જવાબ\s+(?:આપતું\s+|આપતો\s+)?નથી/
];
function ggOffTopic(txt){ var s = String(txt || ''); return OFFTOPIC_RES.some(function(r){ return r.test(s); }); }
function ggTrimPoints(kept, dropped){
  var off = kept.filter(function(p){ return ggOffTopic(p.text); });
  if (off.length && off.length === kept.length) off = off.slice(1);   /* never the last remaining point: the first one stays */
  var out = kept.filter(function(p){ if (off.indexOf(p) < 0) return true; dropped.push('point ' + p.n + ': says it is not about the question (step C3 2a)'); return false; });
  var MP = ggMaxPoints(), capped = out.slice(MP);
  capped.forEach(function(p){ dropped.push('point ' + p.n + ': over the ' + MP + '-point limit (step C3 2b)'); });
  return { kept: out.slice(0, MP), offTopic: off.length, capped: capped.length };
}
/* v44.14 F7 (ASK-P3): a quotation that was found word for word but is longer than PROOF_MAX letters is shown in part: the run of whole
   sentences of it that shares most words with the point. It is always a continuous piece of the found text, never a joined one. */
var PROOF_MAX = 260;
function ggStems(s){
  if (!BACK_STOP) ggBackStops();
  return (ggToDev(String(s || '')).toLowerCase().match(/[a-z\u00C0-\u024F\u1E00-\u1EFF0-9\u0900-\u0963\u0966-\u097F]+/g) || [])
    .filter(function(w){ return w.length >= 3 && !ASK_STOP[w] && !BACK_STOP[w]; })
    .map(function(w){ return w.slice(0, Math.max(3, Math.min(w.length - 1, 5))); });
}
function ggProofPart(qt, txt){
  var segs = qt.split(/(?<=[।॥?!;]\s*)(?![।॥?!;\s])|(?<=(?<!\b(?:no|nos|p|pp|vol|ch|dr|st|cf|etc|e\.g|i\.e))\.\s+)/i).filter(Boolean), want = {}, best = '', bs = -1;
  ggStems(txt).forEach(function(k){ want[k] = 1; });
  for (var i = 0; i < segs.length; i++) for (var j = i, run = ''; j < segs.length; j++){
    run += segs[j]; if (run.trim().length > PROOF_MAX) break;
    if (HN(run).length < 15) continue;
    var seen = {}, s = 0; ggStems(run).forEach(function(k){ if (want[k] && !seen[k]){ seen[k] = 1; s++; } });
    if (s > bs){ bs = s; best = run.trim(); }
  }
  if (best) return best;
  var cut = qt.slice(0, PROOF_MAX), at = cut.lastIndexOf(' ');   /* one very long sentence: its beginning, ending at a whole word */
  return (at > 40 ? cut.slice(0, at) : cut).trim();
}
/* v44.14 F6 (ASK-P2): the summary above the points, and "Where the texts differ", carry no quotation of their own. A sentence of them is
   shown only when at least BACK_MIN of its content words stand in the points shown, or in their quotations. It is a word check: it stops
   a claim the points do not speak of; it does not judge a sentence that uses the points' own words wrongly. A sentence saying that the
   texts do not speak of the matter is kept (it claims nothing from them). For an answer by analogy the question's own words are not held against the sentence. */
var BACK_MIN = 0.6, BACK_STOP = null;
function ggBackStops(){ BACK_STOP = {}; ('है हैं था थी थे हो होने होकर तथा एवं और यह वह इस उस इन उन जो जिस जिसमें जिससे नहीं एक किसी कोई कुछ सब साथ लिए द्वारा रूप अनुसार कारण बहुत अर्थात् अर्थात जैसे जब तब गया गयी गई किया करना करने करता करती करते बताया तक बिना अथवा केवल वाला वाली वाले उसे इसे इसमें इसकी उसकी अपने अपनी अपना इसलिए क्योंकि परंतु लेकिन अन्य यानी आदि आता आती आते शामिल ' +
 'છે અને તથા તે આ એક જે માટે દ્વારા નથી પણ અથવા કરવું કરે થાય હોય તેમાં આમાં ' +
 'the its this that these those with from which who what when where how why also but than then their there they them his her can may such into has have had one both only any all more other according called refers been being were does').split(' ').forEach(function(w){ if (w) BACK_STOP[ggToDev(w).toLowerCase()] = 1; }); }
function ggBacked(text, kept, q){
  var sup = {}, left = 0; if (!text) return { text:'', left:0 };
  kept.forEach(function(p){ ggStems(p.text + ' ' + p.proofs.map(function(x){ return x.quote + ' ' + x.label; }).join(' ')).forEach(function(k){ sup[k] = 1; }); });
  /* v44.21: the question's own words prove nothing: they are left out of the count. A sentence made only of them (a loaded question given back as a statement) is not shown */
  var asked = {}; ggStems(q || '').forEach(function(k){ if (!sup[k]) asked[k] = 1; });
  var out = String(text).split(/\n\s*\n/).map(function(para){
    return para.split(/(?<=[।॥.?!])\s+/).filter(function(s){
      var w = ggStems(s); if (!w.length || ggLeadNotInTexts(s)) return true;
      var own = w.filter(function(k){ return !asked[k]; });
      if (own.length && own.filter(function(k){ return sup[k]; }).length / own.length >= BACK_MIN) return true;
      left++; return false;
    }).join(' ').trim();
  }).filter(Boolean).join('\n\n');
  return { text:out, left:left };
}
/* v44.16: A QUOTATION INSIDE A SENTENCE IS EXACT OR IT IS NOT A QUOTATION. verifyQuotes (unchanged, still run after this) lets a quoted
   passage through when 60% of it is found, and does not look at one of under 30 letters. Here every scripture-script quotation of 12
   letters or more, in a point, the direct answer, the differences or the gaps, is looked for letter by letter (spaces and
   punctuation apart) in the text sent and in the sub-subject's passages: found - kept; the same words in another spelling - the Kosh's own
   text takes its place; not found - 30 letters or more: null (the sentence is not shown), shorter: its quote marks are taken off, so
   that it does not pass for scripture. */
function ggExactQuotes(txt, U, refs){
  var bad = false, L = U.slice();
  (refs || []).forEach(function(t){ quotable(t).forEach(function(s){ if (typeof s.s === 'string') L.push({ u:{ kind:'passage', label:(s.g || []).join('; '), type:s.t, text:s.s } }); }); });
  var out = String(txt || '').replace(/(["\u201c\u00ab\u2018])([^"\u201c\u201d\u00ab\u00bb\u2018\u2019]{8,}?)(["\u201d\u00bb\u2019])/g, function(m, a, q, z){
    if ((q.match(/[\u0900-\u097F\u0A80-\u0AFF]/g) || []).length < 12) return m;
    var n = normDev(q);
    if (L.some(function(o){ return (o.d || (o.d = normDev(o.u.text))).indexOf(n) > -1; })) return m;
    var tol = ggProofTolerant(q, L); if (tol) return a + tol.text + z;
    if (q.length >= 30) bad = true;
    return q;
  });
  return bad ? null : out;
}
function groundCheck(obj, units, refs, prev){
  var U = (units || []).map(function(u){ return { u:u, h:HN(u.text) }; });
  var CSK = !obj.numbered && (S.analogy || obj.fit === 'analogy') ? ggConceptSkels() : [];   /* v44.48: not for an answer by numbers (gg-mind.js): whether a passage carries its point is judged by the second reading, which reads it; this list of spellings threw good principles away */   /* real-engine round 7: by analogy, a proof must name a concept behind the question */
  var CIT = ggCitations(U);   /* step C 1 */
  /* v44.21: a sentence may quote a verse found across the Kosh, which was sent too. verifyQuotes (unchanged) looked only in the chosen sub-subjects and threw such a point out */
  var pool = (refs || []).concat([{ sc:(units || []).filter(function(u){ return u.kind === 'verse'; }).map(function(u){ return { t:u.type, s:u.text }; }) }]);
  var kept = [], dropped = [], seenQ = (prev && prev.quotes || []).slice(), seenT = (prev && prev.texts || []).map(HN);
  (obj.points || []).forEach(function(p, i){
    var n = 'point ' + (i + 1), txt = String((p && p.text) || '').trim(), pf = p && p.proof;
    if (!Array.isArray(pf)) pf = pf ? [pf] : [];
    pf = pf.map(function(x){ return typeof x === 'string' ? { quote:x } : (x || {}); });
    if (!txt){ dropped.push(n + ': no text'); return; }
    if (LEAK_RE.test(txt)){ dropped.push(n + ': it repeats the instructions'); return; }
    if (!pf.length){ dropped.push(n + ': no proof'); return; }
    var proofs = [], lost = [], srcs = [];   /* step 4 A (6 Nov 2026): a proof that fails is left out; the point falls only when none of its proofs passes */
    pf.slice(0, pf[0].whole ? 5 : 3).forEach(function(x){   /* v43 cards round: up to 3 proofs; v44.49: 5 when the page put them in by number, so that every work a point names has its own */
      var qt = String(x.quote || '').trim().replace(/^["'“”‘’«»]+|["'“”‘’«»]+$/g, '').trim();
      var h = HN(qt);
      if (h.length < 15){ lost.push('proof too short: "' + qt + '"'); return; }
      var hit = U.filter(function(o){ return o.h.indexOf(h) > -1; })[0], tol = null;
      if (!hit){ tol = ggProofTolerant(qt, U); if (tol){ hit = tol.o; qt = tol.text; } }   /* proof check step 3: a re-spelt quote; the Kosh's own text is shown */
      if (!hit){ lost.push('proof not found in the text sent: "' + qt.slice(0, 70) + (qt.length > 70 ? '…' : '') + '"'); return; }
      if (qt.length > PROOF_MAX && !(x.whole && qt.length <= 760)){   /* v44.48: whole = the page itself put the sentences in, by their numbers; they are shown as they stand */   /* v44.14 F7: the whole quotation was found above; the part shown is looked for once more by itself */
        qt = ggProofPart(qt, txt); var hp = HN(qt);
        if (hp.length < 15 || hit.h.indexOf(hp) < 0){ lost.push('proof too long, and no part of it could be shown'); return; }
      }
      if (ggLabelOnly(qt, CIT)){ lost.push('proof is only a source label: "' + qt.slice(0, 70) + (qt.length > 70 ? '…' : '') + '"'); return; }   /* step C 1 (a) */
      var dict = ggDictUnit(hit.u);   /* step C 1 (b): a dictionary line counts, labelled as a word meaning */
      proofs.push({ quote:qt, label:(dict ? DICT_LABEL : '') + hit.u.label, kind:hit.u.kind, tolerant:!!tol, dict:dict, no:hit.u.no || '', lay:x.lay || (window.ggLayer ? ggLayer.unit(hit.u, qt) : null) }); srcs.push({ label:hit.u.label, quote:hit.u.text });   /* v44.49: lay = whose word it is: root text, or which commentary, by whom (gg-layer.js) */
    });
    if (!proofs.length){ dropped.push(n + ': ' + (lost[0] || 'no proof')); return; }
    if (lost.length) dropped.push(n + ' kept with ' + proofs.length + ' proof' + (proofs.length === 1 ? '' : 's') + ' (left out: ' + lost.join('; ') + ')');   /* step 4 A: a note, not a drop */
    if (CSK.length && !proofs.some(function(x){ return ggConceptHits(x.quote, CSK) > 0; }) && !ggTermFits(p && p.term, proofs, CSK)){ dropped.push(n + ': no proof names a concept behind the question'); return; }
    txt = ggExactQuotes(txt, U, refs); if (txt === null){ dropped.push(n + ': a quotation in its own text is not exactly in the Kosh'); return; }   /* v44.16 */
    var vq = verifyQuotes(txt, pool);
    if (vq.missing){ dropped.push(n + ': a quotation in its own text is not in the Kosh'); return; }
    /* v44.49: a scripture, a commentator or a verse number that the sources of this point do not have (gg-guard.js) */
    var odd = window.ggNamed ? ggNamed.strange(txt, [{ proofs:srcs }], S.askQ || (S.briefCtx && S.briefCtx.q) || '') : ''; if (odd){ dropped.push(n + ': it names "' + odd + '", which its sources do not (' + srcs.map(function(x){ return ggNamed.addr(x).slice(0, 50); }).join(' | ') + ')'); return; }
    /* v43 depth round: filler (only "the texts agree", with no difference named) and repeats are dropped */
    var ht = HN(txt);
    if (FILLER_RE.test(txt) && !DIFF_RE.test(txt)){ dropped.push(n + ': filler (only says the texts agree)'); return; }
    if (seenT.some(function(x){ return x === ht || (ht.length > 40 && (x.indexOf(ht) > -1 || ht.indexOf(x) > -1)); })){ dropped.push(n + ': repeats an earlier point'); return; }
    var qh = proofs.map(function(x){ return HN(x.quote); });
    if (qh.every(function(h){ return seenQ.some(function(y){ return y === h || y.indexOf(h) > -1 || h.indexOf(y) > -1; }); })){ dropped.push(n + ': all its proofs were already used by an earlier point'); return; }
    seenT.push(ht); qh.forEach(function(h){ seenQ.push(h); });
    kept.push({ text:txt, proofs:proofs, why:whyLine(p && p.why, txt, refs), n:i + 1 });   /* round 11; step C3: n = the engine's point number, for the notes */
  });
  /* round 9: "fit" - a sub-subject that does not answer the question is not used to pad the answer; the direct answer,
     differences and gaps are kept only if they pass the same leak and quotation checks as a point */
  var c3 = ggTrimPoints(kept, dropped); kept = c3.kept;   /* step C3 2: off-topic points out, at most MAX_POINTS */
  var fit = (obj.fit === 'none' || obj.fit === 'partial' || obj.fit === 'full' || obj.fit === 'analogy') ? obj.fit : (obj.covered === false ? 'none' : 'full');   /* round 13: analogy */   /* "covered": false with points = padding */
  function fld(k){ var s = String(obj[k] || '').trim(); if (!s || LEAK_RE.test(s)) return ''; s = ggExactQuotes(s, U, refs); if (s === null || verifyQuotes(s, pool).missing) return ''; return s.slice(0, 1200); }
  var direct = fld('direct'), differs = fld('differs'), gaps = fld('gaps'), example = fld('example');   /* round 10: the example, marked as not from the Kosh */
  if (fit === 'none'){ if (kept.length) dropped.push(kept.length + ' point' + (kept.length === 1 ? '' : 's') + ' not shown: the sub-subject does not answer the question (fit: none)'); kept = []; direct = ''; differs = ''; }
  if (!kept.length || /^(?:their|they|its|his|her)\b/i.test(direct)) direct = '';   /* v44.45: an answer that begins with nobody ("Their fault ..."): the first point leads instead */
  /* v44.14 F6: the summary and the differences are held to the points shown */
  var bq = (fit === 'analogy' || fit === 'partial' || S.analogy) ? ((S.briefCtx && S.briefCtx.q) || '') : '', bd = ggBacked(direct, kept, bq), bx = ggBacked(kept.length ? differs : '', kept, '');
  direct = bd.text; differs = bx.text;
  var par = kept.filter(function(p){ return p.proofs.some(function(x){ return x.kind === 'parichay'; }); }).length;
  var who = window.ggNamed ? ggNamed.who(kept) : [], clean = function(t, w){ return window.ggNoNames ? ggNoNames(t, w || who) : t; }; kept.forEach(function(p){ var w = window.ggNamed ? ggNamed.who([p]) : []; p.text = clean(p.text, w); if (p.why) p.why = clean(p.why, w); });
  if (window.ggNamed) direct = direct.split(/(?<=[।॥.?!])\s+/).filter(function(x){ return !ggNamed.strange(x, kept, S.askQ || (S.briefCtx && S.briefCtx.q) || ''); }).join(' ');
  direct = clean(direct); differs = clean(differs); gaps = clean(gaps); example = clean(example);   /* v44.45: no name of a Maharaj Saheb in our own sentences; proofs and labels are untouched */
  return { covered: obj.covered !== false, points: kept, dropped: dropped, offTopic: c3.offTopic, capped: c3.capped, parPoints: par, fit: fit, direct: direct, differs: differs, gaps: gaps, unbacked: bd.left + bx.left, example: (kept.length ? example : ''), analysis: (S.article && kept.length) ? ggAnalysis(obj.analysis, U, refs) : '', missing: ggMissing(kept),
           parSent: (units || []).some(function(u){ return u.kind === 'parichay'; }) };
}
/* v43 cards round: is a checked answer full enough to show at once? At least 3 proven points, and - when the
   परिचय was sent - at least one of them proven from the परिचय. Otherwise the second attempt is made (with the
   reason), and the better of the two is shown. Nothing here loosens the word-for-word check. */
/* v44.16: with several sub-subjects, the ones no shown point rests on */
function ggMissing(kept){ return (S.multi && S.multi.length > 1) ? S.multi.filter(function(t){ return !kept.some(function(p){ return p.proofs.some(function(x){ return x.no === t.no; }); }); }) : []; }
/* v44.16: the reasoning part of an article section. It is the AI's own and is marked so; a sentence that quotes, or that names a scripture or a
   verse, would pass for a source and is left out */
function ggAnalysis(s, U, refs){
  s = String(s || '').trim(); if (!s || LEAK_RE.test(s)) return '';
  return s.split(/(?<=[।॥.?!])\s+/).filter(function(x){ return !/["\u201c\u201d\u00ab\u00bb]/.test(x) && !/s[uū]tra\b|g[aā]th[aā]\b|[sś]h?lok|\bverse\b|bh[aā][sṣ]h?ya|niryukti|सूत्र|गाथा|श्लोक|टीका|निर्युक्ति|भाष्य|સૂત્ર|ગાથા|શ્લોક|ટીકા/i.test(x); }).map(window.ggNoNames || function(x){ return x; }).join(' ').slice(0, 1600);
}
function groundWeak(g, ov){
  if (g.missing && g.missing.length) return 'no point with a proof was given for ' + g.missing.map(function(t){ return t.no + ' ' + t.dev; }).join(', ');
  if (ov || g.fit === 'partial') return '';   /* round 9: a partial fit is allowed fewer points */
  if (g.fit === 'analogy') return (g.points.length < 2 && (g.dropped || []).length >= 2) ? 'only ' + g.points.length + ' point' + (g.points.length === 1 ? '' : 's') + ' by analogy had a proof found in the text (' + g.dropped.length + ' dropped)' : '';   /* real-engine round 8: a misquoted analogy answer gets the strict attempt */
  if (g.parSent && !g.parPoints) return 'no proof was taken from the परिचय';
  if (g.points.length < 3) return 'only ' + g.points.length + ' point' + (g.points.length === 1 ? '' : 's') + ' had a proof found in the text';
  return '';
}
function groundBetter(a, b){
  if (!b) return true;
  if ((a.missing || []).length !== (b.missing || []).length) return (a.missing || []).length < (b.missing || []).length;   /* v44.16 */
  if (!!a.parPoints !== !!b.parPoints) return !!a.parPoints;
  return a.points.length > b.points.length;
}

/* ---------- showing a checked answer ---------- */
function ggProofLabel(x, label){ return (x.no && String(label).indexOf(x.no + ' ') !== 0) ? x.no + ' · ' + label : label; }   /* v44.16: the number once, never twice */
function showGrounded(points, cites, closing, extra){
  extra = extra || {};
  if (extra.direct && !(S.multi && S.multi.length > 1)) points = points.map(function(p){ return p.told ? Object.assign({}, p, { text:'', why:'' }) : p; });   /* v44.31: what the first lines already say is not said again; its passage still stands below */
  var text = (extra.direct ? extra.direct + '\n\n' : '') + points.map(function(p){ return p.text; }).join('\n\n') + (closing ? '\n\n' + closing : '');
  window.GG_NO_BOX = true;
  var box; try { box = push('ai', text, cites); } finally { window.GG_NO_BOX = false; }
  /* the body as paragraphs: the direct answer first (set apart), then the points (kosh-research splits a body into paragraphs
     only when a passage is boxed, and a checked answer's points are never boxed) */
  var bodyEl = box.querySelector('.m-body');
  if (bodyEl){ bodyEl.innerHTML = text.split(/\n\s*\n/).filter(function(p){ return p.trim(); }).map(function(p, i){ var h = esc(p).replace(/\n/g, '<br>'); return '<p class="m-para' + (i === 0 && extra.direct ? ' m-direct' : '') + '">' + (window.ggMarkNames ? ggMarkNames(h) : h) + '</p>'; }).join('');
    /* v44.16: with several sub-subjects every point carries the name of its own */
    if (S.multi && S.multi.length > 1){ var ps = bodyEl.querySelectorAll('.m-para'), pa = extra.direct ? String(extra.direct).split(/\n\s*\n/).filter(function(p){ return p.trim(); }).length : 0;
      points.forEach(function(p){ var nos = []; p.proofs.forEach(function(x){ if (x.no && nos.indexOf(x.no) < 0) nos.push(x.no); }); var first = ps[pa]; pa += String(p.text).split(/\n\s*\n/).filter(function(x){ return x.trim(); }).length;
        if (first && nos.length) first.insertBefore(ggEl('span', 'm-sub', nos.map(function(n){ var t = byNo(n); return '<span class="dev">' + esc(t ? t.dev : '') + '</span> ' + esc(n); }).join(' · ')), first.firstChild); }); }
    /* round 11: the "why this answers your question" line under its point (the paragraphs of the direct answer and of each point are counted) */
    var paras = bodyEl.querySelectorAll('.m-para'), at = extra.direct ? String(extra.direct).split(/\n\s*\n/).filter(function(p){ return p.trim(); }).length : 0, whyLab = (window.GG_R11_TEXT ? GG_R11_TEXT.why : 'Why this answers your question:'), tr = (window.ggI18n && ggI18n.t) ? ggI18n.t(whyLab) : whyLab;
    points.forEach(function(p){ var n = String(p.text).split(/\n\s*\n/).filter(function(x){ return x.trim(); }).length, last = paras[at + n - 1]; at += n; if (last && window.ggSum) ggSum.mark(last, p.proofs.map(function(x){ return ggSum.keyOf(x.quote); })); if (!p.why || !last) return; var w = ggEl('p', 'm-why', '<b>' + esc(tr) + '</b> ' + esc(p.why)); last.parentNode.insertBefore(w, last.nextSibling); });
  }
  var all = [];
  points.forEach(function(p){ p.proofs.forEach(function(x){ if (!all.some(function(y){ return HN(y.quote) === HN(x.quote); })) all.push(x); }); });
  all.sort(function(a, b){ return (a.kind === 'parichay' ? 0 : 1) - (b.kind === 'parichay' ? 0 : 1); });
  var d = document.createElement('div'); d.className = 'm-proofs';
  var h = document.createElement('span'); h.className = 'm-proofs-h'; h.textContent = 'From the Kosh'; d.appendChild(h);
  all.forEach(function(x){
    var b = document.createElement('blockquote'); b.className = 'dev'; b.textContent = '“' + ggDispText(x.quote) + '”';
    var c = document.createElement('cite');
    c.textContent = ggProofLabel(x, x.kind === 'parichay' ? 'परिचय — the institute’s description of this sub-subject' : x.label);
    b.appendChild(c); var lay = x.lay && window.ggLayer ? ggLayer.tag(x.lay) : null; if (lay) b.appendChild(lay); if (window.ggSum) b.ggQ = [ggSum.keyOf(x.quote)]; d.appendChild(b);   /* v44.49: root text, or whose commentary; its number (gg-sum.js) */
  });
  var body = box.querySelector('.m-body');
  if (body && body.parentNode) body.parentNode.insertBefore(d, body.nextSibling); else box.appendChild(d);
  /* round 9: where the texts differ, and what the Kosh does not cover of the question */
  var tail = '';
  if (extra.analysis){
    var an = ggEl('div', 'm-analysis', '<b>' + esc(window.ggI18n && ggI18n.t ? ggI18n.t('AI reasoning, not from the Kosh') : 'AI reasoning, not from the Kosh') + '</b> ' + esc(extra.analysis)); d.parentNode.insertBefore(an, d.nextSibling); d = an;
    tail += '\n\nAI reasoning, not from the Kosh: ' + extra.analysis;
  }
  if (extra.missing && extra.missing.length){
    var ms = ggEl('p', 'm-gaps m-missing', '<b>' + esc(window.ggI18n && ggI18n.t ? ggI18n.t('No checked passage could be given for:') : 'No checked passage could be given for:') + '</b> ' + extra.missing.map(function(t){ return '<span class="dev">' + esc(t.dev) + '</span> ' + esc(t.no); }).join(', ')); d.parentNode.insertBefore(ms, d.nextSibling); d = ms;
  }
  if (extra.differs || extra.gaps || extra.fit === 'partial'){
    var g = document.createElement('div'); g.className = 'm-gaps';
    if (extra.differs){ g.appendChild(ggEl('p', 'm-gaps-p', '<b>' + esc('Where the texts differ:') + '</b> ' + esc(extra.differs))); tail += '\n\nWhere the texts differ: ' + extra.differs; }
    if (extra.gaps){ g.appendChild(ggEl('p', 'm-gaps-p', '<b>' + esc('What the Kosh does not cover here:') + '</b> ' + esc(extra.gaps))); tail += '\n\nWhat the Kosh does not cover here: ' + extra.gaps; }
    else if (extra.fit === 'partial'){ g.appendChild(ggEl('p', 'm-gaps-p', esc('The Kosh text answers only part of this question.'))); tail += '\n\nThe Kosh text answers only part of this question.'; }
    d.parentNode.insertBefore(g, d.nextSibling);
  }
  if (window.ggSum && !extra.sum) ggSum.link(box);
  return { box:box, text:text + tail };
}
function addGroundNote(box, ov){
  if (!box) return;
  var p = document.createElement('p'); p.className = 'm-verify';
  p.textContent = ov ? 'Each point is backed by the list of sub-subject names shown under “From the Kosh”. No passage is quoted in an overview; name a sub-subject to see its passages.'
                     : 'Each point is shown only because its wording was found in the Kosh text sent with this question (see “From the Kosh”). The explanation is the AI’s reading of that text.';
  var d = box.querySelector('.m-proofs') || box.querySelector('.m-body');
  if (d && d.parentNode) d.parentNode.insertBefore(p, d.nextSibling); else box.appendChild(p);
}
/* testing copies: each attempt, its outcome, and why points were dropped */
function addAttemptNote(box, log){
  if (!box || !ggTesting() || !log || !log.length) return;
  var p = document.createElement('div'); p.className = 'm-verify m-model';
  p.textContent = log.map(function(a, i){
    return (i + 1) + '. ' + a.model + ' (' + (a.secs == null ? '?' : a.secs) + ' s' + (a.tokens ? ', tokens in/out ' + a.tokens.in + '/' + a.tokens.out : '') + '): ' + (a.outcome || '') + (a.used ? ' — answered' : '') +
      (a.dropped && a.dropped.length ? ' — dropped: ' + a.dropped.join('; ') : '');
  }).join('\n');
  box.appendChild(p);
}
function groundError(e){
  var m = (e && e.message) || '';
  return (m === 'nokey' || m === 'badkey' || m === 'nocredit' || /http 401/.test(m)) ? (window.ggI18n && ggI18n.t ? ggI18n.t('The Kosh is not able to answer at the moment. Please try again shortly.') : 'The Kosh is not able to answer at the moment. Please try again shortly.') + (m === 'nokey' ? ' (no key)' : m === 'nocredit' ? ' (402)' : ' (401)') :   /* v44.42: the number tells the institute the cause: 401 = the key was refused, 402 = no credit */
    m === 'ratelimited' ? 'You have put many questions to the Kosh in the last hour. Please come back a little later — the limit resets every hour.' :
    m === 'levellimit' ? 'You have used this answer level’s questions for this hour. Choose another level next to Ask, or come back later.' :
    m === 'access' ? (function(){ window.GG_ACCESS = ''; try { localStorage.removeItem('gg.access'); } catch(x){} return 'That access code was not accepted. Click Ask again and enter the code the institute gave you.'; })() :
    m === 'forbidden' ? 'The Kosh answers only on gitarthganga.com.' :
    /^engine /.test(m) ? 'This engine did not give a usable answer (' + m + ').' :
    'The Kosh could not be reached. Please check your connection and ask again.';
}

/* ---------- one call to the AI, cancellable, at most 25 seconds ---------- */
/* v44.42: OpenRouter sometimes refuses one call (401, 402) and takes the next. One refusal used to end the whole answer: now it is asked once more, of the level's next engine */
function groundCall(endpoint, headers, id, msgs, maxTokens, limitMs, run, lv){
  return groundCall1(endpoint, headers, id, msgs, maxTokens, limitMs, run, lv).catch(function(e){
    if (!lv || !AI.proxy || !/^(badkey|nocredit)$/.test(e && e.message) || run.stopped) throw e;
    return new Promise(function(ok){ setTimeout(ok, 1200); }).then(function(){ if (run.stopped) throw e; return groundCall1(endpoint, headers, id, msgs, maxTokens, limitMs, run, Object.assign({}, lv, { attempt:(lv.attempt || 0) + 1 })); });
  });
}
function groundCall1(endpoint, headers, id, msgs, maxTokens, limitMs, run, lv){
  var ctrl = new AbortController(); run.ctrl = ctrl;
  var timer = setTimeout(function(){ ctrl.abort(); }, limitMs);
  /* v43 levels: through the server the page sends only the level name and the attempt number; the server picks the engine.
     A model id is sent only when the test copy forces one engine (the server honours it only where limits.config allows). */
  var body = lv ? { level:lv.level, attempt:lv.attempt, messages:msgs, max_tokens:maxTokens, temperature:0.1 }
                : { model:id, messages:msgs, max_tokens:maxTokens, temperature:0.1 };
  if (lv && lv.kind){ body.kind = lv.kind; body.web = !!lv.web; body.temperature = /^(article|verify|check)$/.test(lv.kind) ? 0.1 : 0.3; if (lv.kind === 'article') body.section = lv.section || 0; if (lv.approved) body.approved = true;
    if (/^(answer|verify|check)$/.test(lv.kind) && !run.talk){ body.keep = true; if (run.fresh) body.fresh = true; } }   /* v44.49 (api/_cache.js): the same request without a conversation gets the same reply for a day; "Try again" asks afresh */
    /* round 9: the Beyond-the-Kosh call; round 11: approved sites first */
  return fetch(endpoint, { method:'POST', headers:headers, signal:ctrl.signal, body: JSON.stringify(body) })
    .then(function(res){
      var left = res.headers && res.headers.get && res.headers.get('X-RateLimit-Remaining');
      if (lv && left != null && left !== '' && !isNaN(+left) && window.ggLevelLeft) ggLevelLeft(lv.level, +left);
      if (res.status === 401) throw new Error('badkey');
      if (res.status === 402) throw new Error('nocredit');
      if (res.status === 429 && AI.proxy) return res.json().then(function(j){ throw new Error((j && j.error && j.error.code === 'level-limit') ? 'levellimit' : 'ratelimited'); }, function(){ throw new Error('ratelimited'); });
      if (res.status === 403 && AI.proxy) return res.json().then(function(j){ var c = j && j.error && j.error.code; throw new Error(c === 'access' ? 'access' : (c === 'wider-off' || c === 'web-off') ? c : 'forbidden'); }, function(){ throw new Error('forbidden'); });
      if (!res.ok){ var js = /json/.test((res.headers && res.headers.get && res.headers.get('Content-Type')) || ''); throw new Error('http ' + res.status + (js ? '' : ' site')); }   /* v44.44: 'site' = our own server address did not answer; without it the refusal is OpenRouter's */
      return res.json();
    })
    .then(function(data){
      clearTimeout(timer);
      if (data.error) throw new Error(data.error.message || 'error');
      var ch = data.choices && data.choices[0];
      var u = data.usage || {};
      return { text: cleanAnswer(messageText(data)), finish: ch && ch.finish_reason, tokens: { in: u.prompt_tokens || 0, out: u.completion_tokens || 0 }, model: data.model || id,
               annotations: (ch && ch.message && Array.isArray(ch.message.annotations)) ? ch.message.annotations : [] };
    }, function(e){ clearTimeout(timer); throw e; });
}
/* the request: the instructions plus recent conversation, under the server's 120 KB (older turns go first, then the
   reading budget shrinks); GG_SENT_UNITS then holds exactly the Kosh text that is sent */
function groundMsgs(ov, primary, hist){
  hist = hist.slice();
  var msgs, bytes = 0, LIMIT = 110 * 1024;
  window.GG_CTX_NOW = CTX_BUDGET;
  for (;;){
    msgs = [{ role:'system', content: systemPrompt(ov ? Object.assign([], { overview:ov }) : primary) }]
      .concat(hist.map(function(m){ return { role: m.role === 'me' ? 'user' : 'assistant', content: m.text }; }));
    bytes = new TextEncoder().encode(JSON.stringify({ messages:msgs })).length;
    if (bytes <= LIMIT) break;
    if (hist.length > 1){ hist.shift(); continue; }
    if (window.GG_CTX_NOW <= 6000) break;
    window.GG_CTX_NOW -= 4000;
  }
  window.GG_CTX_NOW = 0;
  S.lastPromptBytes = bytes;
  return msgs;
}
/* Stop: cancels the request at once and any retry; the passage cards stay */
function ggStop(){
  var run = S.run; if (!run || run.stopped) return;
  run.stopped = true; S.halted = true;   /* v44.47: and the questions that wait behind it (gg-desk.js) */
  try { if (run.ctrl) run.ctrl.abort(); } catch(e){}
  if (run.done) run.done();
  if (S.compare) S.compare.stopped = true;   /* test copy: Compare engines stops too */
  ggOwnWords(push('ai', 'Stopped. You can ask again.')); chat.pop();
  if (window.ggBriefDone && S.briefCtx) ggBriefDone({ q:S.briefCtx.q, status:'stopped', t:S.briefCtx.t, level:S.briefCtx.level, more:S.briefCtx.more });   /* nothing is lost */
}

/* Some open models emit their private reasoning before the answer.
   Strip <think> blocks and any planning paragraphs so the researcher
   only ever sees the finished answer. */
function cleanAnswer(t){
  t = String(t || '');
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, '');
  t = t.replace(/<\/?(?:think|thinking|reasoning|scratchpad)>/gi, '');
  // drop leading paragraphs that are the model talking to itself
  var meta = /^(?:okay|ok|alright|so|hmm|let me|let's|i need to|i should|i will|i'll|first,? i|the user (?:asks|wants|is asking)|the question is|we need to|looking at the references|based on the references,? i)\b/i;
  var paras = t.split(/\n\s*\n/);
  while (paras.length > 1 && meta.test(paras[0].trim())) paras.shift();
  t = paras.join('\n\n');
  // a stray "Answer:" / "Final answer:" lead-in
  t = t.replace(/^\s*(?:final\s+)?answer\s*[:\-—]\s*/i, '');
  return t.trim();
}

/* ---------- Chat history (kept on this device) ---------- */
function histLoad(){ try { return JSON.parse(LS.get('gg.chatlog') || '[]'); } catch(e){ return []; } }
function histSave(q, a, cites){
  if (!S.hist) return;
  var log = histLoad(); log.push({ q:q, a:a, c:cites || [], t:Date.now() });
  if (log.length > 60) log = log.slice(-60);
  LS.set('gg.chatlog', JSON.stringify(log));
}
function histRestore(){
  var log = histLoad(); if (!log.length) return false;
  log.forEach(function(e){ push('me', e.q); push('ai', e.a, e.c); });
  return true;
}
function toggleHistory(){
  S.hist = !S.hist; LS.set('gg.hist', S.hist ? '1' : '0');
  if (!S.hist) LS.del('gg.chatlog');
  paintMenu();
}
function deleteChat(){
  LS.del('gg.chatlog'); chat = [];
  var m = document.getElementById('aiMsgs'); if (m) m.innerHTML = '';
  if (S.ai) greet();
  closeMenu();
}

/* v44.14 F16: these words are the page's own, not an answer: gg-i18n.js may translate them. The text kept in `chat` stays English. */
function ggOwnWords(box){ var b = box && box.querySelector('.m-body'); if (b) b.setAttribute('data-i18n-own', ''); return box; }
function push(role, text, cites){
  chat.push({ role:role, text:text, cites:cites || null });
  var box = document.createElement('div');
  box.className = 'm ' + (role === 'me' ? 'me' : 'ai');
  box.innerHTML = '<div class="m-who">' +
    (role === 'me' ? (S.user && S.user.name ? esc(firstName(S.user.name)) : 'You') : 'Kosh') +
    '</div><div class="m-body"></div>';
  var body = box.querySelector('.m-body');
  body.textContent = text;

  if (role === 'ai'){
    var html = esc(text);
    html = window.ggMarkNames ? ggMarkNames(html) : html;   /* v43: whole words only */
    body.innerHTML = html;
    if (cites && cites.length){
      var row = document.createElement('div'); row.className = 'm-cites';
      cites.forEach(function(no){
        var t = byNo(no); if (!t) return;
        var b = document.createElement('button'); b.className = 'm-cite';
        b.textContent = t.dev + ' · ' + no;
        b.onclick = function(){ location.hash = '#browse/' + t.v + '/' + no; };   /* v44 (13 Nov 2026): opens Browse at this sub-subject */
        row.appendChild(b);
      });
      box.appendChild(row);
    }
  }
  var msgs = document.getElementById('aiMsgs');
  msgs.appendChild(box); msgs.scrollTop = msgs.scrollHeight;
  return box;
}

/* --- Which free models are live right now? (cached for the session) --- */
async function liveFreeModels(){
  if (S.liveFree) return S.liveFree;
  try {
    var lc = new AbortController(); setTimeout(function(){ lc.abort(); }, 8000);
    var res = await fetch(AI.proxy ? AI.proxy.replace(/chat$/, 'models') : AI.modelsUrl, { signal: lc.signal });
    if (!res.ok) throw new Error('models ' + res.status);
    var data = await res.json();
    var free = (data.data || []).filter(function(m){
      var p = m.pricing || {};
      var textIn  = !m.architecture || !m.architecture.output_modalities || m.architecture.output_modalities.indexOf('text') > -1;
      return textIn && (+p.prompt === 0) && (+p.completion === 0) && (m.context_length || 0) >= 16000;
    });
    if (AI.speed === 'fast') free = free.filter(function(m){ return !SLOW_PATTERNS.test(m.id); });
    var ordered = [];
    var prefs = FREE_PREFERENCE.slice();
    if (AI.speed === 'quality') prefs.sort(function(a,b){ return (SLOW_PATTERNS.test(b)?1:0) - (SLOW_PATTERNS.test(a)?1:0); });
    prefs.forEach(function(pref){
      free.forEach(function(m){ if (m.id.indexOf(pref) === 0 && ordered.indexOf(m.id) === -1) ordered.push(m.id); });
    });
    free.sort(function(a,b){ return (b.context_length||0) - (a.context_length||0); })
        .forEach(function(m){ if (ordered.indexOf(m.id) === -1) ordered.push(m.id); });
    if (ordered.indexOf('openrouter/free') === -1) ordered.push('openrouter/free');
    S.liveFree = ordered;
  } catch (e) {
    // OpenRouter could not be asked; fall back to the list in this file.
    S.liveFree = MODELS.filter(function(m){ return m.free && m.id !== 'auto' && !(AI.speed === 'fast' && SLOW_PATTERNS.test(m.id)); })
                       .map(function(m){ return m.id; });
  }
  return S.liveFree;
}

/* Candidates to try, in order. Auto = live free models; a chosen model
   still gets the free router as a last resort. */
async function candidateModels(){
  var base = (AI.primary || []).slice(0, 3).concat(['openrouter/free']);
  if (S.model && S.model !== 'auto') return [S.model].concat(base.filter(function(m){ return m !== S.model; }));
  // Fast path: a fixed, reliable chain — no extra network round-trip before
  // the question is even sent, which is what used to make the first answer slow.
  if (!AI.useFreeFirst && AI.primary && AI.primary.length)
    // paid chain first, then free engines that handle Devanagari well —
    // a key without credit (402) simply falls through to the free ones
    // v39.3: deepseek-chat-v3-0324:free, llama-3.3-70b-instruct:free and gemma-3-27b-it:free
    // were retired by OpenRouter (confirmed from the live error: "This model is unavailable
    // for free"). Replaced with models OpenRouter's /models?pricing=free lists today.
    /* v39.6: named free models keep being retired (deepseek-v3-0324:free, llama-3.3-70b:free, gemma-3-27b:free,
       glm-4.5-air:free; qwen3-235b deprecated 9 Oct 2026). openrouter/free always routes to whichever free model is live. */
    return base;
  var live = await liveFreeModels();
  return live.slice(0, 4);
}

function quotaLeft(){
  if (window.GG_OPEN) return Infinity;   /* v44.32 */
  if (window.GG_NEEDS_ACCESS) return 999;   /* v41 (N5): testing mode - one level for every tester */
  var p = PLANS[S.plan] || {}; if (!p.quota) return Infinity;
  var day = new Date().toISOString().slice(0,10), rec = {};
  try { rec = JSON.parse(LS.get('gg.quota') || '{}'); } catch(e){}
  if (rec.day !== day) rec = { day:day, used:0 };
  return p.quota - (rec.used || 0);
}
function quotaUse(){
  var day = new Date().toISOString().slice(0,10), rec = {};
  try { rec = JSON.parse(LS.get('gg.quota') || '{}'); } catch(e){}
  if (rec.day !== day) rec = { day:day, used:0 };
  rec.used = (rec.used || 0) + 1; LS.set('gg.quota', JSON.stringify(rec));
}

/* Does the question name a Vishay that is classified but has no references anywhere yet?
   v43: counted from the names index (Vishay 1's references are in kosh-data.js, Vishays 2-7's in the printed Parts).
   Today every Vishay has references, so this speaks only for a Vishay listed before its references exist. */
function subjectWithoutRefs(q){
  var v = namedVishay(q); if (!v) return null;
  var L = KN.k.filter(function(e){ return e.v === v; });
  if (!L.length || L.some(function(e){ return e.n; })) return null;
  return { vishay:vishayShow(v), name:vishayShown(vishayShow(v)), count:L.length };
}
/* v43 cards round (19 Oct 2026): the स्वरूप passage(s) of the chosen sub-subject come first, as labelled cards, as v42
   drew them (leadPassages: the first SWAROOP_SHOW=2 passages of the best kind - स्वरूप, else लक्षण, व्याख्या, ...).
   The heading (name and number) and every card are built from the same record t, so a heading can never belong to
   another sub-subject. Each card: its type, the text in quote marks (once), folded with real buttons when long, the
   granth label, and the v42 tools (previous / next, Source, Nearby, Save). */
/* v44.49: aside = the question is not about this sub-subject; a passage for it only stands there (leshya in a passage recorded under पंडितमरण). Its स्वरूप keeps
   its place (rule of 16 Oct 2026), but folded, with a line that says why it is there */
function ggAside(t, p){   /* by the reading of the question: its sub-subjects and its words in the letters of the Kosh; no list by hand */
  if (!p || !p.terms || !p.terms.length || (p.subs || []).slice(0, 4).indexOf(t.no) > -1) return false;
  var n = HN(t.dev); return !p.terms.some(function(w){ w = HN(w); return w.length > 2 && (n.indexOf(w) > -1 || w.indexOf(n) > -1); });
}
function showLeadCards(t, aside){
  var L = leadPassages(t); if (!L.length) return null;
  var box = push('ai', ''), body = box.querySelector('.m-body');
  box.classList.add('m-cards'); box.setAttribute('data-no', t.no);
  var h = document.createElement('p'); h.className = 'sw-head';
  h.innerHTML = '<span class="sh-type">' + esc(window.ggTypeShow ? ggTypeShow(L[0].t) : L[0].t) + '</span> <span class="dev">' + esc(t.dev) + '</span> <span class="sw-no">' + esc(t.no) + '</span>';
  body.appendChild(h); var into = body;
  if (aside){ into = document.createElement('details'); into.className = 'sw-aside'; var sm = document.createElement('summary'); sm.setAttribute('data-i18n-own', ''); sm.textContent = window.ggI18n ? ggI18n.t('The passages for your question stand under this sub-subject. Show what it is itself') : 'The passages for your question stand under this sub-subject. Show what it is itself'; into.appendChild(sm); body.appendChild(into); }
  L.forEach(function(s){
    var i = t.sc.indexOf(s);
    into.appendChild(window.koshResearch && koshResearch.shlokaBox ? koshResearch.shlokaBox({ t:t, s:s, i:i }) : plainLeadCard(t, s));
  });
  return box;
}
/* the same card where the research tools are not loaded */
function plainLeadCard(t, s){
  var c = document.createElement('div'); c.className = 'shloka'; c.setAttribute('data-no', t.no);
  c.innerHTML = '<div class="sh-head"><span class="sh-type">' + esc(window.ggTypeShow ? ggTypeShow(s.t) : s.t) + '</span></div>' +
    '<blockquote class="sh-text dev">' + ggFoldHTML(ggCardText(s), { quotes:true, cls:'sh-q' }) + '</blockquote>' +
    (s.g && s.g.length ? '<p class="sh-addr">' + esc(ggCardAddr(s)) + '</p>' : '');
  return c;
}
/* the text of a card: the passage as stored, without a last line "[granth]" that only repeats the label shown under it */
function ggCardText(s, text){
  /* v44.3 (A4b): the passage itself is arranged by the shared ggArrange (gg-arrange.js), as in Browse; a quote taken out of an
     answer (text given and different from the passage) keeps the older rule below */
  if ((text == null || text === s.s) && typeof ggArrange === 'function') return ggArrange(s).text.trim();
  var x = String(text == null ? s.s : text).trim(), m = x.match(/\n\s*\[([^\]\n]+)\]\s*$/);
  if (m && (s.g || []).some(function(g){ return String(g).trim() === m[1].trim(); })) x = x.slice(0, m.index).trim();
  return x;
}
/* v44.3 (A4b): the grey granth line under a card - the chips of the same ggArrange when the card shows the passage itself */
function ggCardAddr(s, text){ return (((text == null || text === s.s) && typeof ggArrange === 'function') ? ggArrange(s).chips : (s.g || [])).join('; '); }
/* v40 (A1): every quoted passage in an answer must be found in the references that answer was given.
   Text is compared after removing spaces and punctuation, as overlapping runs of 6 letters.
   Tested on sub-subject 1.22: faithful quote 100%, one word changed 92%, invented "scripture" 3%. */
function normDev(s){ return String(s || '').replace(/[\s\u200c\u200d"\u201c\u201d'\u2018\u2019\u00ab\u00bb\[\]\(\)\{\}\u0964\u0965,.;:\-\u2013\u2014\u2026]/g, ''); }
function verifyQuotes(answer, refs){
  var ctx = normDev((refs || []).map(function(t){ return (t.sc || []).map(function(x){ return typeof x.s === 'string' ? x.s : (x.s && x.s.s) || ''; }).join(' '); }).join(' '));
  var have = {}; for (var i = 0; i + 6 <= ctx.length; i++) have[ctx.substr(i, 6)] = 1;
  var segs = [], re = /["\u201c\u00ab]([^"\u201d\u00bb]{30,}?)["\u201d\u00bb]/g, m;
  while ((m = re.exec(answer))){ if ((m[1].match(/[\u0900-\u097F\u0A80-\u0AFF]/g) || []).length >= 25) segs.push(m[1]); }
  var out = { checked:segs.length, verified:0, altered:0, missing:0, stripped:answer };
  segs.forEach(function(sg){
    var n = normDev(sg), tot = 0, hit = 0;
    for (var j = 0; j + 6 <= n.length; j++){ tot++; if (have[n.substr(j, 6)]) hit++; }
    var r = tot ? hit / tot : 0;
    if (r >= 0.9) out.verified++;
    else if (r >= 0.6) out.altered++;
    else { out.missing++; out.stripped = out.stripped.split(sg).join('[passage removed: not found in the Kosh]'); }
  });
  return out;
}
/* v41 (N1): the परिचय card - the institute's own description of the matched sub-subject, verbatim from the
   Kosh data, placed by the page ABOVE the AI text on every answer. An AI model cannot be forced to begin
   with it; the page can. In Gujarati the Gujarati text is used where the data has it. */
/* the परिचय of a sub-subject = the passage the data types \u092a\u0930\u093f\u091a\u092f (the printed book's box: Gujarati, then Hindi),
   exactly as stored. Where a sub-subject has none (1.14, and Vishay 2 to 4), the institute's Hindi/Gujarati
   description is used instead. */
function parichayText(t){
  /* v42: Parts built from the printed books (Part 2 on) keep the परिचय box in its own field, t.parichay
     (parichay_gu, parichay_hi, ai_context_only) - never in t.sc, so it can never become a card or a quote. */
  var bx = t && t.parichay;
  if (bx && (bx.parichay_hi || bx.parichay_gu)){
    return { text:[bx.parichay_gu, bx.parichay_hi].filter(Boolean).join('\n'), hi:bx.parichay_hi || bx.parichay_gu, book:true };
  }
  /* the printed book's परिचय box = the passage the data types परिचय (Gujarati, then Hindi). It is CONTEXT for the
     AI only and is never shown above an answer. The Hindi half is what the AI reads. */
  var p = t && (t.sc || []).filter(function(s){ return s.t === 'परिचय'; })[0];
  if (p && p.s){
    var full = String(p.s).replace(/\s*\[[^\]]*\]\s*$/, '').trim();
    var hi = full.split(/\n+/).filter(function(l){ return (l.match(/[ऀ-ॿ]/g) || []).length > (l.match(/[઀-૿]/g) || []).length; }).join('\n');
    return { text:full, hi:hi || full, book:true };
  }
  var d = t && (t.hi || t.gu); return d ? { text:d, hi:t.hi || d, book:false } : null;
}
/* v41.2: what the reader sees FIRST on every answer is the स्वरूप passage(s) of the matched sub-subject, placed by
   the page itself (an AI cannot be forced to begin with them; the page can). Where a sub-subject has no स्वरूप,
   the next best kind (लक्षण, व्याख्या, ...) is used. The book's परिचय box is excluded from these. */
var SWAROOP_SHOW = 2;
var LEAD_RANK = { 'स्वरूप':0, 'लक्षण':1, 'सान्वर्थलक्षण':1, 'व्याख्या':2, 'विकल्पवाची':3, 'पर्यायवाची':4, 'व्युत्पत्तिअर्थ':5 };
function quotable(t){ return ((t && t.sc) || []).filter(function(s){ return s.t !== 'परिचय'; }); }
/* v43: a long passage, for the AI only, as consecutive parts of at most `lim` letters, broken after a danda, a full stop
   or a space where possible. The parts joined give back the passage exactly, so every part is part of the same
   passage and keeps its label. */
/* v44.49: the places [from, to) of the verses of a text: "half । half ।।12।।", the number included (the double danda is mostly typed as two single ones), and every double danda with its number.
   No part of a passage and no quotation begins or ends inside one. A short pair of prose sentences that ends a paragraph looks the same and is kept together too; that does no harm */
var VERSE = /(?:[^।॥|\n]{15,130}।(?!।)[ \t]*\n?[^।॥|\n]{8,130})?(?:॥|।।|\|\|)(?:\s*[\d०-९૦-૯][\d०-९૦-૯\s,.\-–/]{0,12}(?:॥|।।|\|\|))?/g;
function verseSpans(t){ var out = [], m; VERSE.lastIndex = 0; while ((m = VERSE.exec(t))) out.push([m.index, m.index + m[0].length]); return out; }
function passageParts(text, lim){
  var out = [], s = String(text || '');
  while (s.length > lim){
    var cut = -1, win = s.slice(0, lim);
    ['॥', '।', '. ', ' '].some(function(m){ var i = win.lastIndexOf(m); if (i > lim * 0.6){ cut = i + m.length; return true; } return false; });
    if (cut < 0) cut = lim; var V = verseSpans(s.slice(Math.max(0, cut - 300), cut + 300)).filter(function(v){ var k = Math.min(300, cut); return k > v[0] && k < v[1]; })[0]; if (V) cut += V[1] - Math.min(300, cut);
    out.push(s.slice(0, cut)); s = s.slice(cut);
  }
  if (s) out.push(s);
  return out;
}
/* the k parts sharing the most words with the question (in book order); the first k when nothing matches */
function bestParts(parts, q, k){
  var words = String(q || '').toLowerCase().split(/[^\wऀ-ॿ઀-૿]+/).filter(function(w){ return w.length > 2; });
  var sc = parts.map(function(p, i){ var low = p.toLowerCase(), n = 0; words.forEach(function(w){ if (low.indexOf(w) > -1) n++; }); return { i:i, n:n }; });
  var best = sc.slice().sort(function(a, b){ return b.n - a.n || a.i - b.i; }).slice(0, k);
  if (!best.length || !best[0].n) best = sc.slice(0, k);
  return best.map(function(x){ return x.i; }).sort(function(a, b){ return a - b; });
}
function leadPassages(t){
  var sc = quotable(t).map(function(s, i){ return { s:s, i:i }; });
  sc.sort(function(x, y){
    var rx = LEAD_RANK.hasOwnProperty(x.s.t) ? LEAD_RANK[x.s.t] : 2.5, ry = LEAD_RANK.hasOwnProperty(y.s.t) ? LEAD_RANK[y.s.t] : 2.5;
    return rx - ry || x.i - y.i;
  });
  return sc.slice(0, SWAROOP_SHOW).map(function(x){ return x.s; });
}
function leadText(t){
  var L = leadPassages(t); if (!L.length) return '';
  return t.dev + ' (reference ' + t.no + '):\n' + L.map(function(s){ return '"' + String(s.s).trim() + '"'; }).join('\n\n') + '\n\n';
}
/* v40 (A4): one plain line under every answer saying what was checked */
function addVerifyNote(box, got, hadLead){
  if (!box || !got) return;
  var v = got.ver, msg, warn = false;
  if (v && v.altered){ msg = 'A quoted passage differs slightly from the Kosh text; compare it with the reference. The translation and explanation are the AI\u2019s reading.'; warn = true; }
  else if (hadLead && v && v.verified) msg = 'The opening passage is taken directly from the Kosh, and the other passages quoted were checked word for word. The translation and explanation are the AI\u2019s reading.';
  else if (hadLead) msg = 'The opening passage is taken directly from the Kosh. The translation and explanation are the AI\u2019s reading.';
  else msg = 'No scriptural passage is recorded for this sub-subject yet, so none is shown. The explanation is the AI\u2019s reading of the institute\u2019s text.';
  var p = document.createElement('p'); p.className = 'm-verify' + (warn ? ' warn' : ''); p.textContent = msg;
  var body = box.querySelector('.m-body');
  if (body && body.parentNode) body.parentNode.insertBefore(p, body.nextSibling); else box.appendChild(p);
}
/* v40 (A2): a short follow-up keeps the previous question's references */
/* v43 round 10: a style request on the last answer ("explain simpler", "like a toddler", "give an example", "shorter", "in Hindi",
   "why?", "what does that mean", "but you didn't explain ...") is a follow-up too: the same Kosh texts, no re-matching, no router */
var STYLE_FOLLOW_RE = /\bsimpl|\beasier\b|\beasy\b|\bplain(?:er|ly)?\b|\blayman|\btoddler|\bchild\b|\bkids?\b|\bbeginner|\bbasics?\b|\bexamples?\b|\banalogy|\billustrat|for instance|\bshort(?:er|ly)?\b|\bbrief(?:ly|er)?\b|\bsummar|\blonger\b|more detail|\belaborate|in hindi|in gujarati|in english|\bwhy\b|what does (?:that|this|it) mean|meaning of (?:that|this)|\bagain\b|\brepeat\b|step by step|सरल|आसान|बच्चे|उदाहरण|छोटा|संक्षेप|हिंदी में|हिन्दी में|गुजराती में|अंग्रेज़ी में|क्यों|मतलब|फिर से|समझ में नहीं|સરળ|સહેલ|બાળક|ઉદાહરણ|ટૂંક|ગુજરાતીમાં|હિન્દીમાં|અંગ્રેજીમાં|કેમ|મતલબ|ફરી|સમજાયું નહીં/i;
var STYLE_LONG_RE = /didn'?t|did not|you (?:did|said|wrote|gave|explained)|not explain|like (?:a|an) (?:toddler|child|kid|beginner|\d+[- ]?year[- ]?old)|as if (?:i|to)/i;
var EARLIER_RE = /\b(?:first|second|third|earlier|before|previous(?:ly)?|beginning|above|both|all of (?:them|these|those)|you (?:said|told|mentioned|wrote)|we (?:discussed|spoke|talked)|pehle|pahle|pichhl[ie]|pahela)\b|पहले|पहली|पहला|पिछल|ऊपर|दोनों|आपने|પહેલ|અગાઉ|ઉપર|બંને|તમે/i;
/* v44.45 THE WHOLE CONVERSATION goes with a question: the last turns as they were, the older ones in short (every question, the first lines of its answer, the sub-subjects it rested on) */
function ggCites(m){ return m.cites && m.cites.length ? ' [from: ' + m.cites.map(function(n){ var t = byNo(n) || KN_BY[n]; return n + (t ? ' ' + (t.dev || t.d) : ''); }).join(', ') + ']' : ''; }
/* the last count belongs to its conversation (which histSave may just have opened) */
function ggFindKeep(){ if (window.koshResearch) ggAll.last('k:' + (LS.get('gg.chatCur') || ''), S.lastFind); }
function ggTurns(){
  var L = chat.slice(Math.max(0, chat.findIndex(function(m){ return m.role === 'me'; }))).filter(function(m){ return (m.role === 'me' || m.role === 'ai') && m.text && m.text.indexOf('Reading ') !== 0; }), i = Math.max(0, L.length - 7), old = '', out;
  if (!L.slice(0, i).some(function(m){ return m.role === 'me'; })) return L.slice(i).map(function(m){ return { role:m.role, text:m.text + ggCites(m) }; });
  out = L.slice(i).map(function(m){ return { role:m.role, text:m.text + ggCites(m) }; });
  L.slice(0, i).forEach(function(m){ old += (m.role === 'me' ? 'Reader: ' : 'Answer: ') + m.text.replace(/\s+/g, ' ').slice(0, m.role === 'me' ? 400 : 500) + ggCites(m) + '\n'; });
  return [{ role:'me', text:'EARLIER IN THIS CONVERSATION, in short (for memory only, not a question):\n' + old.slice(-12000) }].concat(out);
}
/* the same as plain text, for the router; without the question that is being asked */
function ggTalk(max){ var L = ggTurns(); if (L.length && L[L.length - 1].role === 'me') L.pop(); return L.map(function(m){ return (m.role === 'me' ? 'Reader: ' : 'Answer: ') + m.text.replace(/\s+/g, ' ').slice(0, /^EARLIER/.test(m.text) ? 6000 : 700); }).join('\n').slice(-max); }
function isFollowUp(q, refs){
  var qt = q.trim(), w = qt.split(/\s+/).length;
  if (/^(explain|elaborate|more|why|how so|simplif|summar|and |what about|tell me more|in detail|clarify|meaning|example|give an example|continue|go on|this|that|it\b|again|translate|in hindi|in gujarati|in english|और|इस|यह|वह|क्यों|समझा|विस्तार|અને|આ|તે|કેમ|સમજાવ|વિસ્તાર)/i.test(qt) && w <= 10) return true;
  if (S.lastRefs && S.lastRefs.length && !/\d+\.\d+/.test(qt) && ((w <= 10 && STYLE_FOLLOW_RE.test(qt)) || (w <= 14 && STYLE_LONG_RE.test(qt)))) return true;
  /* v43 round 9 (25 Oct 2026): a short question keeps the earlier scope only when it names no new topic - every word of
     it that carries meaning was in the previous question or is part of the previous sub-subject's name. "Shatrunjay
     court case?" after a question on theft is a new question, and goes its own way. */
  if (w > 4 || (refs || []).some(function(t){ return t.sc && t.sc.length; })) return false;
  var prev = (ggToDev(String(S.prevQ || '')) + ' ' + (S.lastRefs || []).map(function(t){ return (t.dev || '') + ' ' + (t.en || ''); }).join(' ')).toLowerCase();
  var words = ggToDev(qt).toLowerCase().split(/[^\wऀ-ॿ઀-૿]+/).filter(function(x){ return x.length > 2 && !ASK_STOP[x] && !/^(this|that|more|why|what|how|explain|about|does|the|and|say|says|mean|means|kosh)$/.test(x); });
  return words.every(function(x){ return prev.indexOf(x) > -1 || (x.length > 3 && prev.indexOf(ggSkel(ggTranslit(x))) > -1); });
}

/* v39.4: read the answer text however the provider shapes it (a plain string, or a list of
   {text} parts as some providers return) - never assume message.content is a string. */
function messageText(data){
  var m = data && data.choices && data.choices[0] && data.choices[0].message;
  if (!m) return '';
  var c = m.content;
  if (Array.isArray(c)) c = c.map(function(p){ return (p && (p.text || p.content)) || ''; }).join('');
  return typeof c === 'string' ? c : '';
}

/* v44.47: after a look-up the passages stand above already: the explanation leads, its proofs are folded under it */
function ggLean(box){
  var pr = box.querySelector('.m-proofs'), b = box.querySelector('.m-body'); if (!pr || !b) return;
  var d = document.createElement('details'), s = document.createElement('summary'); d.className = 'm-all-l m-lean'; s.setAttribute('data-i18n-own', ''); s.textContent = window.ggI18n ? ggI18n.t('The passages this rests on') : 'The passages this rests on';
  d.appendChild(s); d.appendChild(pr); box.insertBefore(d, b.nextSibling);
}
/* v44.47 (gg-desk.js): "in simple words", "in Gujarati please": the last checked answer once more. Nothing new is searched; the summary passes its check again (gg-sum.js) or is translated (gg-lang.js) */
window.ggDeskPage = {
  sources:function(){ var out = []; ((S.lastResult && S.lastResult.points) || []).forEach(function(p){ p.proofs.forEach(function(x){ if (x.kind === 'parichay') return; var t = (x.no && KN_BY[x.no] ? x.no + ' ' + KN_BY[x.no].d + ' · ' : '') + x.label; if (!out.some(function(y){ return y.t === t; })) out.push({ t:t, href:x.no ? '#browse/' + x.no.split('.')[0] + '/' + x.no : '' }); }); }); return out; },
  again:async function(a, q, shown){
    var r = S.lastResult; if (!r || S.run) return false; var v = JSON.parse(JSON.stringify(r)), b0 = v.base, lang = a.lang || v.tl || '', ta = document.getElementById('aiIn'); ta.value = ''; if (!shown) push('me', q);
    if (b0){ v.direct = b0.direct; v.points.forEach(function(p, i){ if (b0.points[i]) p.text = b0.points[i].text; }); delete v.base; delete v.tl; }
    var run = groundStart(); groundWait(run);
    try { if (a.role || b0) await ggSum.add(v, run, v.wl || 'English', a.role || v.role); if (lang && lang !== v.wl && window.ggLang && !run.stopped) await ggLang.out(v, run, lang); } finally { if (!run.stopped) run.done(); }
    if (run.stopped) return true; var t = ggSum.text(v), box = push('ai', t); ggSum.place(box, v, function(t2){ if (S.run) return; ta.value = t2; window.askAI(); }); S.lastResult = v; quotaUse(); histSave(q, t, []); return true;
  }
};
async function askAI(){
  /* v43: while an answer is being prepared the Ask button is Stop: a click stops at once (Enter does nothing) */
  if (S.run){ if (!(window.event && window.event.type === 'keydown')) ggStop(); return; }
  var ta = document.getElementById('aiIn');
  var q  = ta.value.trim(); if (!q) return;
  /* v40 (U3): signed out = no answers. This is a door, not a lock: until accounts are checked on the
     server (G3), anyone can edit browser storage. The server still limits every visitor to 30 an hour. */
  if (!S.user){
    try { sessionStorage.setItem('gg.pendingQ', q); } catch(e){}
    if (typeof window.openAuth === 'function') window.openAuth('ask'); else location.href = '/?auth=old';
    return;
  }
  if (window.GG_NEEDS_ACCESS && !window.GG_ACCESS){
    var code = window.ggTools && ggTools.dialog ? await ggTools.dialog({ title:'Access code', body:'This copy of the Kosh is in testing inside the institute. Enter the access code you were given.', input:true, placeholder:'access code', ok:'Continue' }) : prompt('Access code');
    if (!code) return;
    window.GG_ACCESS = String(code).trim(); try { localStorage.setItem('gg.access', window.GG_ACCESS); } catch(e){}
  }
  if (quotaLeft() <= 0){
    push('me', q); ta.value = '';
    push('ai', 'The Free plan allows three questions a day, and today\'s are used. Come back tomorrow, or see Plans in the top bar (or My account → My subscription) to move to a larger plan.');
    return;
  }
  if (window.ggArticle && ggArticle.offer(q)) return;   /* v44.16: the question asks for an article or a thesis: the reader chooses which */
  ta.value = '';
  var asked = push('me', q);

  S.askQ = q;
  S.route = null; S.how = ''; S.analogy = false; S.verseHits = []; S.mean = null; S.fell = null; S.fellOnce = false; S.multi = null; S.article = null; S.style = window.ggStyle ? ggStyle(q) : null;   /* round 13: nearest-principle mode is decided by the router */   /* v43 round 10: style request / audience in the question */
  var refs = retrieve(q, 3);
  /* v44.45 (gg-all.js): "how many", "find all", "list every" is counted in the whole text first. A question about places is answered by that list alone; the same
     "how many kinds" question gets the checked answer it had before; every other one goes on, and the AI is told the count */
  /* v44.47 (gg-desk.js): what is asked is read first. What the Kosh RECORDS on a thing (its passages under their heads, those of each of its kinds, those of one granth) is
     looked up in its table and shown complete; the AI then explains those passages and nothing else */
  S.look = null; var desk = null, deskBest = null;
  if (window.ggDesk){
    desk = await ggDesk.plan(q, { subs:(S.lastRefs || []).slice(0, S.lastMulti || 1).map(function(t){ return t.no; }) });
    if (desk && desk.k === 'what'){ deskBest = desk; desk = null; }
    if (desk && desk.k !== 'kinds'){
      var kb = push('ai', ''); chat.pop(); await ggDesk.card(desk, kb); S.look = desk;
      if (desk.k !== 'look'){ var kt = ggDesk.text(desk); chat.push({ role:'ai', text:kt }); histSave(q, kt, desk.subs); brief({ q:q, status:'answered', box:kb, message:kt, level:'min', how:'look-up' }); S.prevQ = q; S.look = null; return; }
    }
  }
  S.find = null; var was = window.ggAll && !S.look ? ggAll.kept(q) : null, fk = window.koshResearch ? 'k:' + (LS.get('gg.chatCur') || '') : 'k:';
  if (window.ggAll && !S.look){
    var fv = await ggAll.run(q, ['kosh'], S.lastFind || ggAll.last(fk), desk && desk.k === 'kinds' ? { force:{ kind:'kinds', words:[desk.word] } } : null);
    if (fv && fv.stopped) return;
    if (fv && fv.failed && fv.kind === 'places'){ ggOwnWords(push('ai', 'The count could not be made just now. Please try again.')); return; }
    if (fv && !fv.failed){
      var fb = push('ai', ggAll.text(fv)); chat.pop(); ggAll.card(fv, fb); S.lastFind = fv;
      if (fv.kind === 'places'){ chat.push({ role:'ai', text:ggAll.facts(fv, 1500).replace(/^- /, '') }); histSave(q, ggAll.text(fv), fv.subs.slice(0, 12).map(function(x){ return x[0]; })); ggFindKeep(); brief({ q:q, status:'answered', box:fb, message:ggAll.text(fv), level:'min', how:'count' }); S.prevQ = q; return; }
      S.find = fv;
    }
  }
  /* v43 (quality fix): a question about the whole Kosh or a whole Vishay gets the overview of the names; a short
     follow-up ("explain more", "why?") keeps the previous sub-subject; a question that identifies no sub-subject
     gets the 5 closest as choices, and nothing is sent to the AI. */
  var ov = S.find || S.look || was ? null : overviewScope(q, refs), vm = vishayMention(q), namedSub = (S.rankAll || []).some(function(x){ return x.named; });
  /* v43 Vishay overview round (20 Oct 2026): "vishay 1", lists, ranges, "all vishays" name a scope by number, with or
     without an overview word; a bare "vishay" means the page's Vishay, or asks the reader which one */
  if (vm.word && !namedSub && !S.find && !S.look && !was){
    if (vm.vs.length){ if (!ov || !ov.nos) ov = scopeFromMention(vm); }
    else if (!ov){ if (pageVishay()) ov = { v:pageVishay() }; else { chooseVishay(q); if (window.ggBriefDone) ggBriefDone({ q:q, status:'no answer', message:'The question did not say which Vishay; the reader was offered Vishay 1 to 7.' }); return; } }
  }
  /* a follow-up ("and …", "what about …", "और …") that names nothing keeps the previous mode and scope */
  if (!ov && !namedSub && !S.find && !S.look && !was && FOLLOW_RE.test(q) && S.lastOv) ov = S.lastOv;
  if (ov){ var ovBox = showOverview(ov, q); if (window.ggBriefDone) ggBriefDone({ q:q, status:'overview', box:ovBox, ov:ov }); return; }   /* built by the page from the names index; no AI call */
  /* v44.16 hybrid search: a verse or line of the Kosh typed or pasted into the question decides by itself - its own sub-subject answers, and the
     passage is shown exactly as stored. A question that names a sub-subject by number keeps that sub-subject. */
  S.quoted = null;
  if (window.ggQuoted && !S.look && !/(^|[^\d.])\d{1,2}\.\d{1,3}(?![\d.])/.test(ggDigits(q))){ try { S.quoted = await ggQuoted(q); } catch (eq) { console.warn('[Kosh] quoted passage search failed', eq); } }
  /* v44.45: words that point further back than the last answer ("the first one", "what you said earlier") are read by the router, which has the whole conversation */
  var back = chat.filter(function(m){ return m.role === 'me'; }).length > 2 && EARLIER_RE.test(q);
  /* v44.48 (gg-mind.js, api/_mind.js): one call reads the question in the light of the conversation and of the contents of the whole Kosh, AND searches all its passages in
     several wordings. Without it (null: no server, an error) the older ways below do the same work as before */
  var M = null;
  if (window.ggMind && !S.look && !was){
    var mr = groundStart(); groundWait(mr, 'Reading your question…');
    try { M = await ggMind.read(q, { talk:ggTalk(9000), from:['kosh'], run:mr, first:function(f){ return ggMind.firstBox(f, q, mr); } }); } finally { mr.done(); ggMind.firstGone(); }   /* v44.49: the nearest passages bridge the time of the reading; then the स्वरूप passages stand first, as always */

    if (mr.stopped) return;
    if (M && M.fatal){ var mf = push('ai', groundError(M.fatal)); brief({ q:q, status:'failed', box:mf, message:mf.querySelector('.m-body').textContent, level:(window.ggLevel ? ggLevel() : 'min'), how:'mind' }); return; }
  }
  var mp = (M && M.plan) || {}, mr2 = null;
  if (M){
    if (mp.respect === 'decline'){ var rd = ggRefuse(q, 'decline'); brief({ q:q, status:'refused', box:rd, message:rd.querySelector('.m-body').textContent, level:'min', how:'mind', refused:'decline' }); return; }
    /* a greeting, a wish about the last answer, words that say nothing, or several questions at once: answered as gg-desk.js answers them */
    if ((mp.talk || mp.unclear) && !S.quoted && window.ggDesk){ var lm0 = chat[chat.length - 1]; if (lm0 && lm0.role === 'me') chat.pop(); var tb = push('ai', ''); chat.pop(); ggDesk.talkCard(mp.talk ? 'talk' : 'unclear', tb, function(t){ if (S.run) return; ta.value = t; window.askAI(); }); return; }
    if (mp.again && S.lastResult && !S.quoted && await ggDeskPage.again({ role:mp.to ? '' : 'student', lang:mp.to || '' }, q, true)) return;
    if (mp.asks && mp.asks.length > 1 && !S.inQueue && !S.find && window.ggDesk){ var la = chat[chat.length - 1]; if (la && la.role === 'me') chat.pop(); asked.remove(); ggOwnWords(push('ai', 'Your questions are answered one after the other.')); chat.pop(); ggDesk.queue(mp.asks); return; }
    mr2 = ggMind.route(q, M);
    if (mr2.route.refused && !S.quoted && !S.find){ var ro = ggRefuse(q, 'out'); brief({ q:q, status:'refused', box:ro, message:ro.querySelector('.m-body').textContent, level:'min', how:'mind', route:mr2.route, refused:'out', secs:0 }); return; }
    /* the passages that the Kosh records on a thing are asked for: looked up in its table, shown complete */
    if (window.ggDesk && !S.quoted && !S.find && !mp.kind && !(mp.parts || []).length){
      var o4 = mp.look ? await ggDesk.of(mp.look, q) : await ggDesk.withSubs(q, mr2.refs.slice(0, mr2.many).map(function(t){ return t.no; }));
      if (o4){ var kb4 = push('ai', ''); chat.pop(); await ggDesk.card(o4, kb4); S.look = o4; }
    }
  }
  if (S.look){
    var ln = S.look.subs.length ? S.look.subs : ggDesk.kinds(S.look).slice(0, 1); refs = ln.slice(0, 4).map(function(n){ return entryRec(KN_BY[n]); }); S.how = 'look-up'; S.verseHits = await ggDesk.hits(S.look);
    S.route = { how:'look-up', terms:[], refs:refs, compare:refs.length > 1, restated:S.look.on ? ggDesk.say(S.look) : '' };
  }
  else if (was && was.nos && was.nos.every(function(n){ return KN_BY[n]; })){ refs = was.nos.map(function(n){ return entryRec(KN_BY[n]); }); S.how = 'kept'; S.analogy = !!was.analogy; S.route = { how:'kept', terms:[], refs:refs, compare:was.many > 1 }; }
  else if (S.quoted){ refs = [S.quoted.t].concat(S.quoted.also); S.how = 'quoted'; S.verseHits = [S.quoted.hit]; }
  else if (M && mr2.refs.length){ refs = mr2.refs; S.route = mr2.route; S.how = 'mind'; }
  else if (S.lastRefs && S.lastRefs.length && !back && isFollowUp(q, refs) && !namedSub){ refs = S.lastRefs; S.how = 'follow-up'; S.analogy = !!S.lastAnalogy; S.verseHits = S.lastVerseHits || []; }   /* v44.21: with the verses that answer was built on */   /* v40 (A2); round 10: no re-matching, no router */
  else if (window.ggRoute){
    /* v43 round 10: name match -> English keywords -> one small routing call (Min engine); a question outside the Kosh's purpose,
       or one meant to insult, gets a short polite refusal that costs only that call */
    var rt = back && !namedSub ? await ggRoute(q, [], false, { force:true }) : await ggRoute(q, refs, namedSub);
    if (rt.stopped) return;
    if (rt.fatal){ var fb = push('ai', groundError(rt.fatal)); brief({ q:q, status:'failed', box:fb, message:fb.querySelector('.m-body').textContent, level:(window.ggLevel ? ggLevel() : 'min'), how:rt.how, route:rt }); return; }
    refs = rt.refs; S.how = rt.how; S.analogy = !!rt.analogy;   /* round 13 */
    /* v44.47: everyday words, or another spelling: the router found the sub-subject, the question asks for its passages or its definition */
    var o3 = window.ggDesk && refs.length && !rt.refused && !S.analogy ? await ggDesk.withSubs(q, refs.slice(0, rt.compare ? 4 : 1).map(function(t){ return t.no; })) : null;
    if (o3){ var kb3 = push('ai', ''); chat.pop(); await ggDesk.card(o3, kb3); S.look = o3; }
    /* verse search step 2: only when the understand step was needed (no direct name / number / code match) and gave concepts */
    if (rt.r13 && !rt.refused && /^(router|analogy|none)$/.test(rt.how) && (rt.concepts || []).length){
      S.verseHits = await ggVerseHits(rt);
      if (S.verseHits.length && !refs.length){ var vt = byNo(S.verseHits[0].no); if (vt){ refs = [vt]; rt.refs = refs; rt.how = 'verses'; S.how = 'verses'; S.analogy = true; rt.analogy = true; } }   /* nothing chosen: the top hit's sub-subject carries the answer */
    }
    if (rt.refused){ var rb = ggRefuse(q, rt.refused); brief({ q:q, status:'refused', box:rb, message:rb.querySelector('.m-body').textContent, level:'min', how:rt.how, route:rt, refused:rt.refused, tokens:rt.tokens, cost:rt.cost, secs:0 }); return; }
  }
  else S.how = refs.length ? 'name' : 'none';
  if (!refs.length){ var nm = await noMatch(q); if (window.ggAudienceNote && nm && nm.box) ggAudienceNote(nm.box); brief({ q:q, status:'no answer', box:nm && nm.box, beyond:nm && nm.beyond, level:(window.ggLevel ? ggLevel() : 'min'), message:(window.ggKnow && ggKnow.get() !== 'kosh') ? 'The Kosh has no sub-subject on this question; the reader was offered the closest names and the Vishays.' : 'The site could not tell which sub-subject was meant; the reader was offered the closest ones.', how:S.how || 'none', route:S.route, audience:S.audience || '', tokens:(S.route && S.route.tokens) || null, cost:(S.route ? S.route.cost : null) }); return; }
  S.lastOv = null; if (S.look && S.how !== 'look-up') S.verseHits = await ggDesk.hits(S.look);
  /* v41 (N2): the AI sees ONE sub-subject - the best match - its परिचय and its passages. The other
     matches stay as "see also" chips under the answer. This is the institute's rule: every answer
     refers to that sub-subject's परिचय only. */
  /* v44.16 (owner's decision, 30 Dec 2026): when the question names or compares several sub-subjects, all of them (up to 4) */
  var many = (S.route && S.route.compare && refs.length > 1) ? Math.min(4, refs.length) : (S.how === 'follow-up' && S.lastMulti) ? S.lastMulti : 1;
  var seeAlso = refs.slice(many), primary = refs.slice(0, many); S.multi = primary;
  /* a Vishay that is classified but has no references anywhere yet: say so plainly */
  var hit = ov ? null : subjectWithoutRefs(q);
  if (hit && !refs.some(function(t){ return scN(t) > 0; })){
    push('ai', 'The Kosh classifies ' + hit.name + ' — ' + hit.count + ' sub-subjects are catalogued — but its ' +
      'scriptural references have not been entered into the database yet, so I have nothing to quote for it and will not improvise.');
    return;
  }

  /* v43 grounding (19 Oct 2026): the sub-subject's passage cards come first; the AI answers in points, each with a
     proof copied from the Kosh text it was sent, and a point is shown only if its proof is found there word for word.
     At most 2 attempts (the second with the next engine and stricter instructions); Stop cancels at once. Unverified
     text is never shown.
     v43 depth round (20 Oct 2026): 6-10 points of 2-3 sentences, lists named item by item, filler dropped; a reply cut
     off by the token limit keeps only its complete points; 40 seconds per attempt; "Explain in more detail" runs one
     more pass on the same sub-subject with the pieces already used as proof left out (groundMore). */
  var run = groundStart();
  var cites = primary.map(function(t){ return t.no; });
  /* brief research notes (22 Oct 2026): what a stopped run needs to record itself */
  S.briefCtx = { q:q, t:primary[0] || null, level:(window.ggLevel ? ggLevel() : 'min') };
  try { if (window.ggEnsurePassages) await ggEnsurePassages(refs); } catch (e0) {}
  if (run.stopped) return;
  var hadCards = !!(primary[0] && quotable(primary[0]).length), leadBox = null, apart = function(t){ return !!M && primary.length === 1 && !S.quoted && !(mr2 && mr2.named) && ggAside(t, mp); };
  if (S.look) hadCards = true;   /* the look-up stands above already */
  else if (hadCards || many > 1) primary.forEach(function(t){ if (quotable(t).length){ hadCards = true; leadBox = showLeadCards(t, apart(t)); if (leadBox) chat.pop(); } });   /* the passages, verbatim; not part of the conversation sent back */
  if (S.quoted && leadPassages(primary[0]).indexOf(S.quoted.s) < 0) ggQuotedCard(S.quoted);   /* v44.16: then the passage the reader quoted, unless it is one of them */
  groundWait(run);
  S.moreMode = null;
  var hist = ggTurns();
  S.seeAlso = seeAlso;
  if (was){ was = JSON.parse(JSON.stringify(was)); push('ai', '').querySelector('.m-body').textContent = window.ggI18n ? ggI18n.t('This was asked before. Here is the same checked answer.') : 'This was asked before. Here is the same checked answer.'; chat.pop(); }   /* v44.45: a "how many" question asked again */
  if (((S.find && S.find.fam) || deskBest) && !was){ var bh = S.find && S.find.fam ? await ggAll.listed(S.find) : primary[0] && deskBest.subs.indexOf(primary[0].no) > -1 ? await ggDesk.hits(deskBest, 5) : []; S.verseHits = bh.concat((S.verseHits || []).filter(function(h){ return !bh.some(function(x){ return x.no === h.no && x.i === h.i; }); })); }   /* v44.46: the passages that list the kinds */
  /* v44.48: the passages found go to the engine with their sentences numbered (gg-mind.js); without the mind the older way */
  var mine = (M || S.look) && window.ggMind && !was, out = was ? { result:was.result, used:'kept' } : mine ? await ggMind.kosh({ run:run, q:q, M:M, primary:primary, fixed:!!(S.look || S.quoted || (mr2 && mr2.named) || primary.length > 1), hits:S.verseHits, only:!!S.look, style:S.style, audience:S.audience,
    facts:[S.look ? ggDesk.facts(S.look) : '', S.find ? ggAll.facts(S.find, 3000) : ''].filter(Boolean), talk:ggTalk(9000), lang:(S.style && S.style.lang) || answerLang(q, primary[0]) || 'English' }) : await groundAttempts(run, ov, primary, hist, null);
  if (window.ggMind) ggMind.firstGone();   /* v44.49: the answer takes the place of the passages shown meanwhile */
  if (run.stopped) return;           /* Stop has already said so and re-enabled Ask */
  /* the answer rests on another sub-subject than the one that was thought of first: its स्वरूप stands above it, not the other's */
  if (mine && out.home && primary[0] && out.home.no !== primary[0].no){
    seeAlso = [primary[0]].concat(seeAlso).filter(function(t){ return t.no !== out.home.no; }); primary = [out.home]; S.multi = primary; cites = [out.home.no]; S.seeAlso = seeAlso; S.briefCtx.t = out.home;
    if (leadBox && leadPassages(out.home).length){ var nb = showLeadCards(out.home, apart(out.home)); if (nb){ chat.pop(); leadBox.parentNode.replaceChild(nb, leadBox); } } else if (leadBox) leadBox.remove();
  }
  /* step 5d 1 (7 Nov 2026): FALL THROUGH FROM THE ENGLISH / NAME MATCH. The direct match (no router call) picked a sub-subject
     and the engine said it does not answer the question (fit: none, nothing shown): run ONCE the same path as a question with
     no direct match - the understand step (restated question, concepts, spelling forms), the verse search over the Kosh, and
     one answer attempt on what it picks. At most one extra route call and one extra answer call. */
  if (!mine && ggFallThroughDue(out, S.how, S.fell) && !ov && primary[0] && window.ggRoute && S.route && S.route.r13){
    S.fell = { from:S.how, sub:primary[0].no };
    var rt2 = await ggRoute(q, [], false, { force:true });
    if (run.stopped || rt2.stopped) return;
    rt2.fallThrough = S.fell;
    var fellRefs = [];
    if (!rt2.fatal && !rt2.refused){
      S.verseHits = [];
      if (/^(router|analogy|none)$/.test(rt2.how) && (rt2.concepts || []).length){
        S.verseHits = await ggVerseHits(rt2);
        if (S.verseHits.length && !(rt2.refs || []).length){ var vt2 = byNo(S.verseHits[0].no); if (vt2){ rt2.refs = [vt2]; rt2.how = 'verses'; rt2.analogy = true; } }
      }
      if (run.stopped) return;
      fellRefs = rt2.refs || [];
    }
    if (fellRefs.length){
      refs = fellRefs; primary = refs.slice(0, 1); S.multi = primary; seeAlso = refs.slice(1); cites = [primary[0].no];
      S.route = rt2; S.how = rt2.how; S.analogy = !!rt2.analogy; S.briefCtx.t = primary[0];
      try { if (window.ggEnsurePassages) await ggEnsurePassages(refs); } catch (e5) {}
      if (run.stopped) return;
      if (primary[0].no !== S.fell.sub && quotable(primary[0]).length){ showLeadCards(primary[0]); chat.pop(); hadCards = true; }
      S.fellOnce = true;
      try { out = await groundAttempts(run, ov, primary, hist, null); } finally { S.fellOnce = false; }
      if (run.stopped) return;
    } else {
      S.fell.outcome = rt2.fatal ? 'route error' : rt2.refused ? 'refused: ' + rt2.refused : 'no sub-subject';
      S.route.fallThrough = S.fell; S.verseHits = [];
    }
  }
  run.done();
  ggEngineLog(q, out.used, run.log.map(function(a){ return a.model + ': ' + a.outcome; }));
  var tk = ggTokens(run.log), usedAtt = run.log.filter(function(a){ return a.used; })[0];
  if (S.route && S.route.tokens){ tk.in += S.route.tokens.in || 0; tk.out += S.route.tokens.out || 0; }   /* round 10: the router's tokens count too */
  if (out.result){
    if (S.find && !was) ggAll.keep(q, { nos:primary.map(function(t){ return t.no; }), many:primary.length, analogy:S.analogy || out.result.fit === 'analogy', result:JSON.parse(JSON.stringify(out.result)) });   /* before anything on the page is done with it */
    quotaUse(); S.lastModel = out.used;
    var shown = showGrounded(out.result.points, ov ? [] : cites, ov ? 'Ask about any of these by name or number.' : '', out.result);
    addGroundNote(shown.box, ov);
    if (out.result.fit === 'analogy') S.analogy = true; else if (out.result.fit === 'full') S.analogy = false;   /* real-engine rounds 1 and 4: the engine itself may answer by analogy; a full fit needs no label */
    if (!S.analogy && ggLeadNotInTexts(out.result.en || out.result.direct)) S.analogy = true;   /* step C 2: the lead itself says the texts do not speak of it */
    if (S.analogy && window.ggAnalogyLabel) ggAnalogyLabel(shown.box);   /* round 13: applied by analogy, said at the top */
    if (window.ggSum && out.result.sum){ ggSum.place(shown.box, out.result, function(t){ var i = document.getElementById('aiIn'); if (S.run || !i) return; i.value = t; window.askAI(); }); shown.text = ggSum.text(out.result); }   /* v44.34: the quotations first, then the summary */
    if (S.look) ggLean(shown.box);
    addAttemptNote(shown.box, run.log);
    if (out.result.salvaged) addCutNote(shown.box);
    if (primary.length === 1) addMoreButton(shown.box, primary[0], out.result.points);
    if (primary[0] && window.ggRelated) ggRelated(shown.box, primary[0], seeAlso);   /* round 9: related sub-subjects, built by the page */
    if (out.result.example && window.ggExampleLine) ggExampleLine(shown.box, out.result.example);   /* round 10: an example of the engine's own, marked */
    S.lastRefs = refs; S.lastMulti = primary.length; S.prevQ = q; S.lastAnalogy = S.analogy; S.lastVerseHits = S.quoted ? [] : (S.verseHits || []).slice();   /* round 9: the last question that got a Kosh answer, for isFollowUp */
    S.lastResult = window.ggSum && out.result.sum ? out.result : null;
    if (S.look){ shown.text = ggDesk.text(S.look) + '\n\n' + shown.text; var ll = chat[chat.length - 1]; if (ll && ll.role === 'ai') ll.text = shown.text; }
    if (S.find){ shown.text = ggAll.text(S.find) + '\n\n' + shown.text; var lm = chat[chat.length - 1]; if (lm && lm.role === 'ai') lm.text = shown.text; }   /* the count is part of what was said */
    histSave(window.ggLang ? ggLang.said(q) : q, shown.text, cites); if (S.find) ggFindKeep();
    /* round 9: the wider section (modes 2 and 3) is a separate call after the Kosh part; the note waits for it */
    var by = (primary[0] && window.ggBeyond) ? await ggBeyond.run({ q:q, t:primary[0], box:shown.box, direct:out.result.direct, fit:out.result.fit }) : null;
    if (by && by.tokens){ tk.in += by.tokens.in || 0; tk.out += by.tokens.out || 0; }
    brief({ q:q, status:'answered', t:primary[0] || null, box:shown.box, points:out.result.points, level:S.briefCtx.level,
            direct:out.result.direct, differs:out.result.differs, gaps:out.result.gaps, fit:out.result.fit, beyond:by, tokens:tk, cost:ggCostOf(usedAtt && usedAtt.model, tk, by), secs:Math.round((Date.now() - run.t0) / 1000),
            how:S.how, route:S.route, dropped:(usedAtt && usedAtt.dropped) || [], example:out.result.example || '', audience:S.audience || '' });   /* round 10 */
    return;
  }
  /* round 9: the matched sub-subject does not answer the question - nothing from it is shown; what the Kosh covers, and the wider section */
  if (out.noFit && primary[0]){
    var nfMsg = (S.analogy && window.ggNoFitText) ? ggNoFitText(primary[0]) : 'The closest sub-subject in the Kosh, ' + primary[0].dev + ' (' + primary[0].no + '), does not answer this question, so nothing from it is shown.';   /* round 13 */
    var nf = push('ai', nfMsg);
    addAttemptNote(nf, run.log);
    var by2 = window.ggOutside ? await ggOutside(q, nf, primary[0]) : null;
    if (by2 && by2.tokens){ tk.in += by2.tokens.in || 0; tk.out += by2.tokens.out || 0; }
    brief({ q:q, status:'no answer', t:primary[0], box:nf, message:nfMsg, level:S.briefCtx.level, beyond:by2, tokens:tk, cost:ggCostOf(run.log[0] && run.log[0].model, tk, by2), secs:Math.round((Date.now() - run.t0) / 1000), how:S.how, route:S.route });
    return;
  }
  /* no point with a proof: never unverified text - the passage cards (already above) and a plain message */
  var msg = out.fatal ? groundError(out.fatal) :
            ov ? 'The overview could not be made from the list just now. Here is the list of sub-subjects.' :
            /* v44.14 F7: "does not answer this" only when the engine said so; an answer that could not be checked, or none at all, is called that */
            !run.log.some(function(a){ return a.said === 'no'; }) && run.log.some(function(a){ return a.said === 'points'; }) ?
              'The AI’s answer could not be checked word for word against the Kosh text, so it is not shown.' + (hadCards ? ' Here are the passages for this sub-subject.' : ' Please ask again, or name a sub-subject.') :
            !run.log.some(function(a){ return a.said === 'no' || a.said === ''; }) ?
              'The AI did not give a usable answer this time. Please ask again.' + (hadCards ? ' Here are the passages for this sub-subject.' : '') :
            hadCards ? 'The Kosh text does not answer this directly. Here are the passages for this sub-subject.' :
            'The Kosh text does not answer this directly.';
  var box = ggOwnWords(push('ai', msg));
  if (ov && !out.fatal){ var lb = push('ai', overviewList(ov, true)); chat.pop(); }   /* v44.7: on the screen only (chat.pop): the reader's Vishay name */
  addAttemptNote(box, run.log);
  brief({ q:q, status: out.fatal ? 'failed' : 'no answer', t:primary[0] || null, box:box, message:msg, level:S.briefCtx.level, how:S.how, route:S.route, dropped:(run.log[0] && run.log[0].dropped) || [] });
  console.warn('[Kosh] No point with a proof: ' + run.log.map(function(a){ return a.model + ': ' + a.outcome; }).join('  |  '));
}
/* round 9: tokens of a run, and the cost where the engine and its price are known (test copies name the engine) */
function ggTokens(log){ var t = { in:0, out:0 }; (log || []).forEach(function(a){ if (a.tokens){ t.in += a.tokens.in || 0; t.out += a.tokens.out || 0; } }); return t; }
function ggCostOf(model, tk, by){
  if (!window.ggCost || !model) return null;
  var main = { in:tk.in - (by && by.tokens ? by.tokens.in || 0 : 0), out:tk.out - (by && by.tokens ? by.tokens.out || 0 : 0) };
  if (S.route && S.route.tokens){ main.in -= S.route.tokens.in || 0; main.out -= S.route.tokens.out || 0; }   /* round 10: the router's tokens are priced at its own engine */
  var c = ggCost(model, main); if (c == null) return null;
  if (by && by.tokens){ var c2 = ggCost(by.model || model, by.tokens); if (c2 != null) c += c2; }
  if (S.route && S.route.cost != null) c += S.route.cost;
  if (by && by.mode === 'web') c += 0.02;   /* OpenRouter: $4 per 1,000 results, 5 results a question */
  return c;
}
/* ---------- the shared machinery of an answer: Stop button, wait bubble, the attempts ---------- */
var GROUND_MS = 60000;   /* v43 Batch 1: 60 seconds per attempt (25, then 40) - a 10-point answer with proofs can run to several thousand tokens */
var MAX_TOKENS = 9000;   /* v43 Batch 1B: what the page asks for; the server caps it at MAX_TOKENS (env, limits.config, default 9000) */
function groundStart(){
  var btn = document.getElementById('aiSend');
  var run = S.run = { stopped:false, ctrl:null, t0:Date.now(), log:[], tick:null, wait:null };
  btn.textContent = 'Stop'; btn.classList.add('is-stop'); btn.disabled = false;
  run.done = function(){
    if (run.tick) clearInterval(run.tick);
    if (run.wait && run.wait.parentNode) run.wait.remove();
    btn.textContent = 'Ask'; btn.classList.remove('is-stop'); btn.disabled = false;
    if (S.run === run) S.run = null;
    S.groundStrict = false; S.groundWhy = ''; S.moreMode = null; S.mayNone = !!S.fellOnce;   /* v44.22 */
  };
  return run;
}
function groundWait(run, say){
  say = say || 'Reading the Kosh…'; var wait = run.wait = push('ai', say); chat.pop();
  var wb = wait.querySelector('.m-body'); wb.classList.add('m-wait');
  run.tick = setInterval(function(){ wb.textContent = (window.ggI18n ? ggI18n.t(run.say || say) : run.say || say) + ' ' + Math.round((Date.now() - run.t0) / 1000) + ' s'; }, 1000);
}
async function groundAttempts(run, ov, primary, hist, prev){
  var result = null, fatal = null, used = '', best = null, bestId = '', noFit = false;
  try {
    if (!AI.proxy && !AI.key){
      try { await proxyReady; } catch (e1) {}             // wait for the backend probe (first ask on a cold deploy)
    }
    if (!AI.proxy && !AI.key) throw new Error('nokey');
    var endpoint = AI.proxy || AI.url;
    var headers  = { 'Content-Type':'application/json' };
    if (AI.proxy) headers['X-GG-Visitor'] = visitorId();
    if (AI.proxy && window.GG_ACCESS) headers['X-GG-Access'] = window.GG_ACCESS;   /* v41 (N5): testing-mode access code; only to our own server */
    if (!AI.proxy){
      headers['Authorization'] = 'Bearer ' + AI.key;
      headers['HTTP-Referer']  = location.origin === 'null' ? 'https://gitarthganga.com' : location.origin;
      headers['X-Title']       = 'Gitarth Ganga - Arya Yug Vishay Kosh';
    }
    if (!window.ggVerse){ try { await ggNormLoad(); } catch (e2) {} }   /* proof check step 3: the shared normalizer */
    var only = S.forceModel || '';   /* v43 Batch 1C (test copy): one engine alone, no fallback */
    /* v43 levels: through the server only the level name goes out (the server maps it to its engines, falling back inside
       the level on the second attempt); a direct key (local only) keeps the engine list */
    var level = window.ggLevel ? ggLevel() : 'min', viaLevel = !!AI.proxy && !only, models;
    if (viaLevel) models = [level, level];
    else { models = (await candidateModels()).filter(function(m){ return m !== 'openrouter/free'; }); if (!models.length) models = ['openrouter/free']; if (only) models = [only]; }
    for (var k = 0; k < ((only || S.fellOnce) ? 1 : 2) && !run.stopped && !result; k++){   /* step 5d 1: the fall-through gets one attempt */
      var id = models[Math.min(k, models.length - 1)];
      S.groundStrict = k > 0;
      var msgs = groundMsgs(ov, primary, hist);
      var units = (window.GG_SENT_UNITS || []).slice();
      var att = { model:(viaLevel ? 'level ' + level + ' #' + (k + 1) : id.replace(/^[^\/]*\//, '')), t0:Date.now() };
      run.log.push(att);
      try {
        var r = await groundCall(endpoint, headers, id, msgs, MAX_TOKENS, GROUND_MS, run, viaLevel ? { level:level, attempt:k, kind:S.article ? 'article' : '', section:S.article ? S.article.n : 0 } : null);
        if (viaLevel && r.model && r.model !== id) att.model = r.model.replace(/^[^\/]*\//, '');   /* the test copy's server names the engine; the live one does not */
        att.secs = Math.round((Date.now() - att.t0) / 1000); att.tokens = r.tokens; att.cut = r.finish === 'length';
        if (run.stopped) break;
        var obj = parseGround(r.text), cut = '';
        if (r.finish === 'length' && !obj){ obj = salvageGround(r.text); cut = obj ? ' (cut off by the token limit: only its ' + obj.points.length + ' complete points were read)' : ''; if (obj) obj.salvaged = true; }
        if (r.finish === 'length' && !obj){ att.outcome = 'cut off (finish_reason: length) with no complete point - not shown'; S.groundWhy = 'it was cut off: keep each point shorter'; continue; }
        if (!obj){ att.outcome = LEAK_RE.test(r.text) ? 'recited its instructions - not shown' : 'reply was not complete JSON - not shown'; S.groundWhy = 'it was not complete JSON'; continue; }
        var g = groundCheck(obj, units, ov ? [] : primary, prev);
        if (window.ggSecond && !ov && !prev && !S.article && g.points.length){ await ggSecond(S.askQ, g, units, run); if (run.stopped) break; }   /* v44.25: a second reading of every quotation (gg-verify.js) */
        if (g.fit === 'none' && !S.mayNone && !prev && !ov && k === 0 && !S.analogy && !S.quoted && S.verseHits && S.verseHits.length){ att.outcome = 'the engine said fit: none although verses naming the concepts were found across the Kosh - asked again by analogy'; att.returned = obj.points.length; att.kept = 0; S.analogy = true; S.mayNone = true; continue; }   /* step 4 C retry */
        if (g.fit === 'none' && !S.mayNone && !prev && !ov && k === 0 && S.analogy && !S.quoted && S.verseHits && S.verseHits.length){ att.outcome = 'the engine said none / not covered in analogy mode although verses naming the concepts were found across the Kosh - asked once more, free to say none'; att.returned = obj.points.length; att.kept = 0; S.mayNone = true; continue; }   /* step 4b 5; v44.22 */
        if (g.fit === 'none' && !prev && !ov){ att.outcome = 'the engine said this sub-subject does not answer the question (fit: none) - nothing from it is shown'; att.returned = obj.points.length; att.kept = 0; noFit = true; break; }
        att.outcome = g.points.length + ' of ' + obj.points.length + ' points have a proof found in the Kosh text' + cut + (g.fit === 'partial' ? ' (fit: partial)' : '') +
          (g.parSent ? ' (' + g.parPoints + ' from the परिचय)' : '') + (obj.covered === false ? ' (it said the text does not cover the question)' : '');
        if (g.offTopic || g.capped) att.outcome += ' (step C3: ' + (g.offTopic || 0) + ' off-topic, ' + (g.capped || 0) + ' over the ' + ggMaxPoints() + '-point limit)';   /* step C3 2c */
        att.offTopic = g.offTopic || 0; att.capped = g.capped || 0;
        if (g.unbacked) att.outcome += ' (' + g.unbacked + ' summary sentence' + (g.unbacked === 1 ? '' : 's') + ' left out: not carried by the points)';   /* v44.14 F6 */
        att.said = obj.covered === false ? 'no' : (obj.points.length ? 'points' : '');   /* v44.14 F7: for the message when nothing can be shown */
        att.dropped = g.dropped; att.returned = obj.points.length; att.kept = g.points.length; att.parPoints = g.parPoints; g.salvaged = !!obj.salvaged;
        att.answerLen = g.points.reduce(function(a, p){ return a + p.text.length; }, 0);
        if (g.points.length && groundBetter(g, best)){ best = g; bestId = id; best.att = att; }
        var weak = g.points.length ? (prev ? '' : groundWeak(g, ov)) : (prev && obj.covered === false ? '' : 'no point had a proof found in the text');
        if (prev && obj.covered === false && !g.points.length){ att.outcome += ' - nothing new'; break; }
        if (g.points.length && (!weak || k === 1)){ result = best; used = bestId; best.att.used = true; }
        else { S.groundWhy = weak; if (g.points.length) att.outcome += ' - tried again: ' + weak; }
      } catch (e){
        att.secs = Math.round((Date.now() - att.t0) / 1000);
        if (run.stopped) break;
        var why = e && e.name === 'AbortError' ? 'no answer within ' + Math.round(GROUND_MS / 1000) + ' s' : ((e && e.message) || 'error');
        att.outcome = why;
        if (/^(badkey|ratelimited|levellimit|forbidden|access)$/.test(why)){ fatal = e; break; }
        if (why === 'nocredit' && k === 1) fatal = e;
      }
    }
  } catch (e2){ fatal = e2; }
  if (!result && best && !run.stopped){ result = best; used = bestId; best.att.used = true; fatal = null; }   /* the second attempt failed: the first, fully proven, answer */
  /* v44.34 (gg-sum.js): the summary for the reader, and what can be asked next: the sub-subjects that stand beside this one */
  if (result && window.ggSum && !ov && !prev && !S.article && primary.length === 1 && !run.stopped){
    result.q = S.askQ; result.cand = (window.ggRelatedList ? ggRelatedList(primary[0], S.seeAlso) : []).slice(0, 4).map(function(e){ return { q:'What does the Kosh record under ' + e.d + ' (' + e.no + ')?', no:e.no, dev:e.d }; });
    await ggSum.add(result, run, answerLang(S.askQ, primary[0]) || 'English', '', result.units);
  }
  if (result && window.ggLang && !run.stopped) await ggLang.out(result, run);   /* v44.33: back into the language of the question */
  S.lastLog = run.log;
  if (!result && only && !fatal && run.log.length) fatal = new Error('engine ' + only.replace(/^[^\/]*\//, '') + ': ' + (run.log[0].outcome || 'no answer'));   /* test copy: the engine's own failure reason */
  return { result:result, used:used, fatal:fatal, noFit:noFit };
}
/* ---------- "Explain in more detail": one more pass on the same sub-subject, new points only ---------- */
function addCutNote(box){
  var p = document.createElement('p'); p.className = 'm-verify m-cut'; p.textContent = 'More points available - press Explain in more detail';
  var d = box.querySelector('.m-proofs') || box.querySelector('.m-body'); if (d && d.parentNode) d.parentNode.insertBefore(p, d.nextSibling); else box.appendChild(p);
}
function addMoreButton(box, t, points){
  var st = S.moreState = S.moreState || {};
  var m = st[t.no] = st[t.no] || { quotes:[], texts:[] };
  points.forEach(function(p){ m.texts.push(p.text); p.proofs.forEach(function(x){ var h = HN(x.quote); if (m.quotes.indexOf(h) < 0) m.quotes.push(h); }); });
  var d = document.createElement('div'); d.className = 'm-detail';
  var b = document.createElement('button'); b.className = 'm-cite m-detail-btn'; b.type = 'button';
  b.textContent = 'Explain in more detail';
  b.onclick = function(){ if (S.run) return; b.disabled = true; groundMore(t, b); };
  d.appendChild(b); box.appendChild(d);
}
async function groundMore(t, btn){
  var m = (S.moreState || {})[t.no] || { quotes:[], texts:[] };
  var q = 'Explain ' + t.dev + ' (' + t.no + ') in more detail';
  push('me', q);
  var run = groundStart();
  groundWait(run);
  S.multi = [t]; S.article = null;
  S.askQ = q; S.moreMode = { no:t.no, quotes:m.quotes.slice(), texts:m.texts.slice() };
  S.briefCtx = { q:q, t:t, level:(window.ggLevel ? ggLevel() : 'min'), more:true };
  var hist = [];   /* the instructions carry the earlier points; the conversation is not sent again */
  var out = await groundAttempts(run, null, [t], hist, { quotes:m.quotes, texts:m.texts });
  if (run.stopped){ if (btn) btn.disabled = false; return; }
  run.done();
  if (btn) btn.disabled = false;
  ggEngineLog(q, out.used, run.log.map(function(a){ return a.model + ': ' + a.outcome; }));
  if (out.result){
    quotaUse(); S.lastModel = out.used;
    var shown = showGrounded(out.result.points, [t.no], '');
    addGroundNote(shown.box, null);
    addAttemptNote(shown.box, run.log);
    if (out.result.salvaged) addCutNote(shown.box);
    addMoreButton(shown.box, t, out.result.points);
    histSave(q, shown.text, [t.no]);
    brief({ q:q, status:'answered', t:t, box:shown.box, points:out.result.points, level:S.briefCtx.level, more:true });
    return;
  }
  var box = push('ai', out.fatal ? groundError(out.fatal) : 'No more points found in the Kosh text.');
  addAttemptNote(box, run.log);
  brief({ q:q, status: out.fatal ? 'failed' : 'no answer', t:t, box:box, message:box.querySelector('.m-body').textContent, level:S.briefCtx.level, more:true });
}
function brief(o){ if (window.ggBriefDone) try { ggBriefDone(o); } catch(e){ console.warn('[Kosh] brief note not saved', e); } }
/* --- WAY C: is a backend with a key answering on /api? Then route through it.
       askAI() AWAITS this probe, so the first question can never race past it
       (that race was why the first ask used to fail on a fresh deployment). --- */
var proxyReady = (async function detectProxy(){
  if (location.protocol === 'file:') return false;
  for (var attempt = 0; attempt < 3; attempt++){          // Vercel cold starts can take a moment
    try {
      var c = new AbortController(); var t = setTimeout(function(){ c.abort(); }, 4000);
      var r = await fetch('/api/health', { cache:'no-store', signal: c.signal });
      clearTimeout(t);
      if (r.ok){
        var j = await r.json();
        if (j.key){ AI.proxy = "/api/chat"; paintMenu(); return true; }
        if (j.testing){ window.GG_NEEDS_ACCESS = true; document.documentElement.classList.add('testing'); }
        if (!j.v) console.warn('[Kosh] The server at this address is an OLDER copy than this page (it does not report a version). Close every black "server" window, then run START SERVER.bat again from this folder. An old server cannot read .env.');
        else console.warn('[Kosh] The server (v' + j.v + ') is running but has no OPENROUTER_API_KEY. Local: put it in .env beside server.py and restart (its window says whether it found it), or in a file named openrouter.key. Live: Vercel > Settings > Environment Variables, then redeploy.');
        if (!AI.key) console.info('[Kosh] Quick local test without a server key: in this console run   localStorage["gg.orkey"] = "sk-or-v1-..."   then reload. It stays in this browser only.');
        return false;                                     // backend exists, key genuinely missing
      }
    } catch (e) {}
    await new Promise(function(res){ setTimeout(res, 900 * (attempt + 1)); });
  }
  /* v44.42: the check had no answer (a slow line, a server that is waking up). The page then used to ask OpenRouter directly, without a key, for as long as it was open:
     every question failed. It asks our own server all the same, and that one says what is wrong */
  if (!AI.key){ AI.proxy = "/api/chat"; paintMenu(); return true; }
  return false;
})();


/* ---------- keys & helpers ---------- */
(function(){
  var ta = document.getElementById('aiIn');
  if (ta) ta.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); askAI(); } });
  var q = document.getElementById('q');
  if (q) q.addEventListener('keydown', function(e){ if (e.key === 'Enter') runKosh(); });
  var jj = document.getElementById('kpJJ');
  if (jj) jj.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); completePay(); } });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeMenu(); });
})();
function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function firstName(full){
  var drop = ['dr','dr.','prof','prof.','shri','shree','smt','smt.','mr','mr.','mrs','mrs.','ms','ms.','pt','pt.','adv','adv.','muni','sadhvi','pandit'];
  var parts = String(full || '').split(/\s+/).filter(Boolean);
  while (parts.length > 1 && drop.indexOf(parts[0].toLowerCase()) > -1) parts.shift();
  return parts[0] || 'Researcher';
}
function esc(s){ return ggDispText(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ---------- Shared source-note layer (same as the three directories) ----------
   site.js owns cleanTitle() / xlateResultHTML() and the EN+HI language tables;
   this page loads site.js first, so they are here. Guarded anyway, because the
   Kosh must keep rendering even if that file ever loads late. Scripture text is
   never touched — only the cataloguer's "(TEXT WITH <LANG> TRANSLATION)" note. */
function hasCleanTitle(){ return typeof cleanTitle === 'function'; }
function koshXlate(t){
  if (typeof xlateResultHTML !== 'function') return '';
  var src = [t.dev, t.en, (t.granths || []).join(' ')].join(' ');
  return xlateResultHTML(src);
}

/* ---------- "Other products" strip ---------- */
(function(){
  var g = document.getElementById('alsoGrid');
  if (!g || typeof PRODUCTS === 'undefined') return;
  /* v44.4 K1: every product except the Kosh itself (it stopped at the first three, which left out the 4th) */
  g.innerHTML = ggRelated({ id:'arya-yug-vishay-kosh' }).map(typeof cardHTML === 'function' ? cardHTML : function(){ return ''; }).join('');   /* v44.10: cardHTML is site.js's; if site.js did not arrive, no cards - not a script error that stops this file here */
})();

/* ---------- the subjects inside this one workspace ---------- */
(function subjectStrip(){
  var host = document.getElementById('subjectStrip');
  var eyb = document.getElementById('wsEyebrow');
  var refsTotal = KOSH.reduce(function(a,t){ return a + scN(t); }, 0);
  var allV = (window.ggBrowseCounts && window.KOSH_NAMES) ? window.ggBrowseCounts(KOSH_NAMES.k, KOSH_NAMES.vishay) : null;   /* v44.13 C-S2 (3 Dec 2026), display only: the line above the title counts EVERY Vishay - the totals of books/names.js that the chips below and Browse show - not only the first data file (it said "159 sub-subjects \u00b7 546 references" beside chips adding up to 507 and 11,042) */
  if (eyb) eyb.textContent = ((allV && allV.subs) || KOSH.length) + ' sub-subjects \u00b7 ' + ((allV && allV.refs) || refsTotal).toLocaleString('en-IN') + ' references';   /* v38 B6: short enough for one line at every width; v44.13 C-S2 */
  document.title = 'Arya Yug Vishay Kosh \u00b7 Gitarth Ganga';
  if (!host) return;

  /* v44 (13 Nov 2026): the counts come from ggBrowseCounts (browse-data.js), computed from books/names.js as the page loads -
     the same numbers as the Browse tab, for every Vishay on every page. Each chip is a link that opens Browse at its Vishay
     (it no longer fills the Ask box). The Jain Kruti Parivarik Kosh chip is removed from this strip only; its data, its
     product page and its other links are unchanged. */
  var stats = {};
  window.ggBrowseCounts(KOSH_NAMES.k, KOSH_NAMES.vishay).list.forEach(function(g){ stats[g.v] = g; });

  var SUBJECTS = [
    { dev:'\u0905\u091a\u094c\u0930\u094d\u092f',                 latin:'Achaurya',           v:1 },
    { dev:'\u0967\u096e \u092a\u093e\u092a \u0938\u094d\u0925\u093e\u0928\u0915',  latin:'18 Paap Sthanak',    v:2 },
    { dev:'\u0967\u096e\u0966\u0966\u0966 \u0936\u0940\u0932\u093e\u0902\u0917 \u0930\u0925', latin:'18000 Shilang Rath', v:3 },
    { dev:'\u0905\u0928\u0936\u0928',                       latin:'Anashan',            v:4 },
    { dev:'\u0905\u0928\u0941\u092f\u094b\u0917 \u0936\u0948\u0932\u0940',      latin:'Anuyog Shaili',      v:5 },   /* v42: Part 2 */
    { dev:'\u0905\u092a\u0930\u093f\u0917\u094d\u0930\u0939',          latin:'Aparigrah',          v:6 },   /* v43: Part 3 */
    { dev:'\u0905\u0930\u093f\u0939\u0902\u0924',                 latin:'Arihant',            v:7 },   /* v43: Parts 4, 5 and 6 */
  ];
  /* v44.7 A4c (owner 20 Nov 2026): the same order as every other list of Vishays - by number, अरिहंत (Vishay 7) last.
     The order is held in one place (GG_VISHAY_ORDER, gg-arrange.js); the list above is written in that order too. */
  if (window.ggVishaySort) SUBJECTS = ggVishaySort(SUBJECTS);

  host.innerHTML = SUBJECTS.map(function(s){
    var st = stats[s.v];
    if (!st || !st.subs){
      return '<span class="sj-chip sj-soon"><span class="dev">' + s.dev + '</span>' +
        '<small>in preparation</small></span>';
    }
    var line = st.subs + ' sub-subjects' + (st.refs ? ' \u00b7 ' + st.refs + ' refs' : ' \u00b7 refs coming');
    return '<a class="sj-chip" href="#browse/' + s.v + '"><span class="dev">' + s.dev + '</span><small>' + line + '</small></a>';
  }).join('');
})();

function askAboutSubject(dev){
  var box = document.getElementById('aiIn');
  if (!box) return;
  box.value = 'Regarding ' + dev + ': ';
  box.focus();
  var room = document.getElementById('panel-special');
  if (room) room.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ---------- first paint ---------- */
loadSession();
// Only warm the live list when the free rotation is actually in use; with the
// fixed engine chain this request is pure latency and is skipped.
if (AI.useFreeFirst && (AI.key || AI.proxy)) setTimeout(function(){ liveFreeModels(); }, 800);
markSignedIn();
paintMenu();
paintRead();
if (S.user) runKosh();
paintAI();

/* v41 (N5): read the stored access code; the health probe says whether the server wants one */
try { window.GG_ACCESS = localStorage.getItem('gg.access') || ''; } catch(e){ window.GG_ACCESS = ''; }
/* v40 (U3): the question box says why it will not answer when signed out, and gets back a question typed before sign-in */
document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){
  var ta = document.getElementById('aiIn'); if (!ta) return;
  if (S.user) { try { var pq = sessionStorage.getItem('gg.pendingQ'); if (pq){ ta.value = pq; sessionStorage.removeItem('gg.pendingQ'); } } catch(e){} }
}, 300); });
