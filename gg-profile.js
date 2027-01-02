/* ===========================================================
   GITARTH GANGA — USER PROFILE  (gg-profile.js)
   Standalone profile & activity page (profile.html):
     - Account & Active Plan Card (3 plans: Free $0 / 3/day,
       Basic $1 / 10/day, Unlimited $8 / unlimited; instant
       activation via ggPaywall.activatePlan / POST /api/plan)
     - Research & Chat History (gg.asks, gg.chats)
     - Notes & Papers (gg.rnotes + IndexedDB gg-notes if present)
     - Reading History (gg.read)
     - My Reviews & Feedback (GET /api/reviews + local fallback)
   =========================================================== */
(function(){
'use strict';

var W = window, D = document;
var PLAN_ORDER = ['free', 'basic', 'unlimited'];
var PLAN_DEFAULTS = {
  free:      { displayName:'Free',      priceLabel:'$0', dailyQuestions:3 },
  basic:     { displayName:'Basic',     priceLabel:'$1', dailyQuestions:10 },
  unlimited: { displayName:'Unlimited', priceLabel:'$8', dailyQuestions:null }
};

var state = {
  tab: 'history',
  ses: null,
  plan: 'free',
  chats: [],
  papers: [],
  reads: [],
  reviews: []
};

function $(id){ return D.getElementById(id); }
function esc(v){
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function jget(k, d){
  try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; }
}
function fmtDate(v){
  if (!v) return '—';
  var d = (typeof v === 'object' && v.seconds) ? new Date(v.seconds * 1000) : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString(undefined, { year:'numeric', month:'short', day:'2-digit', hour:'2-digit', minute:'2-digit' });
}
function lastMsgTime(c){
  var m = Array.isArray(c && c.msgs) ? c.msgs[c.msgs.length - 1] : null;
  var t = (m && m.t) || (c && (c.u || c.t || c.updatedAt || c.createdAt)) || 0;
  var n = typeof t === 'number' ? t : Date.parse(t);
  return isNaN(n) ? 0 : n;
}
function normalizePlanId(id){
  id = String(id || 'free').toLowerCase();
  if (id === 'basic' || id === 'tiny') return 'basic';
  if (id === 'unlimited' || id === 'individual' || id === 'institutional' || id === 'partner') return 'unlimited';
  return 'free';
}
function planMeta(id){
  id = normalizePlanId(id);
  var gp = W.ggPaywall;
  if (gp && typeof gp.getTierInfo === 'function'){
    var info = gp.getTierInfo(id);
    if (info) return {
      id: id,
      displayName: info.displayName || PLAN_DEFAULTS[id].displayName,
      priceLabel: info.priceLabel || PLAN_DEFAULTS[id].priceLabel,
      dailyQuestions: (info.limits && info.limits.dailyQuestions !== undefined) ? info.limits.dailyQuestions : (info.dailyQuestions !== undefined ? info.dailyQuestions : PLAN_DEFAULTS[id].dailyQuestions)
    };
  }
  return Object.assign({ id:id }, PLAN_DEFAULTS[id]);
}

var toastTimer = null;
function toast(msg){
  var el = $('pfToast');
  el.textContent = String(msg || '');
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.hidden = true; }, 3500);
}

/* ---------- Theme ---------- */
function applyTheme(dark){
  D.documentElement.classList.toggle('pf-dark', !!dark);
  var b = $('pfThemeBtn');
  if (b) b.textContent = dark ? 'Light' : 'Dark';
}
function initTheme(){
  var dark = false;
  try {
    var s = localStorage.getItem('gg.dark');
    if (s === '1' || s === 'true') dark = true;
    else if (s === '0' || s === 'false') dark = false;
    else dark = !!(W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e){}
  applyTheme(dark);
}
function toggleTheme(){
  var next = !D.documentElement.classList.contains('pf-dark');
  try { localStorage.setItem('gg.dark', next ? '1' : '0'); } catch (e){}
  applyTheme(next);
}

/* ---------- Auth Headers ---------- */
async function getAuthHeaders(){
  try {
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var h = await W.ggAuth.authHeaders();
      return (h && typeof h === 'object') ? Object.assign({}, h) : {};
    }
  } catch (e){}
  return {};
}

