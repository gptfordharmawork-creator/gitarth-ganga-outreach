/* ============================================================
   GITARTH GANGA — SUCHI READABILITY LAYER
   ------------------------------------------------------------
   The source volumes are written for a specialist: everything is
   abbreviated (आचा.सूत्र सह निर्युक्ति, बा.बो., अप्रदर्शित) and dated in
   Vikram Samvat. This file turns each record into something a
   reader who is new to the tradition can actually follow:

     GLOSS      abbreviation  ->  full Devanagari + plain English
     iast()     Devanagari    ->  Roman transliteration (mechanical)
     vsToCE()   Vikram Samvat ->  Common Era
     describeContents()  the { } note  ->  a readable list
     krutiTitle() / pubTitle()  resolve a cross-reference number
                                to a real title, both directions

   Nothing here invents facts. Where the source does not say
   something, the field reads "not stated in the source" rather
   than being quietly dropped or guessed at.
   ============================================================ */

/* ---------- 1. Abbreviation glossary ---------- */
/* full: the unabbreviated Devanagari.  en: what it is, in English. */
var GLOSS = {
  /* kinds of work */
  'मूल':            { full:'मूल',                 en:'root text — the sutra itself' },
  'निर्युक्ति':      { full:'निर्युक्ति',          en:'Niryukti — the earliest verse commentary' },
  'नि.':            { full:'निर्युक्ति',          en:'Niryukti' },
  'चूर्णि':          { full:'चूर्णि',              en:'Churni — a prose gloss' },
  'टीका':           { full:'टीका',                en:'Tika — a Sanskrit commentary' },
  'भाष्य':          { full:'भाष्य',               en:'Bhashya — an extended verse commentary' },
  'बा.बो.':         { full:'बालावबोध',            en:'Balavabodha — a plain vernacular gloss' },
  'सज्झाय':         { full:'सज्झाय',              en:'Sajjhaya — devotional verse' },
  'छाया':           { full:'छाया',                en:'Chhaya — a Sanskrit rendering of the Prakrit' },
  'अवचूरि':         { full:'अवचूरि',              en:'Avachuri — a short gloss' },
  'दीपिका':         { full:'दीपिका',              en:'Dipika — an explanatory commentary' },
  'वृत्ति':          { full:'वृत्ति',               en:'Vritti — a commentary' },
  'अनु.':           { full:'अनुवाद',              en:'translation' },
  'विवे.':          { full:'विवेचन',              en:'exposition' },
  'शब्द.':          { full:'शब्दार्थ',             en:'word-by-word meaning' },
  'अन्व.':          { full:'अन्वय',               en:'word order resolved' },
  'सारांश':         { full:'सारांश',              en:'summary' },
  'शोधग्रंथ':       { full:'शोधग्रंथ',            en:'a modern research study' },
  'अर्वा.':         { full:'अर्वाचीन',            en:'modern' },
  'स्वोपज्ञ':        { full:'स्वोपज्ञ',             en:"the author's own commentary" },
  'टिप्प.':         { full:'टिप्पण',              en:'notes' },
  'प्रव.':          { full:'प्रवचन',              en:'discourse' },
  'अंशसंग्रह':      { full:'अंशसंग्रह',           en:'selected extracts' },
  'अन्तर्वाच्य':     { full:'अन्तर्वाच्य',          en:'inner meaning' },
  /* credits */
  'संपा.':          { full:'संपादक',              en:'editor' },
  'संशो.':          { full:'संशोधक',              en:'textual researcher' },
  'संक.':           { full:'संकलनकार',            en:'compiler' },
  'चित्र.':         { full:'चित्रकार',            en:'illustrator' },
  'कृतिसंशो.':      { full:'कृतिसंशोधक',          en:'reviser of the work' },
  'प्रधान संपा.':   { full:'प्रधान संपादक',        en:'chief editor' },
  'सहसंपादिका':     { full:'सहसंपादिका',          en:'co-editor' },
  'अप्रदर्शित':     { full:'अप्रदर्शित',           en:'not stated in the source' },
  /* languages */
  'प्रा.':          { full:'प्राकृत',             en:'Prakrit' },
  'सं.':            { full:'संस्कृत',             en:'Sanskrit' },
  'गु.':            { full:'गुजराती',             en:'Gujarati' },
  'हिं.':           { full:'हिन्दी',              en:'Hindi' },
  'अं.':            { full:'अंग्रेज़ी',            en:'English' },
  'मा.गु.':         { full:'मारु-गुर्जर',          en:'Maru-Gurjara (old Gujarati)' },
  'फ्रें.':          { full:'फ्रेंच',               en:'French' },
  'ज.':             { full:'जर्मन',               en:'German' },
  /* scripts */
  'दे.ना.':         { full:'देवनागरी',            en:'Devanagari script' },
  'रो.':            { full:'रोमन',                en:'Roman script' },
  /* structure & extent */
  'श्रु.':          { full:'श्रुतस्कंध',           en:'shrutaskandha (major division)' },
  'अ.':             { full:'अध्ययन',              en:'adhyayana (chapter)' },
  'उ.':             { full:'उद्देशक',             en:'uddeshaka (section)' },
  'चू.':            { full:'चूलिका',              en:'chulika (appendix)' },
  'अधि.':           { full:'अधिकार',              en:'adhikara (topic)' },
  'ग्रं.':          { full:'ग्रंथाग्र',            en:'grantha count (32-syllable verse units)' },
  'गाथा':           { full:'गाथा',                en:'gathas (verses)' },
  'सूत्र':          { full:'सूत्र',               en:'sutras' },
  'ढाल':            { full:'ढाल',                 en:'dhal (melodic sections)' },
  'प्रशस्ति':       { full:'प्रशस्ति',            en:'colophon verses' },
  'सह':             { full:'सह',                  en:'together with' },
  'कृत':            { full:'कृत',                 en:'composed by' },
  'आधारित':         { full:'आधारित',              en:'based on' },
  'भाषां.':         { full:'भाषांतर',             en:'translated into another language' },
  'भाषान्तर':       { full:'भाषान्तर',            en:'translation' }
};

