/* Arya Yug Vishay Kosh v43 - verse search, step 1 (4 Nov 2026): one normalizer for every spelling of a word, the search over the
   verse index, nothing else. Loaded on demand only (never by a page on its own); the same file runs in the page and in node
   (tests/verse_search_test.mjs, scripts/r16_build_verse_index.mjs), so the index and the query words go through the same rules.

   vnorm(word): Devanagari, Gujarati (moved to Devanagari), Hindi or a Latin spelling -> one key.
     The key is a Latin spelling with: aspiration dropped (kh->k, dh->d, ch/chh->c), sha/Sa->sa, Na->na, La->la, nukta dropped,
     anusvara / chandrabindu / class nasals before a consonant -> n, long vowels = short, ai->i, au->u, every 'a' dropped except a
     leading one (so Sanskrit "apakāya" = Hindi "apkaya"), the a/ya glide (इंदिअ = इंदिय), doubled letters single, a final glide
     dropped. Examples: अप्काय, अपकाय, apkāya, apkaya -> "apky"; आउकाय, aukaya -> "uky"; क्रोध, krodh, krodha -> "krod".
   vtokens(text): the keys of a passage, in order, with Gujarati-in-Devanagari endings (-ना, -नो, -नुं, -ने, -मां) and the common
     Sanskrit / Hindi endings cut when a stem of 3+ letters remains (both the word and the stem are kept).
   verseSearch(concepts, index, n, subName): concepts = [[form, form, ...], ...] (each concept a list of spellings in any script);
     ranks every reference by how many concepts it names (coverage first) and by how rare the matched words are; returns the top
     n as { no, i, type, snippet, score, hits:[{concept, key, df}] }. subName (optional, step 4b) = the chosen sub-subject's name
     words; a concept that only echoes them is ignored. The result also carries .ignored and .english. */