/* ---------- Account & Plan Card ---------- */
function paintAccount(){
  var ses = jget('gg.session', null);
  state.ses = ses;
  var u = (ses && ses.user) || {};
  var name = u.name || u.displayName || (u.email ? u.email.split('@')[0] : 'Guest Researcher');
  var email = u.email || 'Local browser profile (sign in to sync across devices)';
  var accessRole = u.accessRole || (ses && ses.accessRole) || (ses && ses.guest ? 'guest' : 'member');
  var clientId = u.clientId || (ses && ses.clientId) || 'public';
  var persona = u.role || (localStorage.getItem('gg.role') || '');
  state.plan = normalizePlanId((ses && ses.plan) || 'free');

  $('pfAvatar').textContent = (name || 'G').trim().charAt(0).toUpperCase();
  $('pfName').textContent = name;
  $('pfEmail').textContent = email;

  var badges = [];
  if (clientId && clientId !== 'public') badges.push('<span class="pf-badge pf-badge-accent">Org: ' + esc(clientId) + '</span>');
  else badges.push('<span class="pf-badge">Tenant: public</span>');
  if (accessRole === 'super_admin' || accessRole === 'client_admin'){
    badges.push('<span class="pf-badge pf-badge-ok">Role: ' + esc(accessRole) + '</span>');
    $('pfAdminLink').hidden = false;
  } else {
    $('pfAdminLink').hidden = true;
  }
  if (persona) badges.push('<span class="pf-badge">Persona: ' + esc(persona) + '</span>');
  $('pfBadges').innerHTML = badges.join('');

  paintPlan();
}

function paintPlan(){
  var meta = planMeta(state.plan);
  var day = new Date().toISOString().slice(0, 10);
  var q = jget('gg.quota', {});
  var used = (q && q.day === day) ? (q.used || 0) : 0;
  var lim = meta.dailyQuestions;
  var isUnlim = !lim || lim <= 0;

  $('pfPlanTitle').textContent = meta.displayName + ' (' + meta.priceLabel + ')';
  $('pfUsageVal').textContent = isUnlim ? (used + ' / Unlimited') : (used + ' / ' + lim);
  var pct = isUnlim ? Math.min(100, used ? 12 : 0) : Math.min(100, Math.round((used / lim) * 100));
  $('pfBarFill').style.width = pct + '%';

  var host = $('pfPlanSwitch');
  host.innerHTML = PLAN_ORDER.map(function(pid){
    var m = planMeta(pid);
    var cap = (!m.dailyQuestions || m.dailyQuestions <= 0) ? 'Unlimited q/day' : (m.dailyQuestions + ' questions/day');
    var active = pid === state.plan;
    return '<button type="button" class="pf-plan-btn' + (active ? ' active' : '') + '" data-plan-id="' + esc(pid) + '">' +
      '<strong>' + esc(m.displayName) + ' · ' + esc(m.priceLabel) + '</strong>' +
      '<span>' + esc(cap) + (active ? ' · Current' : ' · Activate') + '</span>' +
    '</button>';
  }).join('');

  host.querySelectorAll('[data-plan-id]').forEach(function(btn){
    btn.onclick = function(){ activatePlan(btn.getAttribute('data-plan-id')); };
  });
}

async function activatePlan(planId){
  planId = normalizePlanId(planId);
  var msgEl = $('pfPlanMsg');
  msgEl.textContent = 'Activating…';
  try {
    var result = null;
    if (W.ggPaywall && typeof W.ggPaywall.activatePlan === 'function'){
      result = await W.ggPaywall.activatePlan(planId);
    } else {
      var headers = await getAuthHeaders();
      headers['Content-Type'] = 'application/json';
      var res = await fetch('/api/plan', { method:'POST', headers:headers, body:JSON.stringify({ plan: planId }) }).catch(function(){ return null; });
      if (res && res.ok) result = await res.json().catch(function(){ return { ok:true, activated:true, plan:planId }; });
      var ses = jget('gg.session', { user:{}, ai:true }) || { user:{}, ai:true };
      ses.plan = planId;
      try { localStorage.setItem('gg.session', JSON.stringify(ses)); } catch (e){}
      try { W.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:ses } })); } catch (e){}
    }
    state.plan = planId;
    var meta = planMeta(planId);
    var txt = 'Plan activated! You are now on ' + meta.displayName + ' (' + meta.priceLabel + ').';
    msgEl.textContent = txt;
    toast((result && result.message) || txt);
    paintPlan();
  } catch (e){
    msgEl.textContent = 'Could not activate plan right now.';
  }
}

/* ---------- Load Data ---------- */
function loadLocalChats(){
  var asks = jget('gg.asks', []);
  var chats = jget('gg.chats', []);
  var merged = [];
  if (Array.isArray(asks)) asks.forEach(function(c){ merged.push(Object.assign({ _src:'ask' }, c)); });
  if (Array.isArray(chats)) chats.forEach(function(c){ merged.push(Object.assign({ _src:'kosh' }, c)); });
  merged.sort(function(a, b){ return lastMsgTime(b) - lastMsgTime(a); });
  state.chats = merged;
  $('pfCntHistory').textContent = String(merged.length);
}

