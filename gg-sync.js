/* ===========================================================
   gg-sync.js - v44.75 (2 Jan 2027). ONE place for the cloud copy of a signed-in reader's research (api/sync.js).
   Before, two files did this, each in its own way (gg-context.js after every answer, gg-profile.js on its two buttons), and both lost things:
   a conversation went up without its answers and came back as bare questions; "Pull from cloud" wrote a flattened copy over the reader's
   research notes; the oldest conversations were sent instead of the newest; a deleted conversation came back at the next page.
   What holds now:
   - WHOLE. A conversation or a paper goes up as the browser keeps it, and comes back as it went. (Only when one is larger than the server
     takes, its oldest turns stay on this device alone.)
   - MERGED, never written over. What this device has stays. From the cloud comes what this device does not have, and a conversation
     that went on elsewhere since (newer, and not shorter).
   - DELETED STAYS DELETED. A conversation or paper the reader removed here is removed from the cloud at the next sync, and is not
     fetched again. One that only fell off the end of the list (the browser keeps the last 40) is left in the cloud.
   - ONE ACCOUNT. The copy belongs to the account that first synced from this browser. When another account signs in here, what the first
     one left on the device is not sent into the second one's account.
   - Only what changed is sent. Nothing is sent or fetched without a signed-in account. Not while "Saving" is off (nothing is kept then).
   Storage names begin with gg. ("Delete my data from this device" finds them). No new IndexedDB store.
   W.ggSync = { push({ only, all }), pull({ only }), busy() }   only: 'conversations' = what gg-context.js needs after an answer.
   =========================================================== */
