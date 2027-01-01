/* ===========================================================
   gg-track.js — Non-blocking activity logging (Q&A + Share / Cite / WhatsApp)
   Posts to POST /api/events with parent-child chatId grouping.
   Never blocks or breaks the UI; safe for both signed-in users and guests.
   =========================================================== */
(function(){
'use strict';
var W = window, D = document;
var TAB_KEY = 'gg.track.chat';
var DEDUPE_MS = 1200;
var lastEvt = {};

function randId(prefix){
  var r = '';
  try {
    if (W.crypto && crypto.randomUUID) return (prefix || 'c') + '-' + crypto.randomUUID();
  } catch (e){}
  r = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  return (prefix || 'c') + '-' + r;
}

function tabChatId(){
  try {
    var existing = sessionStorage.getItem(TAB_KEY);
    if (existing) return existing;
    var created = randId('chat');
    sessionStorage.setItem(TAB_KEY, created);
    return created;
  } catch (e){
    return W.__ggTrackTabId || (W.__ggTrackTabId = randId('chat'));
  }
}

function currentChatId(explicit){
  if (explicit && typeof explicit === 'string') return explicit;
  if (W.__ggActiveChatId && typeof W.__ggActiveChatId === 'string') return W.__ggActiveChatId;
  try {
    var cur = localStorage.getItem('gg.chatCur');
    if (cur && /^[\w\-:.]{2,100}$/.test(cur)) return cur;
  } catch (e){}
  return tabChatId();
}

function setActiveChatId(id){
  if (id && typeof id === 'string') W.__ggActiveChatId = id;
  else W.__ggActiveChatId = '';
}

function resetTabChatId(){
  var next = randId('chat');
  try { sessionStorage.setItem(TAB_KEY, next); } catch (e){}
  W.__ggTrackTabId = next;
  W.__ggActiveChatId = '';
  return next;
}

function detectProduct(){
  if (W.ggAsk && W.ggAsk.product && W.ggAsk.product.id) return String(W.ggAsk.product.id);
  if (W.ggAsk && W.ggAsk.all) return 'all';
  if (/achaurya/i.test(location.pathname)) return 'achaurya';
  try {
    var p = new URLSearchParams(location.search);
    return p.get('in') || p.get('id') || 'site';
  } catch (e){
    return 'site';
  }
}

function authHdrs(){
  var base = { 'Content-Type':'application/json' };
  try {
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var r = W.ggAuth.authHeaders();
      if (r && typeof r.then === 'function'){
        return r.then(function(ah){
          if (ah && typeof ah === 'object') Object.assign(base, ah);
          return base;
        }, function(){ return base; });
      }
      if (r && typeof r === 'object') Object.assign(base, r);
    }
  } catch (e){}
  return Promise.resolve(base);
}

function shouldSend(key){
  var now = Date.now();
  if (lastEvt[key] && (now - lastEvt[key]) < DEDUPE_MS) return false;
  lastEvt[key] = now;
  return true;
}

function postEvent(payload){
  try {
    authHdrs().then(function(headers){
      fetch('/api/events', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function(){});
    }).catch(function(){});
  } catch (e){}
}

function logQA(o){
  o = o || {};
  var q = String(o.question || '').trim();
  if (!q) return;
  var chatId = currentChatId(o.chatId);
  var payload = {
    kind: 'qa',
    chatId: chatId,
    eventType: null,
    product: String(o.product || detectProduct()).slice(0, 80),
    page: String(o.page || location.pathname).slice(0, 200),
    question: q.slice(0, 4000),
    answerText: String(o.answerText || '').slice(0, 16000),
    model: String(o.model || '').slice(0, 80),
    level: String(o.level || (W.ggLevel ? W.ggLevel() : '')).slice(0, 40),
    meta: o.meta && typeof o.meta === 'object' ? o.meta : {}
  };
  postEvent(payload);
  return chatId;
}

function logEvent(eventType, o){
  eventType = String(eventType || '').toLowerCase();
  if (!/^(share|cite|whatsapp)$/.test(eventType)) return;
  o = o || {};
  var chatId = o.chatId !== undefined ? o.chatId : currentChatId();
  var key = eventType + '|' + (chatId || '');
  if (!o.force && !shouldSend(key)) return;
  var payload = {
    kind: 'event',
    chatId: chatId || null,
    eventType: eventType,
    product: String(o.product || detectProduct()).slice(0, 80),
    page: String(o.page || location.pathname).slice(0, 200),
    question: String(o.question || '').slice(0, 1200),
    answerText: String(o.answerText || '').slice(0, 4000),
    meta: o.meta && typeof o.meta === 'object' ? o.meta : {}
  };
  postEvent(payload);
}

/* Global capture-phase click listener for automatic WhatsApp / Share / Cite tracking */
D.addEventListener('click', function(e){
  try {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('a, button, [data-track]');
    if (!el) return;

    var dt = String(el.getAttribute('data-track') || '').toLowerCase();
    var href = String(el.getAttribute('href') || '').toLowerCase();
    var aria = String(el.getAttribute('aria-label') || '').trim().toLowerCase();
    var txt = String(el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    var cls = el.classList;

    var ev = '';
    if (dt === 'whatsapp' || href.indexOf('wa.me') > -1 || href.indexOf('whatsapp.com') > -1 ||
        aria.indexOf('whatsapp') > -1 || txt.indexOf('whatsapp') > -1){
      ev = 'whatsapp';
    } else if (dt === 'share' || (cls && cls.contains('m-share')) ||
               /^share\b/.test(aria) || /^share\b/.test(txt)){
      ev = 'share';
    } else if (dt === 'cite' || (cls && cls.contains('m-cite')) ||
               /^cite\b/.test(aria) || /^cite\b/.test(txt)){
      ev = 'cite';
    }

    if (ev){
      logEvent(ev, {
        meta: {
          auto: true,
          tag: el.tagName ? el.tagName.toLowerCase() : '',
          label: String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
        }
      });
    }
  } catch (err){}
}, true);

W.ggTrack = {
  logQA: logQA,
  logEvent: logEvent,
  currentChatId: currentChatId,
  setActiveChatId: setActiveChatId,
  resetTabChatId: resetTabChatId
};
})();