function loadPapersFromIDB(){
  return new Promise(function(resolve){
    if (!W.indexedDB){ resolve([]); return; }
    try {
      var req = W.indexedDB.open('gg-notes');
      req.onerror = function(){ resolve([]); };
      req.onsuccess = function(){
        var db = req.result;
        if (!db.objectStoreNames || !db.objectStoreNames.length){ db.close(); resolve([]); return; }
        var storeName = db.objectStoreNames[0];
        try {
          var tx = db.transaction(storeName, 'readonly');
          var getAll = tx.objectStore(storeName).getAll();
          getAll.onsuccess = function(){ db.close(); resolve(Array.isArray(getAll.result) ? getAll.result : []); };
          getAll.onerror = function(){ db.close(); resolve([]); };
        } catch (e){ db.close(); resolve([]); }
      };
    } catch (e){ resolve([]); }
  });
}

async function loadNotes(){
  var rn = jget('gg.rnotes', null);
  var papers = (rn && Array.isArray(rn.papers)) ? rn.papers.slice() : [];
  if (!papers.length){
    var idb = await loadPapersFromIDB();
    idb.forEach(function(rec){
      if (rec && Array.isArray(rec.papers)) papers = papers.concat(rec.papers);
      else if (rec && rec.items) papers.push(rec);
    });
  }
  papers.sort(function(a, b){ return Date.parse(b.u || b.t || 0) - Date.parse(a.u || a.t || 0); });
  state.papers = papers;
  $('pfCntNotes').textContent = String(papers.length);
}

function loadReading(){
  var r = jget('gg.read', {});
  var arr = Object.keys(r || {}).map(function(no){ return { no:no, t:Number(r[no]) || 0 }; });
  arr.sort(function(a, b){ return b.t - a.t; });
  state.reads = arr;
  $('pfCntReading').textContent = String(arr.length);
}

async function loadReviews(){
  var list = [];
  try {
    var headers = await getAuthHeaders();
    var res = await fetch('/api/reviews', { headers:headers, cache:'no-store' });
    if (res.ok){
      var d = await res.json();
      if (Array.isArray(d.reviews)) list = d.reviews;
      else if (Array.isArray(d.items)) list = d.items;
    }
  } catch (e){}

  if (!list.length){
    var rep = jget('gg.reports', []);
    if (Array.isArray(rep)) rep.forEach(function(x){
      list.push({
        type: x.type || 'answer_report',
        verdict: x.verdict,
        question: x.question || x.q || '',
        note: x.note || '',
        product: x.product || '',
        status: 'saved locally',
        createdAt: x.t || x.createdAt
      });
    });
    var fb = jget('gg.feedbacklog', []);
    if (Array.isArray(fb)) fb.forEach(function(x){
      list.push({
        type: 'feedback',
        note: x.text || '',
        product: x.about || '',
        status: 'saved locally',
        createdAt: x.t
      });
    });
  }
  list.sort(function(a, b){ return Date.parse(b.createdAt || b.t || 0) - Date.parse(a.createdAt || a.t || 0); });
  state.reviews = list;
  $('pfCntReviews').textContent = String(list.length);
}

/* ---------- Renderers ---------- */
function renderHistory(){
  var el = $('panel-history');
  el.innerHTML = '<div class="pf-toolbar"><input type="search" class="pf-search" id="pfHistQ" placeholder="Search conversations and questions…"></div><div class="pf-list" id="pfHistList"></div>';
  function paint(q){
    q = String(q || '').toLowerCase();
    var list = state.chats.filter(function(c){
      return !q || JSON.stringify([c.title, c.in, c.msgs]).toLowerCase().indexOf(q) >= 0;
    });
    var host = $('pfHistList');
    if (!list.length){
      host.innerHTML = '<div class="pf-empty">No conversations found yet. Start asking on <a href="ask.html">Ask</a> or <a href="achaurya.html">Kosh</a>.</div>';
      return;
    }
    host.innerHTML = list.map(function(c){
      var msgCount = Array.isArray(c.msgs) ? c.msgs.length : 0;
      var href = c._src === 'ask'
        ? ('ask.html?' + (c.in ? 'in=' + encodeURIComponent(c.in) + '&' : '') + 'chat=' + encodeURIComponent(c.id || ''))
        : ('achaurya.html?chat=' + encodeURIComponent(c.id || ''));
      var preview = '';
      if (Array.isArray(c.msgs) && c.msgs[0]) preview = String(c.msgs[0].text || c.msgs[0].q || '').slice(0, 160);
      return '<div class="pf-item">' +
        '<div class="pf-item-body">' +
          '<div class="pf-item-title">' + esc(c.title || preview || 'Untitled conversation') + '</div>' +
          '<div class="pf-item-meta">' +
            '<span class="pf-tag">' + esc(c.in || (c._src === 'kosh' ? 'kosh' : 'all products')) + '</span>' +
            '<span>' + msgCount + ' message' + (msgCount === 1 ? '' : 's') + '</span>' +
            '<span>' + esc(fmtDate(lastMsgTime(c))) + '</span>' +
          '</div>' +
        '</div>' +
        '<a class="pf-btn pf-btn-sm pf-btn-ghost" href="' + esc(href) + '">Open</a>' +
      '</div>';
    }).join('');
  }
  paint('');
  $('pfHistQ').oninput = function(){ paint(this.value); };
}