/* Longest keys first, so 'मा.गु.' is matched before 'गु.' */
var GLOSS_KEYS = Object.keys(GLOSS).sort(function(a, b){ return b.length - a.length; });

/* Expand every abbreviation found in a string. Returns
   { text: with full forms, terms: [{ab, full, en}] } so the caller
   can show the readable text and list what the shorthand meant. */
function expandTerms(src){
  var s = String(src || ''), found = [], seen = {};
  GLOSS_KEYS.forEach(function(k){
    if (s.indexOf(k) === -1) return;
    if (seen[GLOSS[k].full]) return;
    seen[GLOSS[k].full] = 1;
    found.push({ ab:k, full:GLOSS[k].full, en:GLOSS[k].en });
  });
  return { text:s, terms:found };
}

/* ---------- 2. Devanagari -> Roman (IAST-style) ---------- */
/* Mechanical transliteration so an English reader can at least
   pronounce and cite the title. Not a translation. */
var IA_VOWEL = { 'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ',
  'ए':'e','ऐ':'ai','ओ':'o','औ':'au','ऍ':'e','ऑ':'o' };
var IA_SIGN = { 'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ',
  'े':'e','ै':'ai','ो':'o','ौ':'au','ॅ':'e','ॉ':'o' };
var IA_CONS = { 'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ',
  'च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ',
  'ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ',
  'त':'t','थ':'th','द':'d','ध':'dh','न':'n',
  'प':'p','फ':'ph','ब':'b','भ':'bh','म':'m',
  'य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h',
  'ळ':'ḷ','क़':'q','ख़':'kh','ग़':'g','ज़':'z','ड़':'ṛ','ढ़':'ṛh','फ़':'f' };
var IA_DIGIT = { '०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9' };