(function(root, factory){
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ggVerse = api;
})(typeof window !== 'undefined' ? window : globalThis, function(){
  'use strict';
  /* Devanagari -> Latin (the same letter values the page's ggTranslit uses; written out here so the file stands alone) */
  var CONS = {}, VOW = {}, MATRA = {};
  (function(){
    var c = 'k kh g gh n ch chh j jh n t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h'.split(' ');
    for (var i = 0; i < c.length; i++) CONS[0x915 + i] = c[i];
    var nk = { 0x958:'k', 0x959:'kh', 0x95A:'g', 0x95B:'j', 0x95C:'d', 0x95D:'dh', 0x95E:'ph', 0x95F:'y' };
    for (var k in nk) CONS[k] = nk[k];
    var v = 'a a i i u u ri li e e e ai o o o au'.split(' ');
    for (i = 0; i < v.length; i++) VOW[0x905 + i] = v[i];
    var m = 'a i i u u ri ri e e e ai o o o au'.split(' ');
    for (i = 0; i < m.length; i++) MATRA[0x93E + i] = m[i];
  })();
  function toDev(s){ return String(s || '').replace(/[ઁ-૯]/g, function(ch){ return String.fromCharCode(ch.charCodeAt(0) - 0x180); }); }
  var DEV = /[ऀ-ॿ઀-૿]/;
  function devToLatin(s){
    var out = '', i = 0, n = s.length;
    while (i < n){
      var o = s.charCodeAt(i);
      if (CONS[o]){
        out += CONS[o];
        var j = i + 1; if (j < n && s.charCodeAt(j) === 0x93C) j++;      /* nukta: dropped */
        var m = j < n ? s.charCodeAt(j) : 0;
        if (MATRA[m]){ out += MATRA[m]; i = j + 1; continue; }
        if (m === 0x94D){ i = j + 1; continue; }                          /* virama: no vowel */
        out += 'a'; i = j; continue;                                      /* inherent a (dropped later anyway) */
      }
      if (VOW[o]){ out += (out && /[aeiou]$/.test(out) && o === 0x905) ? 'y' : VOW[o]; i++; continue; }   /* a after a vowel = the glide ya */
      if (o === 0x901 || o === 0x902){ out += 'n'; i++; continue; }      /* chandrabindu, anusvara */
      if (o === 0x903){ i++; continue; }                                  /* visarga */
      if (o === 0x93D || o === 0x94D || o === 0x93C){ i++; continue; }
      out += s[i]; i++;
    }
    return out;
  }
  function latinNorm(s){
    s = String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
    s = s.replace(/w/g, 'v').replace(/x/g, 'ks').replace(/q/g, 'k').replace(/z/g, 'j').replace(/f/g, 'ph').replace(/chh/g, 'C').replace(/ch/g, 'C').replace(/c/g, 'C');
    s = s.replace(/([bdgjkptsl])h/g, '$1').replace(/([bdgjkptsl])h/g, '$1');   /* aspiration, twice for "chh"-like leftovers */
    s = s.replace(/C/g, 'c');
    s = s.replace(/m(?=[kgcjtdpb])/g, 'n');                                /* anusvara written m before a stop, class nasals */
    s = s.replace(/ai/g, 'i').replace(/au/g, 'u').replace(/ri/g, 'ri');
    s = s.replace(/(.)a/g, '$1').replace(/^a+/, 'a');                        /* every a dropped except a leading one */
    s = s.replace(/([ie])y$/, '$1').replace(/(.)\1+/g, '$1');                /* final glide after i / e (इंदिय = इंदिअ); doubled letters */
    return s;
  }
  function vnorm(word){
    word = String(word || '').trim();
    if (!word) return '';
    if (DEV.test(word)) word = devToLatin(toDev(word));
    return latinNorm(word);
  }
  /* endings cut from a key so inflected forms meet: Gujarati -ना -नो -नुं -ने -मां -थी, Hindi -ों -ें -ां, Sanskrit -स्य -ेन -ानां -ाणां -ेषु -ाय -ात् -ानि -ाभ्यः -ेभ्यः -ीनां, Prakrit -ाणं -ेहिं -ेसु -स्स */
  var ENDINGS = ['nun', 'no', 'ne', 'nn', 'na', 'ni', 'ti', 'sy', 'en', 'esu', 'ebyh', 'ebi', 'ehin', 'ss', 'in', 'on', 'un', 'nm', 'ih', 'im', 'ir'];
  var KEYMAX = 7;   /* keys are cut at 7 letters (long compounds meet their first member; the index stays small) */
  function stems(key){
    var out = [key];
    for (var i = 0; i < ENDINGS.length; i++){ var e = ENDINGS[i]; if (key.length - e.length >= 4 && key.slice(-e.length) === e){ var st = key.slice(0, -e.length); if (out.indexOf(st) < 0) out.push(st); } }
    return out;
  }
  /* step 4b: the search's name-boost, English-form and echoed-concept rules are written above verseSearch */
  var SPLIT = /[^ऀ-ॿ઀-૿A-Za-zÀ-ɏḀ-ỿ]+/;
  function vtokens(text){
    var out = [], seen = {};
    String(text || '').split(SPLIT).forEach(function(w){
      var k = vnorm(w).slice(0, KEYMAX); if (!k || k.length < 2 || seen[k]) return;
      seen[k] = 1; out.push(k);
    });
    return out;
  }
  /* the search: index = { refs:[[no, i, type, snippet]], words:{ key:[ref numbers, delta coded] } } */
  /* the index file (books/verse-index.js, scripts/r16_build_verse_index.mjs): { n, refs:[[no, i, type, snippet]], W:"key d d d\n..." }
     - one line per word, the reference numbers delta coded in base 36; parsed into index.words on first use */
  function ready(index){
    if (index.words) return;
    var words = {}; String(index.W || '').split('\n').forEach(function(line){ var sp = line.indexOf(' '); if (sp > 0) words[line.slice(0, sp)] = line.slice(sp + 1); });
    index.words = words; index.__vocab = Object.keys(words).sort();
  }
  function postings(index, key){
    ready(index);
    var raw = index.words[key]; if (!raw) return null;
    if (typeof raw !== 'string') return raw;
    var out = [], acc = 0; raw.split(' ').forEach(function(d){ acc += parseInt(d, 36); out.push(acc); });
    index.words[key] = out; return out;
  }
  /* the index holds whole words only; a query form also meets the index words that begin with it and go on with an ending or a
     short tail (inflections, the first member of a compound: अपकायना, अपकायारंभ for अपकाय) */
  function expand(index, k){
    ready(index);
    var out = [k], V = index.__vocab, lo = 0, hi = V.length;
    while (lo < hi){ var mid = (lo + hi) >> 1; if (V[mid] < k) lo = mid + 1; else hi = mid; }
    for (var i = lo; i < V.length && V[i].slice(0, k.length) === k; i++){ var rest = V[i].slice(k.length); if (rest && k.length >= 3 && (rest.length <= 2 || ENDINGS.indexOf(rest) > -1)) out.push(V[i]); }
    return out;
  }
  /* a sub-subject whose NAME carries a concept (index.names: no -> the keys of its name) lifts its own references a little:
     the question's own topic ranks above a passing mention elsewhere */
  function nameHits(index, keys){
    var out = {}; if (!index.names) return out;
    var qk = Object.keys(keys).filter(function(k){ return k.length >= 3; });
    Object.keys(index.names).forEach(function(no){ var nk = index.names[no]; for (var i = 0; i < nk.length; i++) for (var j = 0; j < qk.length; j++) if (nk[i].indexOf(qk[j]) > -1){ out[no] = 1; return; } });   /* names are compounds (क्रोधपापस्थानक, परमक्षमा): the key anywhere in them */
    return out;
  }
  /* step 4b (6 Nov 2026), 2: a form in plain Latin letters without diacritics is an English word ("sin", "fire", "violence"); it
     would meet unrelated keys (sin -> सिंह) and is left out of the search. Latin with diacritics (teukāya, śīlāṅga) stays, so do
     Devanagari, Gujarati and Hindi forms. */
  var ENGLISH = /^[A-Za-z0-9\s.,;:'"()\-]+$/;
  /* step 4b, 3: the chosen sub-subject's own name (passed in as subName: "परपरिवादपापस्थानक पापस्थानक", "अढारहजारशीलांगरथ अढारह हजार रथ")
     as keys - every word, and the compound name minus the other words (परपरिवाद, शीलांग) */
  function subNameKeys(name){
    var words = String(name || '').split(/\s+/).filter(Boolean); if (!words.length) return [];
    var longest = words.slice().sort(function(a, b){ return b.length - a.length; })[0], rest = longest;
    words.forEach(function(w){ if (w !== longest) rest = rest.split(w).join(' '); });
    rest.split(/\s+/).forEach(function(w){ if (w && words.indexOf(w) < 0) words.push(w); });
    var out = []; words.forEach(function(w){ var k = vnorm(w); if (k.length >= 2 && out.indexOf(k) < 0) out.push(k); });
    return out;
  }
  /* a form echoes the name when one of its words is a name word, lies inside the compound name, or holds a name word of 3+ letters */
  function echoesName(forms, nk){
    var seen = 0, all = true;
    forms.forEach(function(f){
      var ws = String(f || '').split(/\s+/).map(vnorm).filter(function(k){ return k.length >= 2; }); if (!ws.length) return;
      seen++;
      var ok = ws.some(function(k){ return nk.some(function(x){ return k === x || (k.length >= 3 && x.indexOf(k) > -1) || (x.length >= 3 && k.indexOf(x) > -1); }); });
      if (!ok) all = false;
    });
    return seen > 0 && all;
  }
  function verseSearch(concepts, index, n, subName){
    n = n || 10;
    var N = index.refs.length, score = {}, hits = {};
    /* step 4b, 2: English forms left out (listed in the result as .english) */
    var english = [];
    concepts = (concepts || []).map(function(forms){ return (Array.isArray(forms) ? forms : [forms]).filter(function(f){ var s = String(f == null ? '' : f).trim(); if (s && ENGLISH.test(s)){ english.push(s); return false; } return true; }); });
    /* step 4 (6 Nov 2026): a concept whose forms together (with their inflections) occur in more than GENERIC of all references
       (जीव, कर्म, धर्म, जिन …) says nothing about the question and is ignored - unless it is the only concept. The ranking below
       is not changed. Step 4b, 3: a concept whose every form echoes the chosen sub-subject's own name (when that name is passed
       in) would only find that sub-subject's own headings again and is ignored the same way. */
    var ignored = [], kept = [], nameKeys = subNameKeys(subName);
    concepts.forEach(function(forms, ci){
      var share = conceptCover(index, forms) / N;
      if (!forms.length) ignored.push({ concept:ci, forms:forms, share:0, empty:true });   /* step 4b 2: only English forms - nothing left to search */
      else if (concepts.length > 1 && share > GENERIC) ignored.push({ concept:ci, forms:forms, share:Math.round(share * 1000) / 10 });
      else if (concepts.length > 1 && nameKeys.length && echoesName(forms, nameKeys)) ignored.push({ concept:ci, forms:forms, share:Math.round(share * 1000) / 10, echo:true });
      else kept.push(forms);
    });
    kept.forEach(function(forms, ci){
      var keys = {}, best = {};
      /* keys[k] = 2 for the form itself, 1 for an inflected / compound neighbour (the form itself ranks above a neighbour) */
      /* keys[k]: 2 the form itself, 1 an inflection (a 1-letter tail or a known ending), 0.5 a compound neighbour (a 2-letter tail) */
      /* the forms come in order of closeness (the technical term first, everyday words last): a hit on a later form weighs less */
      var fw = {};
      (Array.isArray(forms) ? forms : [forms]).forEach(function(f, fi){ var k0 = vnorm(f).slice(0, KEYMAX); if (k0.length < 2) return; var wf = Math.max(0.3, 1 - 0.15 * fi); keys[k0] = 2; fw[k0] = Math.max(fw[k0] || 0, wf); stems(k0).forEach(function(st){ expand(index, st).forEach(function(k){ if (!keys[k]){ var tail = k.slice(st.length); keys[k] = (tail.length <= 1 || ENDINGS.indexOf(tail) > -1) ? 1 : 0.5; } fw[k] = Math.max(fw[k] || 0, wf); }); }); });
      var named = ci === 0 ? nameHits(index, keys) : {}, w = ci === 0 ? 1 : ci === 1 ? 0.8 : 0.6;   /* the router names the main concept first; step 4b, 1: the name boost only for the main concept */
      Object.keys(keys).forEach(function(k){
        var P = postings(index, k); if (!P || !P.length) return;
        var df = P.length, idf = Math.log(1 + N / df);
        idf = keys[k] === 2 ? idf + 3 : keys[k] === 1 ? idf : Math.min(6, idf);   /* a compound neighbour never counts as a rare find */
        idf *= fw[k] || 1;
        if (df > N / 4) return;                                             /* a word in a quarter of all verses says nothing */
        P.forEach(function(r){ var b = idf + (named[index.refs[r][0]] ? 6 : 0); if (!best[r] || best[r].idf < b) best[r] = { idf:b, key:k, df:df, named:!!named[index.refs[r][0]] }; });
      });
      /* a reference scores the rarity of the best word it holds for each concept (+3 when it is the form itself, +6 when the
         concept is in its sub-subject's name) and 2 for every concept covered, weighted by the concept's place (first = the main
         one); the later concepts together may add at most the main concept's score + 2, so stacked generic concepts never outrank
         a verse that names the main one */
      Object.keys(best).forEach(function(r){ var c = w * (2 + best[r].idf); if (ci === 0){ score[r] = c; } else { var s0 = (hits[r] && hits[r][0].concept === 0) ? score[r] : 0, rest = (score[r] || 0) - s0; score[r] = s0 + Math.min(rest + c, s0 ? s0 : c); } (hits[r] = hits[r] || []).push({ concept:ci, key:best[r].key, df:best[r].df, named:best[r].named }); });
    });
    var out = Object.keys(score).map(function(r){ var x = index.refs[+r]; return { no:x[0], i:x[1], type:(index.types ? index.types[x[2]] : x[2]), snippet:x[3], score:Math.round(score[r] * 100) / 100, coverage:hits[r].length, hits:hits[r] }; });
    out.sort(function(a, b){ return b.score - a.score || (a.no + '').localeCompare(b.no + '', undefined, { numeric:true }) || a.i - b.i; });
    var per = {}, top = [];   /* at most 3 references of one sub-subject in the top n, so one sub-subject cannot fill the list */
    for (var i = 0; i < out.length && top.length < n; i++){ var no = out[i].no; if ((per[no] || 0) >= 3) continue; per[no] = (per[no] || 0) + 1; top.push(out[i]); }
    top.ignored = ignored;   /* step 4: the generic concepts left out, for the page's brief and the tests (step 4b: echo:true when the concept only echoed the sub-subject's name) */
    top.english = english;   /* step 4b: the English forms left out */
    return top;
  }
  /* v44.16 hybrid search: the reader's own words (a verse typed or pasted into the question) against every reference - each word
     weighs by how rare it is; a word in a fifth of all references says nothing. Returns { no, i, score, n } (n = words met). */
  function textSearch(text, index, n){
    ready(index);
    var N = index.refs.length, score = {}, met = {};
    vtokens(text).forEach(function(k){
      var P = postings(index, k); if (!P || P.length > N / 5) return;
      var idf = Math.log(1 + N / P.length); P.forEach(function(r){ score[r] = (score[r] || 0) + idf; met[r] = (met[r] || 0) + 1; });
    });
    return Object.keys(score).sort(function(a, b){ return score[b] - score[a] || a - b; }).slice(0, n || 8).map(function(r){ var x = index.refs[+r]; return { no:x[0], i:x[1], score:Math.round(score[r] * 100) / 100, n:met[r] }; });
  }
  /* step 4: how many references a concept's forms reach together (the form, its inflections and compound neighbours) */
  var GENERIC = 0.05;
  function conceptCover(index, forms){
    var keys = {}, seen = {}, n = 0;
    (Array.isArray(forms) ? forms : [forms]).forEach(function(f){ var k0 = vnorm(f).slice(0, KEYMAX); if (k0.length < 2) return; keys[k0] = 1; stems(k0).forEach(function(st){ expand(index, st).forEach(function(k){ keys[k] = 1; }); }); });
    Object.keys(keys).forEach(function(k){ var P = postings(index, k); if (P) P.forEach(function(r){ if (!seen[r]){ seen[r] = 1; n++; } }); });
    return n;
  }
  return { vnorm:vnorm, vtokens:vtokens, stems:stems, verseSearch:verseSearch, textSearch:textSearch, toDev:toDev };
});