function renderNotes(){
  var el = $('panel-notes');
  el.innerHTML = '<div class="pf-toolbar">' +
    '<input type="search" class="pf-search" id="pfNoteQ" placeholder="Search papers, tags, or saved passages…">' +
    '<button type="button" class="pf-btn pf-btn-sm pf-btn-primary" id="pfExportNotes">Export JSON</button>' +
  '</div><div class="pf-list" id="pfNoteList"></div>';
  function paint(q){
    q = String(q || '').toLowerCase();
    var list = state.papers.filter(function(p){
      return !q || JSON.stringify([p.title, p.items]).toLowerCase().indexOf(q) >= 0;
    });
    var host = $('pfNoteList');
    if (!list.length){
      host.innerHTML = '<div class="pf-empty">No saved papers or research notes found in this browser yet.</div>';
      return;
    }
    host.innerHTML = list.map(function(p){
      var items = Array.isArray(p.items) ? p.items : [];
      var tags = {};
      items.forEach(function(it){ (it.tags || []).forEach(function(tg){ tags[tg] = true; }); });
      var tagList = Object.keys(tags);
      return '<div class="pf-item"><div class="pf-item-body">' +
        '<div class="pf-item-title">' + esc(p.title || 'Untitled paper') + '</div>' +
        '<div class="pf-item-meta">' +
          '<span>' + items.length + ' saved item' + (items.length === 1 ? '' : 's') + '</span>' +
          '<span>Updated ' + esc(fmtDate(p.u || p.t)) + '</span>' +
          tagList.slice(0, 6).map(function(tg){ return '<span class="pf-tag">' + esc(tg) + '</span>'; }).join('') +
        '</div>' +
      '</div></div>';
    }).join('');
  }
  paint('');
  $('pfNoteQ').oninput = function(){ paint(this.value); };
  $('pfExportNotes').onclick = function(){
    var blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), papers: state.papers }, null, 2)], { type:'application/json' });
    var a = D.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gitarth-ganga-notes.json';
    D.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    toast('Notes exported as JSON');
  };
}

function renderReading(){
  var el = $('panel-reading');
  if (!state.reads.length){
    el.innerHTML = '<div class="pf-empty">No reading history yet. Open any sub-subject in the <a href="achaurya.html">Kosh</a> to track it here.</div>';
    return;
  }
  el.innerHTML = '<div class="pf-list">' + state.reads.slice(0, 120).map(function(r){
    return '<div class="pf-item">' +
      '<div class="pf-item-body">' +
        '<div class="pf-item-title">Sub-subject <code>' + esc(r.no) + '</code></div>' +
        '<div class="pf-item-meta"><span>Last opened ' + esc(fmtDate(r.t)) + '</span></div>' +
      '</div>' +
      '<a class="pf-btn pf-btn-sm pf-btn-ghost" href="achaurya.html?no=' + encodeURIComponent(r.no) + '">Open in Kosh</a>' +
    '</div>';
  }).join('') + '</div>';
}