function iast(src){
  var s = String(src || ''), out = '';
  for (var i = 0; i < s.length; i++){
    var ch = s[i], nx = s[i + 1];
    if (IA_CONS[ch]){
      out += IA_CONS[ch];
      if (nx === '\u094D'){ i++; continue; }              // virama: no vowel
      if (IA_SIGN[nx]){ out += IA_SIGN[nx]; i++; }
      else { out += 'a'; }                                 // inherent vowel
      continue;
    }
    if (IA_VOWEL[ch]){ out += IA_VOWEL[ch]; continue; }
    if (ch === '\u0902' || ch === '\u0901'){            // anusvara / candrabindu
      // before a stop it is that stop's class nasal: ...ṅga, ...ñca, ...nta
      var n2 = IA_CONS[nx] || '';
      out += /^(k|kh|g|gh)$/.test(n2) ? 'ṅ'
           : /^(c|ch|j|jh)$/.test(n2) ? 'ñ'
           : /^(ṭ|ṭh|ḍ|ḍh)$/.test(n2) ? 'ṇ'
           : /^(t|th|d|dh)$/.test(n2) ? 'n'
           : /^(p|ph|b|bh)$/.test(n2) ? 'm' : 'ṁ';
      continue;
    }
    if (ch === '\u0903') { out += 'ḥ'; continue; }          // visarga
    if (IA_DIGIT[ch])    { out += IA_DIGIT[ch]; continue; }
    if (ch === '\u0964' || ch === '\u0965'){ out += '.'; continue; }
    out += ch;
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

/* Title-case the transliteration for display */
function iastTitle(src){
  return iast(src).replace(/(^|[\s\-(])([a-zāīūṛṝḷṅñṭḍṇśṣṁḥ])/g,
    function(_, p, c){ return p + c.toUpperCase(); });
}

/* ---------- 3. Dates ---------- */
/* Vikram Samvat runs about 57 years ahead of the Common Era. */
function vsToCE(vs){
  var y = parseInt(vs, 10);
  if (!y || y < 100) return null;
  return (y - 57) + '\u2013' + (y - 56);
}
function readableYear(y, edition){
  if (!y) return 'not stated in the source';
  var ce = vsToCE(y);
  var s = 'V.S. ' + y + (ce ? '  (' + ce + ' CE)' : '');
  return s;
}
function readableEdition(e){
  var t = String(e || '').trim();
  if (!t) return 'not stated in the source';
  if (t === 'अ.' || t === 'अ') return 'edition number not stated';
  if (/^\d+$/.test(t)){
    var n = +t, suf = (n % 10 === 1 && n % 100 !== 11) ? 'st'
              : (n % 10 === 2 && n % 100 !== 12) ? 'nd'
              : (n % 10 === 3 && n % 100 !== 13) ? 'rd' : 'th';
    return n + suf + ' edition';
  }
  return t;
}

/* ---------- 4. The contents note in { } ---------- */
/* e.g. "{आचा.सूत्र सह निर्युक्ति, शीलांकी टीका, जिनहंससूरिजी कृत टीका}"
   becomes a list a reader can follow, with the shorthand explained. */
function describeContents(nm){
  var m = String(nm || '').match(/\{([^}\d][^}]*)\}/);
  if (!m) return null;
  var raw = m[1].trim();
  var head = raw, parts = [];
  var withAt = raw.indexOf(' सह ');
  if (withAt > -1){
    head = raw.slice(0, withAt).trim();
    parts = raw.slice(withAt + 4).split(',').map(function(x){ return x.trim(); }).filter(Boolean);
  } else {
    parts = raw.split(',').map(function(x){ return x.trim(); }).filter(Boolean);
    head = parts.shift() || raw;
  }
  return { base:head, items:parts, raw:raw, gloss:expandTerms(raw).terms };
}

/* ---------- 5. Cross-references, resolved both ways ---------- */
function krutiById(no){
  if (typeof KRUTI === 'undefined') return null;
  for (var i = 0; i < KRUTI.length; i++) if (KRUTI[i].n === no) return KRUTI[i];
  return null;
}
function pubById(no){
  if (typeof AAGAM === 'undefined') return null;
  for (var i = 0; i < AAGAM.length; i++) if (AAGAM[i].n === no) return AAGAM[i];
  return null;
}
/* "#2 निर्युक्ति — Bhadrabahusvami" instead of a bare "2" */
function krutiLabel(no){
  var k = krutiById(no);
  if (!k) return '#' + no;
  return '#' + no + '  ' + (k.t || '') + (k.au ? ' \u2014 ' + k.au : '');
}
function pubLabel(no){
  var p = pubById(no);
  if (!p) return '#' + no;
  var nm = String(p.nm || '').replace(/\{[^}]*\}/g, '').replace(/\[[^\]]*\]/g, '').trim();
  return '#' + no + '  ' + (nm.slice(0, 60) || '') + (p.y ? '  (V.S. ' + p.y + ')' : '');
}

/* ---------- 6. Field helper ---------- */
function orNotStated(v){
  var t = String(v == null ? '' : v).trim();
  if (!t || t === 'अप्रदर्शित') return 'not stated in the source';
  return t;
}
/* Strip the machine-readable braces out of a publisher string and
   pull the series name (which the source puts in { }) out separately. */
function splitPublisher(pu){
  var s = String(pu || '');
  var series = null;
  var m = s.match(/\{([^}]*)\}/);
  if (m){ series = m[1].trim(); s = s.replace(m[0], '').trim(); }
  return { name:s.replace(/,\s*$/, '').trim(), series:series };
}