(function(){
'use strict';
var W = window;
var K = { owner:'gg.sync.owner', sent:'gg.sync.sent', ids:'gg.sync.ids', gone:'gg.sync.gone', skip:'gg.sync.skip' };
var STORES = [['asks', 'gg.asks', 'a-'], ['chats', 'gg.chats', 'k-']];
var CAP = 40;                       /* the pages keep the last 40 conversations (gg-ask.js, round6.js) */
var ITEM_BYTES = 500 * 1024;        /* the server takes 600 KB for one conversation or paper */
var BATCH_BYTES = 1200 * 1024;      /* and 1500 KB in one request */

function jget(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
function jset(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }
function obj(k){ var o = jget(k, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
function bytes(s){ try { return new TextEncoder().encode(s).length; } catch(e){ return s.length * 3; } }
function safeId(id){ return String(id).replace(/[^A-Za-z0-9._:-]+/g, '-').slice(0, 70); }
function num(t){ if (typeof t === 'number') return t; var n = Date.parse(String(t || '')); return isNaN(n) ? 0 : n; }
/* when a conversation was last spoken in */
function lastT(c){
  var m = c && Array.isArray(c.msgs) ? c.msgs[c.msgs.length - 1] : null;
  return num((m && m.t) || (c && (c.u || c.t)) || 0);
}
/* a short mark that changes when the conversation does */
function stampOf(c){ return lastT(c) + ':' + (c.msgs ? c.msgs.length : 0) + ':' + String(c.title || '').length + (c.pin ? ':p' : ''); }
function listOf(key){ var L = jget(key, []); return Array.isArray(L) ? L.filter(function(c){ return c && typeof c === 'object' && c.id != null && Array.isArray(c.msgs); }) : []; }

/* ---------- who is signed in ---------- */
async function headers(){
  try {
    if (!W.ggAuth || typeof W.ggAuth.authHeaders !== 'function') return null;
    if (W.ggAuth.ready){ try { await W.ggAuth.ready; } catch(e){} }
    var h = await W.ggAuth.authHeaders();
    return h && h.Authorization ? Object.assign({}, h) : null;
  } catch(e){ return null; }
}
function uidOf(h){
  try { var p = String(h.Authorization).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); var j = JSON.parse(atob(p + '==='.slice((p.length + 3) % 4))); if (j && j.sub) return String(j.sub); } catch(e){}
  try { var s = W.ggAuth.session(); return (s && s.user && s.user.uid) ? String(s.user.uid) : ''; } catch(e){ return ''; }
}
/* the first account that syncs from this browser owns what is here. Another account: what is here now is not its own and is not sent */
function adopt(uid){
  if (!uid) return;
  var owner = ''; try { owner = localStorage.getItem(K.owner) || ''; } catch(e){}
  if (owner === uid) return;
  if (owner){
    var skip = {};
    STORES.forEach(function(S){ listOf(S[1]).forEach(function(c){ skip[S[2] + safeId(c.id)] = 1; }); });
    var n = notesLS(); if (n) n.papers.forEach(function(p){ if (p && p.id != null) skip['p-' + safeId(p.id)] = 1; });
    jset(K.skip, skip); jset(K.sent, {}); jset(K.ids, {}); jset(K.gone, {});
  }
  try { localStorage.setItem(K.owner, uid); } catch(e){}
}

/* ---------- what the reader deleted since the last sync ---------- */
/* ids = { store: { cloudId: time } } as they stood at the last sync. One that is gone now was deleted, unless it only fell off the end of
   the list: the pages drop the OLDEST when there are more than 40, so a missing one that is older than everything left, in a full list, was dropped. */
function noteDeletions(notes){
  var ids = obj(K.ids), gone = obj(K.gone), now = Date.now();
  STORES.forEach(function(S){
    var before = ids[S[0]] || {}, L = listOf(S[1]), cur = {}, oldest = Infinity;
    L.forEach(function(c){ cur[S[2] + safeId(c.id)] = lastT(c); if (!c.pin) oldest = Math.min(oldest, lastT(c)); });
    Object.keys(before).forEach(function(id){
      if (id in cur) return;
      var dropped = L.length >= CAP && before[id] <= oldest;
      if (!dropped) gone[id] = now;
    });
    ids[S[0]] = cur;
  });
  /* papers: only judged from the newest copy of the notes (notesNow). Without one, nothing is taken for deleted */
  if (notes){
    var beforeP = ids.papers || {}, curP = {};
    notes.papers.forEach(function(p){ if (p && p.id != null) curP['p-' + safeId(p.id)] = 1; });
    Object.keys(beforeP).forEach(function(id){ if (!(id in curP)) gone[id] = now; });
    ids.papers = curP;
  }
  /* a deletion is remembered for 90 days: long enough for every device to have synced */
  Object.keys(gone).forEach(function(id){ if (now - gone[id] > 90 * 86400000) delete gone[id]; });
  jset(K.ids, ids); jset(K.gone, gone);
  return gone;
}
function remember(notes){
  var ids = obj(K.ids);
  STORES.forEach(function(S){ var cur = {}; listOf(S[1]).forEach(function(c){ cur[S[2] + safeId(c.id)] = lastT(c); }); ids[S[0]] = cur; });
  if (notes){ var curP = {}; notes.papers.forEach(function(p){ if (p && p.id != null) curP['p-' + safeId(p.id)] = 1; }); ids.papers = curP; }
  jset(K.ids, ids);
}

/* ---------- research notes: localStorage and IndexedDB, as gg-tools.js keeps them (the copy with the higher save number counts) ---------- */
function parseNotes(s){ try { var n = typeof s === 'string' ? JSON.parse(s) : s; return (n && Array.isArray(n.papers)) ? n : null; } catch(e){ return null; } }
function notesLS(){ try { return parseNotes(localStorage.getItem('gg.rnotes')); } catch(e){ return null; } }
function idb(){ return new Promise(function(res, rej){ try { var r = W.indexedDB.open('gg-notes', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('kv'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; r.onblocked = function(){ rej(new Error('blocked')); }; } catch(e){ rej(e); } }); }
function idbGet(){ if (!W.indexedDB) return Promise.resolve(null); return idb().then(function(db){ return new Promise(function(res){ try { var q = db.transaction('kv', 'readonly').objectStore('kv').get('rnotes'); q.onsuccess = function(){ res(q.result || null); }; q.onerror = function(){ res(null); }; } catch(e){ res(null); } }); }, function(){ return null; }); }
function idbPut(s){ if (!W.indexedDB) return Promise.resolve(false); return idb().then(function(db){ return new Promise(function(res){ try { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(s, 'rnotes'); tx.oncomplete = function(){ res(true); }; tx.onerror = tx.onabort = function(){ res(false); }; } catch(e){ res(false); } }); }, function(){ return false; }); }
async function notesNow(){
  var a = notesLS(), b = parseNotes(await idbGet());
  return (b && (b.seq || 0) > ((a && a.seq) || 0)) ? b : a;
}

/* ---------- to the cloud ---------- */
function fit(c){
  var copy = Object.assign({}, c, { msgs:c.msgs.slice() }), s = JSON.stringify(copy);
  while (bytes(s) > ITEM_BYTES && copy.msgs.length > 1){ copy.msgs.shift(); s = JSON.stringify(copy); }
  return bytes(s) > ITEM_BYTES ? null : { conv:copy, size:bytes(s) };
}
async function send(hdr, body){
  try {
    var res = await fetch('/api/sync', { method:'POST', headers:Object.assign({ 'Content-Type':'application/json' }, hdr), body:JSON.stringify(body) });
    var data = await res.json().catch(function(){ return {}; });
    return { status:res.status, ok:res.ok && data.ok !== false, data:data };
  } catch(e){ return { status:0, ok:false, data:{} }; }
}
function failOf(r){
  var d = r.data || {};
  return { ok:false, status:r.status, code:d.code || (d.error && d.error.code) || (r.status === 401 ? 'signed-out' : r.status ? 'failed' : 'network'), message:(d.error && d.error.message) || d.message || '' };
}
var running = null;
function once(fn){ if (running) return running.then(fn, fn); running = Promise.resolve().then(fn).finally(function(){ running = null; }); return running; }

async function pushNow(o){
  o = o || {};
  var hdr = await headers(); if (!hdr) return { ok:false, code:'signed-out' };
  adopt(uidOf(hdr));
  var n = o.only === 'conversations' ? null : await notesNow();
  var gone = noteDeletions(n), sent = obj(K.sent), skip = obj(K.skip), pushed = 0, left = 0, r;

  /* deleted here: take away there */
  var goneIds = Object.keys(gone).filter(function(id){ return sent[id]; }).slice(0, 25);
  for (var g = 0; g < goneIds.length; g++){
    var id = goneIds[g], slice = id.indexOf('p-') === 0 ? 'notes_papers' : 'conversations';
    try { var dr = await fetch('/api/sync?slice=' + slice + '&id=' + encodeURIComponent(id), { method:'DELETE', headers:hdr }); if (dr.ok) delete sent[id]; } catch(e){}
  }

  /* conversations that changed, the newest first, in requests of a size the server takes */
  var items = [];
  STORES.forEach(function(S){
    listOf(S[1]).forEach(function(c){
      if (!c.msgs.length) return;
      var id = S[2] + safeId(c.id), st = stampOf(c);
      if (skip[id] || (!o.all && sent[id] === st)) return;
      var f = fit(c); if (!f){ left++; return; }
      items.push({ id:id, st:st, t:lastT(c), size:f.size, item:{ id:id, store:S[0], title:String(c.title || '').slice(0, 300), product:S[0] === 'chats' ? 'kosh' : String(c.in || 'all').slice(0, 60), updatedAt:new Date(lastT(c) || Date.now()).toISOString(), conv:f.conv } });
    });
  });
  items.sort(function(a, b){ return b.t - a.t; });
  while (items.length){
    var batch = [], size = 0;
    while (items.length && batch.length < 50 && (!batch.length || size + items[0].size <= BATCH_BYTES)){ size += items[0].size; batch.push(items.shift()); }
    r = await send(hdr, { conversations:batch.map(function(x){ return x.item; }) });
    if (!r.ok){ jset(K.sent, sent); return failOf(r); }
    if (r.data.saved && r.data.saved.conversations === batch.length){ batch.forEach(function(x){ sent[x.id] = x.st; }); pushed += batch.length; }
    else left += batch.length;
  }

  if (o.only !== 'conversations'){
    /* research notes: every paper whole */
    var papers = [];
    if (n) n.papers.forEach(function(p){
      if (!p || p.id == null) return;
      var id = 'p-' + safeId(p.id), s = JSON.stringify(p), st = String(p.u || p.t || '') + ':' + s.length;
      if (skip[id] || (!o.all && sent[id] === st)) return;
      if (bytes(s) > ITEM_BYTES){ left++; return; }
      papers.push({ id:id, st:st, size:bytes(s), item:{ id:id, title:String(p.title || '').slice(0, 300), updatedAt:num(p.u || p.t) ? new Date(num(p.u || p.t)).toISOString() : undefined, paper:p } });
    });
    while (papers.length){
      var pb = [], ps = 0;
      while (papers.length && pb.length < 50 && (!pb.length || ps + papers[0].size <= BATCH_BYTES)){ ps += papers[0].size; pb.push(papers.shift()); }
      r = await send(hdr, { notes_papers:pb.map(function(x){ return x.item; }) });
      if (!r.ok){ jset(K.sent, sent); return failOf(r); }
      if (r.data.saved && r.data.saved.notes_papers === pb.length){ pb.forEach(function(x){ sent[x.id] = x.st; }); pushed += pb.length; }
      else left += pb.length;
    }
    /* what was read: sub-subject and time */
    var read = obj('gg.read'), nos = Object.keys(read), rst = nos.length + ':' + nos.reduce(function(m, k){ return Math.max(m, Number(read[k]) || 0); }, 0);
    if (nos.length && (o.all || sent['read'] !== rst)){
      r = await send(hdr, { read_log:nos.slice(0, 500).map(function(no){ return { ref:String(no), at:Number(read[no]) || Date.now() }; }) });
      if (!r.ok){ jset(K.sent, sent); return failOf(r); }
      sent['read'] = rst;
    }
  }
  jset(K.sent, sent); remember(n);
  return { ok:true, pushed:pushed, left:left };
}

/* ---------- from the cloud ---------- */
function writeStore(S, L){
  L.sort(function(a, b){ return lastT(a) - lastT(b); });   /* the pages keep the oldest first */
  if (S[0] === 'chats'){ var pinned = L.filter(function(c){ return c.pin; }), rest = L.filter(function(c){ return !c.pin; }).slice(-CAP), keepIds = {}; pinned.concat(rest).forEach(function(c){ keepIds[c.id] = 1; }); L = L.filter(function(c){ return keepIds[c.id]; }); }
  else L = L.slice(-CAP);
  for (;;){ try { localStorage.setItem(S[1], JSON.stringify(L)); return L; } catch(e){ if (L.length < 2) return null; L.shift(); } }   /* no room: the oldest goes, as on the page */
}
async function pullNow(o){
  o = o || {};
  var hdr = await headers(); if (!hdr) return { ok:false, code:'signed-out' };
  var res, data;
  try { res = await fetch('/api/sync', { method:'GET', headers:hdr, cache:'no-store' }); data = await res.json().catch(function(){ return {}; }); }
  catch(e){ return { ok:false, code:'network', status:0 }; }
  if (!res.ok || !data || data.ok === false) return failOf({ status:res.status, data:data || {} });
  adopt(String(data.uid || uidOf(hdr)));
  var n = o.only === 'conversations' ? null : await notesNow();
  var gone = noteDeletions(n), sent = obj(K.sent), src = data.data || {}, added = 0, updated = 0, away = [];

  STORES.forEach(function(S){
    var L = listOf(S[1]), byId = {}, changed = false;
    L.forEach(function(c){ byId[String(c.id)] = c; });
    (Array.isArray(src.conversations) ? src.conversations : []).forEach(function(rw){
      var c = rw && rw.conv;
      if (!rw || rw.store !== S[0] || !c || typeof c !== 'object' || c.id == null || !Array.isArray(c.msgs) || !c.msgs.length) return;
      var id = S[2] + safeId(c.id); if (id !== rw.id) return;
      if (gone[id]){ away.push(['conversations', id]); return; }
      var here = byId[String(c.id)];
      if (!here){ byId[String(c.id)] = c; L.push(c); added++; changed = true; sent[id] = stampOf(c); }
      else if (lastT(c) > lastT(here) && c.msgs.length >= here.msgs.length){ L[L.indexOf(here)] = c; byId[String(c.id)] = c; updated++; changed = true; sent[id] = stampOf(c); }
    });
    if (changed) writeStore(S, L);
  });

  var notes = 0, read = 0;
  if (o.only !== 'conversations'){
    /* papers this device does not have are added. Not on a page where the notes are open in memory (gg-tools.js): its next save would lose them */
    var remoteP = (Array.isArray(src.notes_papers) ? src.notes_papers : []).filter(function(rw){ return rw && rw.paper && typeof rw.paper === 'object' && rw.paper.id != null && 'p-' + safeId(rw.paper.id) === rw.id; });
    remoteP.filter(function(rw){ return gone[rw.id]; }).forEach(function(rw){ away.push(['notes_papers', rw.id]); });
    if (!W.ggTools && remoteP.length){
      var have = {}; n = n || { cur:'', papers:[] };
      n.papers.forEach(function(p){ if (p && p.id != null) have[String(p.id)] = 1; });
      remoteP.forEach(function(rw){ if (gone[rw.id] || have[String(rw.paper.id)]) return; n.papers.push(rw.paper); have[String(rw.paper.id)] = 1; notes++; sent[rw.id] = String(rw.paper.u || rw.paper.t || '') + ':' + JSON.stringify(rw.paper).length; });
      if (notes){ if (!n.cur && n.papers.length) n.cur = n.papers[0].id; n.seq = (n.seq || 0) + 1; var s = JSON.stringify(n); try { localStorage.setItem('gg.rnotes', s); } catch(e){} await idbPut(s); }
    }
    if (Array.isArray(src.read_log) && src.read_log.length){
      var map = obj('gg.read');
      src.read_log.forEach(function(rw){ var no = rw && rw.ref, t = num(rw && rw.at); if (no && (!map[no] || t > map[no])){ map[no] = t || Date.now(); read++; } });
      if (read) jset('gg.read', map);
    }
    var u = src.usage_daily;
    if (u && u.date && isFinite(Number(u.count))) jset('gg.quota', { day:u.date, used:Number(u.count) });
  }

  /* deleted here, still there: take away there too */
  for (var i = 0; i < away.length && i < 25; i++){
    try { await fetch('/api/sync?slice=' + away[i][0] + '&id=' + encodeURIComponent(away[i][1]), { method:'DELETE', headers:hdr }); delete sent[away[i][1]]; } catch(e){}
  }
  jset(K.sent, sent); remember(n);
  if (added || updated){
    try { W.dispatchEvent(new CustomEvent('gg-chats-synced', { detail:{ count:added + updated } })); } catch(e){}
    if (typeof W.askConvs === 'function'){ try { W.askConvs(); } catch(e){} }
  }
  return { ok:true, added:added, updated:updated, notes:notes, read:read };
}

W.ggSync = {
  push: function(o){ return once(function(){ return pushNow(o).catch(function(){ return { ok:false, code:'failed' }; }); }); },
  pull: function(o){ return once(function(){ return pullNow(o).catch(function(){ return { ok:false, code:'failed' }; }); }); },
  busy: function(){ return !!running; }
};
})();