function renderReviews(){
  var el = $('panel-reviews');
  if (!state.reviews.length){
    el.innerHTML = '<div class="pf-empty">You have not submitted any reviews or feedback yet.</div>';
    return;
  }
  el.innerHTML = '<div class="pf-list">' + state.reviews.map(function(r){
    var badge = r.verdict ? ('<span class="pf-badge ' + (r.verdict === 'up' ? 'pf-badge-ok' : '') + '">' + esc(r.verdict) + '</span>')
      : (r.rating ? '<span class="pf-badge">' + esc(r.rating) + ' ★</span>' : '');
    return '<div class="pf-item"><div class="pf-item-body">' +
      '<div class="pf-item-title">' + esc(r.question || r.q || r.type || 'Feedback') + '</div>' +
      '<div class="pf-item-meta">' +
        '<span class="pf-tag">' + esc(r.type || 'feedback') + '</span>' + badge +
        (r.product ? '<span>' + esc(r.product) + '</span>' : '') +
        '<span class="pf-badge">' + esc(r.status || 'new') + '</span>' +
        '<span>' + esc(fmtDate(r.createdAt || r.at || r.t)) + '</span>' +
      '</div>' +
      (r.note ? '<div class="pf-item-text">' + esc(r.note) + '</div>' : '') +
    '</div></div>';
  }).join('') + '</div>';
}

