/* ============================================================
   Gitarth Ganga — Floating Site Guide Popup (gg-guide.js)
   Opens smoothly on scroll (once per session), always toggleable
   via bottom-right button, includes output language selector.
   ============================================================ */
(function(){
'use strict';
var W = window, D = document;
if (/\/(admin|super-admin)\.html$/i.test(location.pathname)) return;
if (D.getElementById('ggGuideCard')) return;

var SEEN_KEY = 'gg.guide.seen';
var OPEN = false;

var STARTERS = [
  'How do I search the Kosh?',
  'Which plans are available?',
  'Can I ask in Hindi, Gujarati or Hinglish?'
];

function replyFor(q){
  var t = String(q || '').toLowerCase();
  var outLang = (W.ggOutLang && W.ggOutLang.get()) || 'English';
  var qs = '?q=' + encodeURIComponent(q) + '&outlang=' + encodeURIComponent(outLang);
  if (/plan|price|cost|free|basic|unlimited|\$1|\$8|pay|subscri/.test(t)){
    return 'We have <b>3 simple plans</b>:<br>&bull; <b>Free ($0)</b> &mdash; 3 questions/day<br>&bull; <b>Basic ($1)</b> &mdash; 10 questions/day<br>&bull; <b>Unlimited ($8)</b> &mdash; Unlimited questions/day<br><a href="index.html#pricing">View plans &amp; activate &rarr;</a>';
  }
  if (/sign\s*in|log\s*in|account|profile|history|notes|sync/.test(t)){
    return 'Use <b>Sign in / Register</b> at the top right to create your account. Once signed in, open your <a href="profile.html">Profile</a> to view chat history, saved notes, reading log, and submitted reviews.';
  }
  if (/lang|hindi|gujarati|hinglish|gujlish|marathi|english|transl/.test(t)){
    return 'You can ask in <b>English, Hindi, Gujarati, Hinglish, Gujlish, Marathi</b>, or any language! Pick your preferred answer language from the dropdown above (or beside the chat panel), and we will reply in that language.';
  }
  if (/search|kosh|browse|achaurya|book|library|how/.test(t)){
    return 'Open <a href="achaurya.html">Arya Yug Vishay Kosh</a> to browse topics or ask directly, or use <a href="ask.html">Ask All Products</a> to search across books and commentaries with verbatim citations.';
  }
  if (/review|feedback|bug|report|support|help|contact/.test(t)){
    return 'You can submit feedback or flag any answer using the buttons under every reply, or review your submissions inside <a href="profile.html">Profile</a>. Visit <a href="help.html">Help</a> for full usage guides.';
  }
  return 'That sounds like a question for our scripture AI! <a href="ask.html' + qs + '">Ask this in Gitarth Ganga AI (' + esc(outLang) + ') &rarr;</a>';
}

function esc(s){
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function build(){
  var curLang = (W.ggOutLang && W.ggOutLang.get()) || 'English';
  var langOpts = (W.ggOutLang && W.ggOutLang.optionsHTML)
    ? W.ggOutLang.optionsHTML(curLang)
    : '<option value="English">English</option>';

  var card = D.createElement('section');
  card.className = 'gg-guide-card';
  card.id = 'ggGuideCard';
  card.setAttribute('aria-label', 'Site guide');
  card.setAttribute('data-no-i18n', '');
  card.innerHTML =
    '<div class="gg-guide-head">' +
      '<div><h4>Site guide</h4><p>Finding your way around Gitarth Ganga</p></div>' +
      '<select class="gg-guide-lang" data-gg-outlang-sel aria-label="Answer language" title="Preferred answer language">' + langOpts + '</select>' +
    '</div>' +
    '<div class="gg-guide-body" id="ggGuideBody">' +
      '<p class="gg-guide-intro">Ask me where to find something on this site, how plans work, or jump straight into asking a scripture question in any language.</p>' +
      '<div class="gg-guide-chips" id="ggGuideChips">' +
        STARTERS.map(function(s){ return '<button type="button" class="gg-guide-chip">' + esc(s) + '</button>'; }).join('') +
      '</div>' +
    '</div>' +
    '<div class="gg-guide-foot">' +
      '<form class="gg-guide-form" id="ggGuideForm">' +
        '<input type="text" class="gg-guide-in" id="ggGuideIn" placeholder="Ask about this site..." autocomplete="off">' +
        '<button type="submit" class="gg-guide-send" id="ggGuideSend" aria-label="Send">&rarr;</button>' +
      '</form>' +
      '<p class="gg-guide-note">A guide to Gitarth Ganga. Always verify references in the original books.</p>' +
    '</div>';

  var fab = D.createElement('button');
  fab.type = 'button';
  fab.className = 'gg-guide-fab';
  fab.id = 'ggGuideFab';
  fab.setAttribute('aria-label', 'Open site guide');
  fab.setAttribute('aria-expanded', 'false');

  var iconChat = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var iconClose = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  fab.innerHTML = iconChat;

  D.body.appendChild(card);
  D.body.appendChild(fab);

  function setOpen(next){
    OPEN = !!next;
    card.classList.toggle('open', OPEN);
    fab.innerHTML = OPEN ? iconClose : iconChat;
    fab.setAttribute('aria-expanded', OPEN ? 'true' : 'false');
    fab.setAttribute('aria-label', OPEN ? 'Close site guide' : 'Open site guide');
    if (OPEN){
      try { sessionStorage.setItem(SEEN_KEY, '1'); } catch(e){}
      setTimeout(function(){ var i = D.getElementById('ggGuideIn'); if (i) i.focus({ preventScroll:true }); }, 180);
    }
  }
  fab.onclick = function(){ setOpen(!OPEN); };

  var sel = card.querySelector('select[data-gg-outlang-sel]');
  if (sel){
    sel.onchange = function(){
      if (W.ggOutLang && W.ggOutLang.set) W.ggOutLang.set(sel.value, true);
    };
  }

  var body = card.querySelector('#ggGuideBody');
  var inp = card.querySelector('#ggGuideIn');
  var sendBtn = card.querySelector('#ggGuideSend');

  function send(q){
    q = String(q || '').trim();
    if (!q) return;
    var chips = card.querySelector('#ggGuideChips');
    if (chips) chips.remove();

    var mMe = D.createElement('div');
    mMe.className = 'gg-guide-msg me';
    mMe.textContent = q;
    body.appendChild(mMe);

    var mBot = D.createElement('div');
    mBot.className = 'gg-guide-msg bot';
    mBot.innerHTML = replyFor(q);
    body.appendChild(mBot);

    if (W.ggTrack && typeof W.ggTrack.logEvent === 'function'){
      W.ggTrack.logEvent('site_guide', { question: q, page: location.pathname });
    }
    inp.value = '';
    sendBtn.classList.remove('ready');
    body.scrollTop = body.scrollHeight;
  }

  card.querySelectorAll('.gg-guide-chip').forEach(function(ch){
    ch.onclick = function(){ send(ch.textContent); };
  });
  inp.oninput = function(){ sendBtn.classList.toggle('ready', !!inp.value.trim()); };
  card.querySelector('#ggGuideForm').onsubmit = function(e){ e.preventDefault(); send(inp.value); };

  /* Auto-open smoothly once when user scrolls down */
  var seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch(e){}
  if (!seen){
    var onScroll = function(){
      if (W.scrollY > 240){
        W.removeEventListener('scroll', onScroll);
        if (!OPEN) setOpen(true);
      }
    };
    W.addEventListener('scroll', onScroll, { passive: true });
  }
}

if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', build);
else build();
})();