/* ---------- Cloud Sync (POST / GET /api/sync) ---------- */
function setSyncMsg(msg){
  var el = $('pfSyncMsg');
  if (el) el.textContent = String(msg || '');
}
function localToSyncPayload(){
  var asks = jget('gg.asks', []);
  var chats = jget('gg.chats', []);
  var conversations = [];
  if (Array.isArray(asks)) asks.forEach(function(c, i){
    if (!c || typeof c !== 'object') return;
    conversations.push({
      id: String(c.id || ('ask-' + i)),
      title: String(c.title || ''),
      product: String(c.in || 'all'),
      messages: Array.isArray(c.msgs) ? c.msgs.slice(-40).map(function(m){
        return { role: (m && m.role === 'ai') ? 'assistant' : ((m && m.role) || 'user'), content: String((m && (m.text || m.content || m.q)) || ''), at: (m && m.t) ? new Date(m.t).toISOString() : undefined };
      }) : [],
      updatedAt: lastMsgTime(c) ? new Date(lastMsgTime(c)).toISOString() : undefined
    });
  });
  if (Array.isArray(chats)) chats.forEach(function(c, i){
    if (!c || typeof c !== 'object') return;
    conversations.push({
      id: String(c.id || ('kosh-' + i)),
      title: String(c.title || ''),
      product: 'kosh',
      messages: Array.isArray(c.msgs) ? c.msgs.slice(-40).map(function(m){
        return { role: (m && m.role === 'ai') ? 'assistant' : ((m && m.role) || 'user'), content: String((m && (m.text || m.content || m.q)) || ''), at: (m && m.t) ? new Date(m.t).toISOString() : undefined };
      }) : [],
      updatedAt: lastMsgTime(c) ? new Date(lastMsgTime(c)).toISOString() : undefined
    });
  });

  var rn = jget('gg.rnotes', { papers: [] });
  var papers = (rn && Array.isArray(rn.papers)) ? rn.papers : [];
  var notes_papers = papers.map(function(p, i){
    var items = Array.isArray(p.items) ? p.items : [];
    var tags = {};
    items.forEach(function(it){ (it.tags || []).forEach(function(tg){ tags[tg] = true; }); });
    var bodyText = items.map(function(it){ return String(it.text || ''); }).filter(Boolean).join('\n\n');
    return {
      id: String(p.id || ('paper-' + i)),
      title: String(p.title || 'Untitled paper'),
      body: bodyText.slice(0, 10000),
      tags: Object.keys(tags).slice(0, 20),
      updatedAt: p.u || p.t || undefined
    };
  });

  var readObj = jget('gg.read', {});
  var read_log = Object.keys(readObj || {}).slice(0, 50).map(function(no){
    var ms = Number(readObj[no]) || 0;
    return {
      id: 'read-' + String(no).replace(/[^A-Za-z0-9._:-]+/g, '-'),
      title: 'Sub-subject ' + no,
      ref: String(no),
      product: 'kosh',
      href: 'achaurya.html?no=' + encodeURIComponent(no),
      at: ms ? new Date(ms).toISOString() : new Date().toISOString()
    };
  });

  return {
    conversations: conversations.slice(0, 50),
    notes_papers: notes_papers.slice(0, 50),
    read_log: read_log
  };
}
async function pushCloudSync(){
  var btn = $('pfSyncPush');
  if (btn) btn.disabled = true;
  setSyncMsg('Syncing to cloud…');
  try {
    var headers = await getAuthHeaders();
    if (!headers.Authorization){
      setSyncMsg('Sign in required to sync to cloud.');
      toast('Sign in to sync your research to the cloud.');
      return;
    }
    headers['Content-Type'] = 'application/json';
    var payload = localToSyncPayload();
    var res = await fetch('/api/sync', { method:'POST', headers:headers, body:JSON.stringify(payload) });
    var data = await res.json().catch(function(){ return {}; });
    if (data && data.code === 'db-not-configured'){
      setSyncMsg('Cloud sync is not configured yet (Supabase env vars missing).');
      return;
    }
    if (res.status === 401){
      setSyncMsg('Sign in required to sync to cloud.');
      return;
    }
    if (!res.ok || data.ok === false){
      setSyncMsg((data.error && data.error.message) || data.message || ('Sync failed (HTTP ' + res.status + ').'));
      return;
    }
    setSyncMsg('Synced to cloud.');
    toast('Synced to cloud!');
  } catch (e){
    setSyncMsg('Could not reach /api/sync right now.');
  } finally {
    if (btn) btn.disabled = false;
  }
}
async function pullCloudSync(){
  var btn = $('pfSyncPull');
  if (btn) btn.disabled = true;
  setSyncMsg('Pulling from cloud…');
  try {
    var headers = await getAuthHeaders();
    if (!headers.Authorization){
      setSyncMsg('Sign in required to pull from cloud.');
      toast('Sign in to pull your research from the cloud.');
      return;
    }
    var res = await fetch('/api/sync', { method:'GET', headers:headers, cache:'no-store' });
    var data = await res.json().catch(function(){ return {}; });
    if (data && data.code === 'db-not-configured'){
      setSyncMsg('Cloud sync is not configured yet (Supabase env vars missing).');
      return;
    }
    if (res.status === 401){
      setSyncMsg('Sign in required to pull from cloud.');
      return;
    }
    if (!res.ok || data.ok === false){
      setSyncMsg((data.error && data.error.message) || data.message || ('Pull failed (HTTP ' + res.status + ').'));
      return;
    }
    var src = data.data || {};
    try {
      if (Array.isArray(src.conversations) && src.conversations.length){
        var asks = [], chats = [];
        src.conversations.forEach(function(c){
          var local = {
            id: c.id,
            title: c.title || '',
            in: c.product && c.product !== 'kosh' && c.product !== 'all' ? c.product : '',
            u: c.updatedAt || c.createdAt || new Date().toISOString(),
            msgs: Array.isArray(c.messages) ? c.messages.map(function(m){
              return { role: m.role === 'assistant' ? 'ai' : 'user', text: m.content || '', t: m.at ? Date.parse(m.at) || Date.now() : Date.now() };
            }) : []
          };
          if (c.product === 'kosh') chats.push(local);
          else asks.push(local);
        });
        if (asks.length) localStorage.setItem('gg.asks', JSON.stringify(asks));
        if (chats.length) localStorage.setItem('gg.chats', JSON.stringify(chats));
      }
      if (Array.isArray(src.notes_papers) && src.notes_papers.length){
        var papers = src.notes_papers.map(function(p){
          return {
            id: p.id,
            title: p.title || 'Untitled paper',
            u: p.updatedAt || p.createdAt || new Date().toISOString(),
            items: p.body ? [{ id: 'it-' + p.id, k: 'text', text: p.body, tags: Array.isArray(p.tags) ? p.tags : [] }] : []
          };
        });
        localStorage.setItem('gg.rnotes', JSON.stringify({ papers: papers }));
      }
      if (Array.isArray(src.read_log) && src.read_log.length){
        var rmap = jget('gg.read', {});
        src.read_log.forEach(function(r){
          var no = r.ref || '';
          var t = Date.parse(r.at || r.updatedAt || '') || 0;
          if (no && (!rmap[no] || t > rmap[no])) rmap[no] = t;
        });
        localStorage.setItem('gg.read', JSON.stringify(rmap));
      }
      if (src.usage_daily && src.usage_daily.date && Number.isFinite(Number(src.usage_daily.count || src.usage_daily.questions))){
        localStorage.setItem('gg.quota', JSON.stringify({ day: src.usage_daily.date, used: Number(src.usage_daily.count || src.usage_daily.questions) }));
      }
    } catch (e){}
    paintPlan();
    loadLocalChats();
    loadReading();
    await loadNotes();
    renderHistory();
    renderNotes();
    renderReading();
    setSyncMsg('Pulled latest from cloud.');
    toast('Pulled from cloud!');
  } catch (e){
    setSyncMsg('Could not reach /api/sync right now.');
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ---------- Tabs & Init ---------- */
function selectTab(tab){
  if (['history', 'notes', 'reading', 'reviews'].indexOf(tab) < 0) tab = 'history';
  state.tab = tab;
  D.querySelectorAll('.pf-tab').forEach(function(b){
    var on = b.getAttribute('data-tab') === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  D.querySelectorAll('.pf-panel').forEach(function(p){
    p.hidden = p.getAttribute('data-panel') !== tab;
  });
  if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
}

async function init(){
  initTheme();
  $('pfThemeBtn').onclick = toggleTheme;
  if ($('pfSyncPush')) $('pfSyncPush').onclick = pushCloudSync;
  if ($('pfSyncPull')) $('pfSyncPull').onclick = pullCloudSync;
  D.querySelectorAll('.pf-tab').forEach(function(b){
    b.onclick = function(){ selectTab(b.getAttribute('data-tab')); };
  });
  /* Note: keep user.role strictly in sync with gg.role */
  var acct = $('pfRoleBtns');
  if (acct){
    var rnow = jget('gg.role', '') || (jget('gg.session', {}) || {}).user && jget('gg.session', {}).user.role || 'student';
    acct.querySelectorAll('[data-pf-role]').forEach(function(b){ b.classList.toggle('pf-btn-primary', b.getAttribute('data-pf-role') === rnow); });
  }
  W.addEventListener('gg-session', paintAccount);

  if (W.ggAuth && W.ggAuth.ready){
    try { await W.ggAuth.ready; } catch (e){}
  }
  paintAccount();
  loadLocalChats();
  loadReading();
  await Promise.all([loadNotes(), loadReviews()]);

  /* Refresh plan from /api/me if authenticated */
  try {
    var headers = await getAuthHeaders();
    if (headers.Authorization){
      var res = await fetch('/api/me', { headers:headers, cache:'no-store' });
      if (res.ok){
        var d = await res.json();
        if (d && (d.plan || (d.user && d.user.planTier))){
          state.plan = normalizePlanId(d.plan || d.user.planTier);
          paintPlan();
        }
      }
    }
  } catch (e){}

  renderHistory();
  renderNotes();
  renderReading();
  renderReviews();
  renderTeacherPrefs();

  var startTab = String(location.hash || '').replace(/^#/, '');
  selectTab(startTab || 'history');
}

/* ---------- Individual Teacher AI Preferences Tab ---------- */
async function renderTeacherPrefs(){
  var el = $('panel-teacher');
  if (!el) return;
  var cur = jget('gg.teacher.custom', {}) || {};
  try {
    var hdr = await getAuthHeaders();
    var r = await fetch('/api/prompts', { headers: hdr, cache:'no-store' });
    if (r.ok){
      var d = await r.json();
      if (d && d.teacherCustom && Object.keys(d.teacherCustom).some(function(k){ return !!d.teacherCustom[k]; })){
        cur = d.teacherCustom;
        try { localStorage.setItem('gg.teacher.custom', JSON.stringify(cur)); } catch(e){}
      }
    }
  } catch(e){}

  el.innerHTML =
    '<div class="pf-card">' +
      '<h3 style="margin:0 0 6px">Teacher AI Customization</h3>' +
      '<p class="pf-mut" style="margin:0 0 14px;font-size:13px;line-height:1.5">' +
        'Add your own classroom preferences layered on top of the central Teacher base prompt. ' +
        'Hierarchy: <b>System Instructions &rarr; Admin Role Base Prompt &rarr; Your Customization &rarr; Conversation Context &rarr; Your Query</b>.' +
      '</p>' +
      '<div style="display:grid;gap:12px">' +
        '<label style="font-size:12.5px;font-weight:600">Preferred teaching methodology' +
          '<input id="tcMeth" class="pf-search" style="width:100%;margin-top:4px" placeholder="e.g. Socratic questioning, storytelling, comparative debate" value="' + esc(cur.methodology || '') + '"></label>' +
        '<label style="font-size:12.5px;font-weight:600">Preferred explanation style' +
          '<input id="tcStyle" class="pf-search" style="width:100%;margin-top:4px" placeholder="e.g. Simple everyday analogies before Sanskrit/Prakrit terms" value="' + esc(cur.explanationStyle || '') + '"></label>' +
        '<label style="font-size:12.5px;font-weight:600">Student proficiency level' +
          '<input id="tcLevel" class="pf-search" style="width:100%;margin-top:4px" placeholder="e.g. Ages 14-16 beginners, or BA Philosophy Year 2" value="' + esc(cur.proficiencyLevel || '') + '"></label>' +
        '<label style="font-size:12.5px;font-weight:600">Subject-specific requirements' +
          '<input id="tcSubj" class="pf-search" style="width:100%;margin-top:4px" placeholder="e.g. Focus on Jain ethics, ahimsa in daily life, primary sutras" value="' + esc(cur.subjectFocus || '') + '"></label>' +
        '<label style="font-size:12.5px;font-weight:600">Preferred formats / teaching materials' +
          '<input id="tcFmt" class="pf-search" style="width:100%;margin-top:4px" placeholder="e.g. 45-min lesson plan, 5 discussion questions, quiz with answers" value="' + esc(cur.materialFormats || '') + '"></label>' +
        '<label style="font-size:12.5px;font-weight:600">Additional instructions for assignments, notes &amp; assessments' +
          '<textarea id="tcExtra" class="pf-search" rows="4" style="width:100%;margin-top:4px;resize:vertical" placeholder="Any extra guidance for your classroom...">' + esc(cur.extraInstructions || '') + '</textarea></label>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:14px">' +
        '<button type="button" class="pf-btn pf-btn-primary" id="tcSaveBtn">Save AI Preferences</button>' +
        '<span id="tcSaveMsg" class="pf-mut" style="font-size:12px"></span>' +
      '</div>' +
    '</div>';

  /* Also let users change their default answering mode (Student / Teacher / Researcher) right here */
  var curRole = jget('gg.role', '') || (jget('gg.session', {}) || {}).user && jget('gg.session', {}).user.role || 'student';
  var modeCard = D.createElement('div');
  modeCard.className = 'pf-card';
  modeCard.style.marginBottom = '14px';
  modeCard.innerHTML =
    '<h3 style="margin:0 0 6px">Default Answering Mode</h3>' +
    '<p class="pf-mut" style="margin:0 0 10px;font-size:12.5px">Used across Q&amp;A, Ask, Article Mode, and follow-up counter-questions.</p>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px" id="pfRoleBtns">' +
      ['student', 'teacher', 'researcher'].map(function(rk){
        var lbl = rk.charAt(0).toUpperCase() + rk.slice(1);
        return '<button type="button" class="pf-btn ' + (curRole === rk ? 'pf-btn-primary' : '') + '" data-pf-role="' + rk + '">' + lbl + '</button>';
      }).join('') +
    '</div>';
  el.insertBefore(modeCard, el.firstChild);
  modeCard.querySelectorAll('[data-pf-role]').forEach(function(btn){
    btn.onclick = function(){
      var next = btn.getAttribute('data-pf-role');
      try { localStorage.setItem('gg.role', next); } catch(e){}
      var ses = jget('gg.session', { user:{}, ai:true }) || { user:{}, ai:true };
      ses.user = ses.user || {};
      ses.user.role = next;
      try { localStorage.setItem('gg.session', JSON.stringify(ses)); } catch(e){}
      if (W.ggTools && typeof W.ggTools.roleSet === 'function'){ try { W.ggTools.roleSet(next); } catch(e){} }
      try { W.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:ses } })); } catch(e){}
      modeCard.querySelectorAll('[data-pf-role]').forEach(function(b){ b.classList.toggle('pf-btn-primary', b === btn); });
      toast('Default answering mode set to ' + next.charAt(0).toUpperCase() + next.slice(1));
    };
  });

  $('tcSaveBtn').onclick = async function(){
    var tc = {
      methodology: ($('tcMeth') || {}).value || '',
      explanationStyle: ($('tcStyle') || {}).value || '',
      proficiencyLevel: ($('tcLevel') || {}).value || '',
      subjectFocus: ($('tcSubj') || {}).value || '',
      materialFormats: ($('tcFmt') || {}).value || '',
      extraInstructions: ($('tcExtra') || {}).value || ''
    };
    try { localStorage.setItem('gg.teacher.custom', JSON.stringify(tc)); } catch(e){}
    if (W.ggContext && typeof W.ggContext.setTeacherCustom === 'function') W.ggContext.setTeacherCustom(tc);
    var msg = $('tcSaveMsg');
    msg.textContent = 'Saving…';
    try {
      var headers = await getAuthHeaders();
      if (headers.Authorization){
        headers['Content-Type'] = 'application/json';
        var res = await fetch('/api/prompts', { method:'PATCH', headers:headers, body:JSON.stringify({ teacherCustom: tc }) });
        if (res.ok){ msg.textContent = 'Saved to your account & this device.'; toast('Teacher AI preferences saved.'); return; }
      }
      msg.textContent = 'Saved on this device (sign in to sync across devices).';
      toast('Saved on this device.');
    } catch(e){
      msg.textContent = 'Saved on this device.';
    }
  };
}

init();
})();
