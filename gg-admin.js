/* ===========================================================
   GITARTH GANGA — ADMIN PANEL  (gg-admin.js)
   Standalone admin console for admin.html.
   Enforces authRole check client-side for UX ONLY; all real
   authorization and tenant isolation are enforced server-side
   by /api/admin/* + Supabase Row-Level Security (RLS).
   Note: uses `accessRole` (super_admin | client_admin | member),
   never `user.role` (scholarly reading persona).
   =========================================================== */
(function(){
'use strict';

var W = window, D = document;
var CONSOLE = (D.body && D.body.getAttribute('data-console')) || 'admin';
var IS_SUPER_CONSOLE = CONSOLE === 'super_admin';
var TABS = IS_SUPER_CONSOLE ? {
  overview: { title:'Overview',        sub:'Platform KPIs and tenant summary', superOnly:true },
  clients:  { title:'Clients',         sub:'Tenant organizations and static plan tiers', superOnly:true },
  users:    { title:'Users & Roles',   sub:'Manage roles, tenant assignment, and status', superOnly:true },
  reviews:  { title:'Reviews & Inbox', sub:'Unified feedback, answer reports, ratings, and contributions', superOnly:true },
  plans:    { title:'Plans (Preview)', sub:'Static non-billing tier definitions and feature toggles', superOnly:true },
  prompts:  { title:'AI Role Prompts', sub:'Central Student, Teacher & Researcher base prompts (cannot override system rules)', superOnly:true },
  health:   { title:'System Health',   sub:'Live server diagnostics and retrieval tests', superOnly:true },
  audit:    { title:'Audit Log',       sub:'Read-only timeline of administrative changes', superOnly:true }
} : {
  overview: { title:'Overview',        sub:'Workspace KPIs and recent activity', superOnly:false },
  users:    { title:'Users',           sub:'Manage workspace members and status', superOnly:false },
  reviews:  { title:'Reviews & Inbox', sub:'Feedback, answer reports, and ratings', superOnly:false },
  audit:    { title:'Audit Log',       sub:'Read-only timeline of changes', superOnly:false }
};

function roleLabel(r){
  if (r === 'super_admin') return 'Super Admin';
  if (r === 'client_admin' || r === 'admin') return 'Admin';
  return 'Member';
}

var REVIEW_TYPES = ['answer_report', 'rating', 'feedback', 'contribution', 'plan_event'];
var REVIEW_STATUSES = ['new', 'reviewed', 'resolved', 'archived'];
var PLAN_TIERS = ['free', 'basic', 'unlimited'];
var PLAN_LABELS = { free:'Free ($0 · 3/day)', basic:'Basic ($1 · 10/day)', unlimited:'Unlimited ($8 · unlimited)' };

var state = {
  ses: null,
  demoMode: false,
  accessRole: '',
  clientId: 'public',
  tab: 'overview',
  dbConfigured: true,
  clients: [],
  users: [],
  reviews: [],
  logs: [],
  activity: [],
  activitySummary: null,
  overview: null,
  usage: null,
  health: null,
  plansConfig: null,
  selectedReviews: {},
  reviewFilters: { type:'', status:'', rating:'', clientId:'', q:'' },
  auditFilters: { action:'', q:'', subtab:'activity', eventType:'' }
};

/* ---------- Safe DOM & formatting helpers ---------- */
function $(id){ return D.getElementById(id); }
function esc(v){
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function isSuper(){ return IS_SUPER_CONSOLE && state.accessRole === 'super_admin'; }
function isAdmin(){ return IS_SUPER_CONSOLE ? (state.accessRole === 'super_admin') : (state.accessRole === 'client_admin' || state.accessRole === 'admin' || state.accessRole === 'super_admin'); }
function fmtDate(v){
  if (!v) return '—';
  var d = (typeof v === 'object' && v.seconds) ? new Date(v.seconds * 1000) : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString(undefined, { year:'numeric', month:'short', day:'2-digit', hour:'2-digit', minute:'2-digit' });
}
function fmtShort(v){
  if (!v) return '—';
  var d = (typeof v === 'object' && v.seconds) ? new Date(v.seconds * 1000) : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toISOString().slice(0, 10);
}
/* v44.75: a cell that begins with = + - @ would run as a formula when the file is opened in a spreadsheet, and a reader can type such a name or note. An apostrophe makes it text. */
function csvCell(v){ var s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
function downloadFile(name, content, mime){
  var blob = new Blob([content], { type:mime });
  var a = D.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  D.body.appendChild(a);
  a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 3000);
}
function exportCSV(name, headers, rows){
  var lines = [headers.map(csvCell).join(',')];
  rows.forEach(function(r){ lines.push(r.map(csvCell).join(',')); });
  downloadFile(name, '\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}
var toastTimer = null;
function toast(msg){
  var el = $('admToast');
  el.textContent = String(msg || '');
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.hidden = true; }, 3800);
}

/* ---------- Theme (matches gg.dark / prefers-color-scheme) ---------- */
function applyTheme(dark){
  D.documentElement.classList.toggle('adm-dark', !!dark);
  var b1 = $('admThemeBtn'), b2 = $('admThemeBtnGate');
  if (b1) b1.textContent = dark ? 'Light' : 'Dark';
  if (b2) b2.textContent = dark ? 'Light mode' : 'Dark mode';
}
function initTheme(){
  var dark = false;
  try {
    var saved = localStorage.getItem('gg.admin.dark') || localStorage.getItem('gg.dark');
    if (saved === '1' || saved === 'true') dark = true;
    else if (saved === '0' || saved === 'false') dark = false;
    else dark = !!(W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e){}
  applyTheme(dark);
}
function toggleTheme(){
  var next = !D.documentElement.classList.contains('adm-dark');
  try { localStorage.setItem('gg.admin.dark', next ? '1' : '0'); } catch (e){}
  applyTheme(next);
}

/* ---------- Modal & Drawer ---------- */
function openModal(title, html, bind){
  $('admModalTitle').textContent = title;
  $('admModalBody').innerHTML = html;
  $('admModalBack').hidden = false;
  if (typeof bind === 'function') bind($('admModalBody'));
}
function closeModal(){ $('admModalBack').hidden = true; $('admModalBody').innerHTML = ''; }
function openDrawer(title, html, bind){
  $('admDrawerTitle').textContent = title;
  $('admDrawerBody').innerHTML = html;
  $('admDrawerBack').hidden = false;
  if (typeof bind === 'function') bind($('admDrawerBody'));
}
function closeDrawer(){ $('admDrawerBack').hidden = true; $('admDrawerBody').innerHTML = ''; }

/* ---------- API Helper (uses ggAuth.authHeaders()) ---------- */
async function authHeaders(){
  try {
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var h = await W.ggAuth.authHeaders();
      return (h && typeof h === 'object') ? Object.assign({}, h) : {};
    }
  } catch (e){}
  return {};
}
/* ---------- Localhost-only Demo Mode ---------- */
function isLocalHost(){
  var h = location.hostname || '';
  return h === 'localhost' || h === '127.0.0.1';
}
var demoStore = null;
function initDemoStore(){
  var now = Date.now(), hr = 3600 * 1000, day = 24 * hr;
  demoStore = {
    clients: [
      { id:'public', name:'Public', slug:'public', status:'active', planId:'free', planTier:'free', domain:'', domains:[], maxUsers:0, seatLimit:0, userCount:18, createdAt:new Date(now - 30*day).toISOString() },
      { id:'gandhi-univ', name:'Ahmedabad Jain Studies Dept', slug:'gandhi-univ', status:'active', planId:'unlimited', planTier:'unlimited', domain:'jainstudies.edu', domains:['jainstudies.edu'], maxUsers:25, seatLimit:25, userCount:12, createdAt:new Date(now - 14*day).toISOString() },
      { id:'sangh-mumbai', name:'Mumbai Swadhyay Sangh', slug:'sangh-mumbai', status:'active', planId:'basic', planTier:'basic', domain:'swadhyay.org', domains:['swadhyay.org'], maxUsers:10, seatLimit:10, userCount:6, createdAt:new Date(now - 7*day).toISOString() }
    ],
    users: [
      { id:'u-1', uid:'u-1', email:'admin@gitarthganga.org', displayName:'Demo Admin', name:'Demo Admin', accessRole:'super_admin', clientId:'public', planTier:'unlimited', status:'active', lastSeenAt:new Date(now - 10*60*1000).toISOString(), createdAt:new Date(now - 30*day).toISOString() },
      { id:'u-2', uid:'u-2', email:'prof.mehta@jainstudies.edu', displayName:'Dr. Mehta', name:'Dr. Mehta', accessRole:'client_admin', clientId:'gandhi-univ', planTier:'unlimited', status:'active', lastSeenAt:new Date(now - 2*hr).toISOString(), createdAt:new Date(now - 12*day).toISOString() },
      { id:'u-3', uid:'u-3', email:'ananya.shah@example.com', displayName:'Ananya Shah', name:'Ananya Shah', accessRole:'member', clientId:'public', planTier:'basic', status:'active', lastSeenAt:new Date(now - 4*hr).toISOString(), createdAt:new Date(now - 9*day).toISOString() },
      { id:'u-4', uid:'u-4', email:'rohit.jain@swadhyay.org', displayName:'Rohit Jain', name:'Rohit Jain', accessRole:'member', clientId:'sangh-mumbai', planTier:'free', status:'active', lastSeenAt:new Date(now - day).toISOString(), createdAt:new Date(now - 5*day).toISOString() }
    ],
    reviews: [
      { id:'rev-1', type:'answer_report', status:'new', verdict:'down', rating:2, clientId:'gandhi-univ', userEmail:'prof.mehta@jainstudies.edu', product:'achaurya', page:'/achaurya.html', question:'What are the 5 types of Achaurya?', answerSnippet:'The answer listed 4 categories and skipped one sub-point.', citedSources:[{ title:'Arya Yug Vishay Kosh · 1.4', href:'/browse/1/1.4' }], why:['incomplete'], wrongRefs:['1.4'], suggestedRef:'1.4.3', note:'Please include the fifth sub-point from the commentary.', adminNotes:[], createdAt:new Date(now - 3*hr).toISOString() },
      { id:'rev-2', type:'rating', status:'reviewed', verdict:'up', rating:5, clientId:'public', userEmail:'ananya.shah@example.com', product:'ask', page:'/ask.html', question:'Explain syadvada simply for students', answerSnippet:'Clear verbatim quotations with plain summary.', citedSources:[], why:[], wrongRefs:[], note:'Very clear explanation and fast response!', adminNotes:[{ by:'admin@gitarthganga.org', text:'Great positive feedback.', at:new Date(now - 2*hr).toISOString() }], createdAt:new Date(now - day).toISOString() },
      { id:'rev-3', type:'plan_event', status:'new', verdict:null, rating:null, clientId:'sangh-mumbai', userEmail:'rohit.jain@swadhyay.org', product:'plans', page:'/profile.html', question:'', answerSnippet:'Activated plan: basic ($1 · 10/day)', citedSources:[], why:[], wrongRefs:[], note:'Mock instant activation to basic', adminNotes:[], createdAt:new Date(now - 5*hr).toISOString() },
      { id:'rev-4', type:'feedback', status:'resolved', verdict:'up', rating:4, clientId:'public', userEmail:null, product:'kosh', page:'/kosh.html', question:'', answerSnippet:'', citedSources:[], why:[], wrongRefs:[], note:'Love the dark mode and Hindi interface.', adminNotes:[], createdAt:new Date(now - 2*day).toISOString() }
    ],
    settings: {
      paywallMode: 'preview',
      billingEnabled: false,
      plans: {
        free: { label:'Free', displayName:'Free', priceLabel:'$0', dailyQuestions:3 },
        basic: { label:'Basic', displayName:'Basic', priceLabel:'$1', dailyQuestions:10 },
        unlimited: { label:'Unlimited', displayName:'Unlimited', priceLabel:'$8', dailyQuestions:null }
      }
    },
    logs: [
      { id:'log-1', actorEmail:'admin@gitarthganga.org', actorRole:'super_admin', actorClientId:'public', action:'client.create', targetType:'client', targetId:'gandhi-univ', createdAt:new Date(now - 14*day).toISOString() },
      { id:'log-2', actorEmail:'admin@gitarthganga.org', actorRole:'super_admin', actorClientId:'public', action:'review.status_change', targetType:'review', targetId:'rev-2', createdAt:new Date(now - 2*hr).toISOString() },
      { id:'log-3', actorEmail:'rohit.jain@swadhyay.org', actorRole:'member', actorClientId:'sangh-mumbai', action:'plan.activate', targetType:'subscription', targetId:'u-4', createdAt:new Date(now - 5*hr).toISOString() }
    ],
    activity: [
      { id:'chat-demo-1', parent_id:null, kind:'chat', event_type:null, uid:'u-2', user_email:'prof.mehta@jainstudies.edu', client_id:'gandhi-univ', product:'achaurya', page:'/achaurya.html', title:'What is the definition of adattadana in the Kosh?', turn_count:2, event_count:2, created_at:new Date(now - 5*hr).toISOString(), updated_at:new Date(now - 3*hr).toISOString() },
      { id:'act-d1', parent_id:'chat-demo-1', kind:'qa', event_type:null, uid:'u-2', user_email:'prof.mehta@jainstudies.edu', client_id:'gandhi-univ', product:'achaurya', page:'/achaurya.html', question:'What is the definition of adattadana in the Kosh?', answer_text:'In the Arya Yug Vishay Kosh, adattadana (अदत्तादान) refers to taking what is not given. Quoted from Tattvartha Sutra 7.10: “अदत्तादानं स्तेयम्” (taking that which has not been given is stealing).', model:'anthropic/claude-sonnet-5.6', level:'moderate', created_at:new Date(now - 5*hr).toISOString() },
      { id:'act-d2', parent_id:'chat-demo-1', kind:'event', event_type:'cite', uid:'u-2', user_email:'prof.mehta@jainstudies.edu', client_id:'gandhi-univ', product:'achaurya', page:'/achaurya.html', question:'What is the definition of adattadana in the Kosh?', created_at:new Date(now - 4.5*hr).toISOString() },
      { id:'act-d3', parent_id:'chat-demo-1', kind:'qa', event_type:null, uid:'u-2', user_email:'prof.mehta@jainstudies.edu', client_id:'gandhi-univ', product:'achaurya', page:'/achaurya.html', question:'Are there subcategories of adattadana mentioned?', answer_text:'Yes, the Kosh records classical divisions including taking by force, stealth, and deceitful weight/measure, as detailed under sub-subject 2.3.', model:'anthropic/claude-sonnet-5.6', level:'moderate', created_at:new Date(now - 4*hr).toISOString() },
      { id:'act-d4', parent_id:'chat-demo-1', kind:'event', event_type:'whatsapp', uid:'u-2', user_email:'prof.mehta@jainstudies.edu', client_id:'gandhi-univ', product:'achaurya', page:'/achaurya.html', question:'Are there subcategories of adattadana mentioned?', created_at:new Date(now - 3*hr).toISOString() },
      { id:'chat-demo-2', parent_id:null, kind:'chat', event_type:null, uid:'u-3', user_email:'ananya.shah@jainstudies.edu', client_id:'gandhi-univ', product:'aagam-kalanidhan', page:'/ask.html?in=aagam-kalanidhan', title:'How does Uttaradhyayana discuss forgiveness (kshama)?', turn_count:1, event_count:1, created_at:new Date(now - 2*day).toISOString(), updated_at:new Date(now - 1.5*day).toISOString() },
      { id:'act-d5', parent_id:'chat-demo-2', kind:'qa', event_type:null, uid:'u-3', user_email:'ananya.shah@jainstudies.edu', client_id:'gandhi-univ', product:'aagam-kalanidhan', page:'/ask.html?in=aagam-kalanidhan', question:'How does Uttaradhyayana discuss forgiveness (kshama)?', answer_text:'Uttaradhyayana Sutra treats kshama (क्षमा) as the foremost restraint against anger, advising equanimity toward all beings.', model:'anthropic/claude-haiku-5.5', level:'min', created_at:new Date(now - 2*day).toISOString() },
      { id:'act-d6', parent_id:'chat-demo-2', kind:'event', event_type:'share', uid:'u-3', user_email:'ananya.shah@jainstudies.edu', client_id:'gandhi-univ', product:'aagam-kalanidhan', page:'/ask.html?in=aagam-kalanidhan', question:'How does Uttaradhyayana discuss forgiveness (kshama)?', created_at:new Date(now - 1.5*day).toISOString() },
      { id:'chat-demo-3', parent_id:null, kind:'chat', event_type:null, uid:'u-4', user_email:'rohit.jain@swadhyay.org', client_id:'sangh-mumbai', product:'all', page:'/ask.html', title:'Compare samayika and pratikramana', turn_count:1, event_count:0, created_at:new Date(now - 1*day).toISOString(), updated_at:new Date(now - 1*day).toISOString() },
      { id:'act-d7', parent_id:'chat-demo-3', kind:'qa', event_type:null, uid:'u-4', user_email:'rohit.jain@swadhyay.org', client_id:'sangh-mumbai', product:'all', page:'/ask.html', question:'Compare samayika and pratikramana', answer_text:'Samayika establishes equanimity for a fixed period, whereas pratikramana is reflective review and repentance of transgressions.', model:'anthropic/claude-haiku-5.5', level:'min', created_at:new Date(now - 1*day).toISOString() }
    ]
  };
}
function demoApi(path, opts){
  opts = opts || {};
  var method = (opts.method || 'GET').toUpperCase();
  var body = opts.body ? (typeof opts.body === 'string' ? JSON.parse(opts.body) : opts.body) : null;
  var p = path.split('?')[0];
  var scopedClient = IS_SUPER_CONSOLE ? null : 'gandhi-univ';
  var visibleUsers = scopedClient ? demoStore.users.filter(function(u){ return u.clientId === scopedClient; }) : demoStore.users;
  var visibleReviews = scopedClient ? demoStore.reviews.filter(function(r){ return r.clientId === scopedClient; }) : demoStore.reviews;
  var visibleLogs = scopedClient ? demoStore.logs.filter(function(l){ return l.actorClientId === scopedClient || l.targetId === scopedClient; }) : demoStore.logs;
  if (p === '/api/me'){
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, user: IS_SUPER_CONSOLE
      ? { uid:'u-1', email:'super@gitarthganga.org', displayName:'Super Admin', accessRole:'super_admin', clientId:'public', plan:'unlimited' }
      : { uid:'u-2', email:'prof.mehta@jainstudies.edu', displayName:'Dr. Mehta', accessRole:'client_admin', clientId:'gandhi-univ', plan:'unlimited' } } };
  }
  if (p === '/api/admin/overview'){
    var revCounts = { new:0, reviewed:0, resolved:0, archived:0 };
    var rated = [], upCount = 0;
    visibleReviews.forEach(function(r){
      revCounts[r.status] = (revCounts[r.status] || 0) + 1;
      if (typeof r.rating === 'number') rated.push(r.rating);
      if (r.verdict === 'up') upCount++;
    });
    var avgRating = rated.length ? (rated.reduce(function(a,b){return a+b;},0)/rated.length).toFixed(1) : '—';
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, kpis:{
      users:visibleUsers.length,
      clients:IS_SUPER_CONSOLE ? demoStore.clients.length : 1,
      activeClients:IS_SUPER_CONSOLE ? demoStore.clients.filter(function(c){return c.status==='active';}).length : 1,
      activePlans:visibleUsers.length,
      reviewsTotal:visibleReviews.length,
      reviewsNew:revCounts.new,
      reviewsOpen:revCounts.new,
      avgRating:avgRating,
      upCount:upCount,
      reviewsByStatus:revCounts,
      questionsToday:IS_SUPER_CONSOLE ? 27 : 16,
      questionsMonth:IS_SUPER_CONSOLE ? 418 : 240
    } } };
  }
  if (p === '/api/admin/clients'){
    if (!IS_SUPER_CONSOLE) return { status:403, ok:false, data:{ ok:false, code:'forbidden' } };
    if (method === 'POST' && body){
      var nc = Object.assign({ id:body.slug || ('c-'+Date.now()), slug:body.slug || ('c-'+Date.now()), status:'active', planId:body.planTier||'free', planTier:body.planTier||'free', userCount:0, createdAt:new Date().toISOString() }, body);
      demoStore.clients.unshift(nc);
      demoStore.logs.unshift({ id:'log-'+Date.now(), actorEmail:'super@gitarthganga.org', actorRole:'super_admin', actorClientId:'public', action:'client.create', targetType:'client', targetId:nc.id, createdAt:new Date().toISOString() });
      return { status:200, ok:true, data:{ ok:true, client:nc } };
    }
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, clients:demoStore.clients } };
  }
  if (p === '/api/admin/users'){
    if (method === 'PATCH' && body && body.uid){
      var u = visibleUsers.find(function(x){ return x.uid === body.uid; });
      if (u) Object.assign(u, body);
      return { status:200, ok:true, data:{ ok:true, user:u } };
    }
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, users:visibleUsers } };
  }
  if (p === '/api/admin/reviews'){
    if (method === 'PATCH' && body){
      var ids = Array.isArray(body.ids) ? body.ids : (body.id ? [body.id] : []);
      ids.forEach(function(id){
        var r = visibleReviews.find(function(x){ return x.id === id; });
        if (r){
          if (body.status) r.status = body.status;
          if (body.note) r.adminNotes.push({ by:IS_SUPER_CONSOLE?'super@gitarthganga.org':'prof.mehta@jainstudies.edu', text:body.note, at:new Date().toISOString() });
        }
      });
      return { status:200, ok:true, data:{ ok:true } };
    }
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, reviews:visibleReviews } };
  }
  if (p === '/api/admin/settings'){
    if (!IS_SUPER_CONSOLE) return { status:403, ok:false, data:{ ok:false, code:'forbidden' } };
    if (method === 'PATCH' && body){ Object.assign(demoStore.settings, body); }
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, settings:demoStore.settings } };
  }
  if (p === '/api/admin/usage'){
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, totalToday:IS_SUPER_CONSOLE?27:16, totalMonth:IS_SUPER_CONSOLE?418:240, byClient:IS_SUPER_CONSOLE?[{ clientId:'gandhi-univ', count:16 }, { clientId:'public', count:7 }, { clientId:'sangh-mumbai', count:4 }]:[{ clientId:'gandhi-univ', count:16 }] } };
  }
  if (p === '/api/admin/logs'){
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, items:visibleLogs, logs:visibleLogs } };
  }
  if (p === '/api/admin/activity'){
    var params = {};
    try { new URLSearchParams(path.split('?')[1] || '').forEach(function(v, k){ params[k] = v; }); } catch (e){}
    var allAct = (demoStore.activity || []).filter(function(a){ return !scopedClient || a.client_id === scopedClient; });
    if (params.parentId){
      var parent = allAct.find(function(a){ return a.id === params.parentId; }) || null;
      var children = allAct.filter(function(a){ return a.parent_id === params.parentId; }).sort(function(a, b){ return Date.parse(a.created_at) - Date.parse(b.created_at); });
      return { status:200, ok:true, data:{ ok:true, dbConfigured:true, parent:parent, children:children, items:children } };
    }
    var filtered = allAct;
    if (params.uid) filtered = filtered.filter(function(a){ return a.uid === params.uid; });
    if (params.eventType){
      filtered = filtered.filter(function(a){ return a.event_type === params.eventType; });
    } else if (params.kind === 'chat'){
      filtered = filtered.filter(function(a){ return a.kind === 'chat'; });
    } else if (params.kind === 'event'){
      filtered = filtered.filter(function(a){ return a.kind === 'event'; });
    } else {
      filtered = filtered.filter(function(a){ return !a.parent_id; });
    }
    if (params.q){
      var ql = params.q.toLowerCase();
      filtered = filtered.filter(function(a){ return JSON.stringify([a.title, a.question, a.user_email, a.product, a.event_type]).toLowerCase().indexOf(ql) >= 0; });
    }
    var sum = {
      totalChats: allAct.filter(function(a){ return a.kind === 'chat'; }).length,
      totalTurns: allAct.filter(function(a){ return a.kind === 'qa'; }).length,
      shareCount: allAct.filter(function(a){ return a.event_type === 'share'; }).length,
      citeCount: allAct.filter(function(a){ return a.event_type === 'cite'; }).length,
      whatsappCount: allAct.filter(function(a){ return a.event_type === 'whatsapp'; }).length
    };
    return { status:200, ok:true, data:{ ok:true, dbConfigured:true, items:filtered, summary:sum } };
  }
  if (p === '/api/health'){
    if (!IS_SUPER_CONSOLE) return { status:403, ok:false, data:{ ok:false, code:'forbidden' } };
    return { status:200, ok:true, data:{ ok:true, v:'demo-local', key:true, cache:'memory', testing:true, sources:{ only:false, n:12 }, limits:{ RATE_LIMIT_PER_HOUR:120, MAX_TOKENS:9000 } } };
  }
  return { status:200, ok:true, data:{ ok:true, dbConfigured:true } };
}
function enterDemoMode(){
  if (!isLocalHost()) return;
  initDemoStore();
  state.demoMode = true;
  if (IS_SUPER_CONSOLE){
    state.ses = { user:{ name:'Super Admin', email:'super@gitarthganga.org', accessRole:'super_admin', clientId:'public' }, plan:'unlimited' };
    state.accessRole = 'super_admin';
    state.clientId = 'public';
    $('admMe').innerHTML = '<strong>Super Admin</strong><span>super@gitarthganga.org</span>';
    $('admRoleBadge').textContent = 'Super Admin';
    $('admRoleBadge').className = 'adm-badge adm-badge-ok';
    $('admClientBadge').textContent = 'all';
  } else {
    state.ses = { user:{ name:'Dr. Mehta', email:'prof.mehta@jainstudies.edu', accessRole:'client_admin', clientId:'gandhi-univ' }, plan:'unlimited' };
    state.accessRole = 'client_admin';
    state.clientId = 'gandhi-univ';
    $('admMe').innerHTML = '<strong>Dr. Mehta</strong><span>prof.mehta@jainstudies.edu</span>';
    $('admRoleBadge').textContent = 'Admin';
    $('admRoleBadge').className = 'adm-badge';
    $('admClientBadge').textContent = 'gandhi-univ';
  }
  state.dbConfigured = true;
  $('admDbBanner').innerHTML = '<b>DEMO PREVIEW MODE (localhost only)</b> &mdash; Showing interactive sample data. No Supabase connection or changes are saved to a real database.';
  $('admDbBanner').hidden = false;
  showGate('shell');
  routeFromHash();
}

async function api(path, opts){
  if (state.demoMode && isLocalHost()){
    return demoApi(path, opts);
  }
  opts = opts || {};
  var headers = await authHeaders();
  if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  var res = await fetch(path, {
    method: opts.method || 'GET',
    headers: Object.assign(headers, opts.headers || {}),
    body: opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined,
    cache: 'no-store'
  });
  var text = await res.text(), data = null;
  try { data = JSON.parse(text); } catch (e){ data = { ok:false, message:text.slice(0, 200) }; }
  if (data && !data.message && data.error && data.error.message) data.message = data.error.message;   /* v44.75: the server's reason stands in error.message; the forms show data.message */
  if (data && data.code === 'db-not-configured'){
    state.dbConfigured = false;
    $('admDbBanner').hidden = false;
  } else if (res.ok && data && data.dbConfigured === true){
    state.dbConfigured = true;
    $('admDbBanner').hidden = true;
  }
  return { status: res.status, ok: res.ok && !(data && data.ok === false), data: data || {} };
}

/* ---------- Auth Gate ---------- */
function readRoleFromSession(ses){
  var u = (ses && ses.user) || {};
  var r = u.accessRole || (ses && ses.accessRole) || '';
  var cid = u.clientId || (ses && ses.clientId) || 'public';
  return { accessRole: String(r || ''), clientId: String(cid || 'public') };
}
function showGate(which){
  $('admLoading').hidden = which !== 'loading';
  $('admSignin').hidden = which !== 'signin';
  $('admForbidden').hidden = which !== 'forbidden';
  $('admShell').hidden = which !== 'shell';
}
async function bootstrapAuth(){
  showGate('loading');
  if (W.GG_OPEN){
    $('admOpenNotice').hidden = false;
  }
  if (W.ggAuth && W.ggAuth.ready){
    try { await W.ggAuth.ready; } catch (e){}
  }
  var ses = null;
  try {
    ses = (W.ggAuth && typeof W.ggAuth.session === 'function') ? W.ggAuth.session() : JSON.parse(localStorage.getItem('gg.session') || 'null');
  } catch (e){}
  if (!ses || !ses.user || !ses.user.email){
    state.ses = null;
    showGate('signin');
    return;
  }
  /* Refresh authoritative accessRole/clientId from /api/me when available */
  var rc = readRoleFromSession(ses);
  try {
    var me = await api('/api/me');
    if (me.status === 401){
      showGate('signin');
      return;
    }
    if (me.ok && me.data && me.data.user){
      rc.accessRole = me.data.user.accessRole || rc.accessRole;
      rc.clientId = me.data.user.clientId || rc.clientId;
      if (me.data.dbConfigured === false){
        state.dbConfigured = false;
        $('admDbBanner').hidden = false;
      }
    }
  } catch (e){}

  state.ses = ses;
  state.accessRole = rc.accessRole;
  state.clientId = rc.clientId || 'public';

  if (!isAdmin()){
    $('admForbiddenInfo').innerHTML =
      '<div><span>Email</span><b>' + esc(ses.user.email) + '</b></div>' +
      '<div><span>Role</span><b>' + esc(roleLabel(state.accessRole || 'member')) + '</b></div>' +
      '<div><span>Workspace</span><b>' + esc(state.clientId) + '</b></div>';
    showGate('forbidden');
    return;
  }

  /* Show admin shell */
  $('admMe').innerHTML = '<strong>' + esc(ses.user.name || ses.user.email) + '</strong><span>' + esc(ses.user.email) + '</span>';
  $('admRoleBadge').textContent = IS_SUPER_CONSOLE ? 'Super Admin' : 'Admin';
  $('admRoleBadge').className = 'adm-badge ' + (IS_SUPER_CONSOLE ? 'adm-badge-ok' : '');
  $('admClientBadge').textContent = IS_SUPER_CONSOLE ? 'all' : state.clientId;
  D.querySelectorAll('.adm-nav a[data-super="1"]').forEach(function(a){ a.hidden = !IS_SUPER_CONSOLE; });

  showGate('shell');
  routeFromHash();
}

/* ---------- Routing ---------- */
function currentHashTab(){
  var h = String(location.hash || '').replace(/^#/, '').split('?')[0];
  if (!TABS[h]) return 'overview';
  if (TABS[h].superOnly && !isSuper()) return 'overview';
  return h;
}
function routeFromHash(){
  var tab = currentHashTab();
  state.tab = tab;
  D.querySelectorAll('.adm-nav a').forEach(function(a){
    a.classList.toggle('active', a.getAttribute('data-tab') === tab);
  });
  D.querySelectorAll('.adm-panel').forEach(function(p){
    p.hidden = p.getAttribute('data-panel') !== tab;
  });
  $('admPageTitle').textContent = TABS[tab].title;
  $('admPageSub').textContent = TABS[tab].sub;
  $('admPreviewBanner').hidden = tab !== 'plans';
  closeSidebar();
  loadTab(tab);
}
function closeSidebar(){
  $('admSide').classList.remove('open');
  $('admBackdrop').hidden = true;
}

/* ---------- Data Loaders ---------- */
function listOf(d, keys){
  if (Array.isArray(d)) return d;
  for (var i = 0; i < keys.length; i++){
    if (d && Array.isArray(d[keys[i]])) return d[keys[i]];
  }
  return [];
}
async function loadTab(tab){
  var el = $('tab-' + tab);
  if (!el) return;
  el.innerHTML = '<div class="adm-card"><p class="adm-mut">Loading ' + esc(TABS[tab].title) + '…</p></div>';
  if (tab === 'overview') return renderOverview(el);
  if (tab === 'clients')  return renderClients(el);
  if (tab === 'users')    return renderUsers(el);
  if (tab === 'reviews')  return renderReviews(el);
  if (tab === 'plans')    return renderPlans(el);
  if (tab === 'prompts')  return renderPrompts(el);
  if (tab === 'health')   return renderHealth(el);
  if (tab === 'audit')    return renderAudit(el);
}

function statusBadge(s){
  s = String(s || '').toLowerCase();
  var cls = '';
  if (s === 'active' || s === 'resolved' || s === 'ok' || s === 'up') cls = 'adm-badge-ok';
  else if (s === 'new' || s === 'reviewed' || s === 'preview') cls = 'adm-badge-warn';
  else if (s === 'suspended' || s === 'disabled' || s === 'down' || s === 'error') cls = 'adm-badge-bad';
  else cls = 'adm-badge-outline';
  return '<span class="adm-badge ' + cls + '">' + esc(s || '—') + '</span>';
}

/* ============================================================
   TAB 1: OVERVIEW
   ============================================================ */
async function renderOverview(el){
  var r = await api('/api/admin/overview');
  if (!r.ok && r.data.code === 'db-not-configured'){
    el.innerHTML = '<div class="adm-card"><h3>Setup needed</h3><p class="adm-mut">Supabase admin storage is not connected yet. Once <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> are configured and <code>supabase/schema.sql</code> is applied, live KPIs for users, clients, active sessions, questions, and reviews appear here.</p>' +
      '<div class="adm-row" style="margin-top:12px">' +
      (isSuper() ? '<a class="adm-btn adm-btn-primary adm-btn-sm" href="#health">Open System Health</a><a class="adm-btn adm-btn-ghost adm-btn-sm" href="#plans">Preview Plans Config</a>' : '') +
      '</div></div>';
    return;
  }
  var d = r.data || {};
  var k = d.kpis || d;
  var usersN = k.usersTotal != null ? k.usersTotal : (k.users != null ? k.users : '—');
  var usersAct = k.usersActive != null ? k.usersActive : null;
  var clientsN = k.clientsTotal != null ? k.clientsTotal : (k.clients != null ? k.clients : '—');
  var activeN = usersAct != null ? usersAct : (k.activeSessions != null ? k.activeSessions : '—');
  var qToday = k.questionsToday != null ? k.questionsToday : (k.questions != null ? k.questions : '—');
  var revNew = k.reviewsNew != null ? k.reviewsNew : ((k.reviews && k.reviews.new != null) ? k.reviews.new : '—');
  var revTotal = k.reviewsTotal != null ? k.reviewsTotal : ((k.reviews && k.reviews.total != null) ? k.reviews.total : '—');
  var avgRating = k.avgRating != null ? Number(k.avgRating).toFixed(1) + ' ★' : ((k.reviews && k.reviews.avgRating != null) ? Number(k.reviews.avgRating).toFixed(1) + ' ★' : '—');
  var upPct = (k.reviews && k.reviews.thumbsUpPct != null) ? Math.round(k.reviews.thumbsUpPct) + '%' : '—';

  if (typeof revNew === 'number' && revNew > 0){
    $('admNavReviewCount').textContent = String(revNew);
    $('admNavReviewCount').hidden = false;
  } else {
    $('admNavReviewCount').hidden = true;
  }

  var h = '';
  if (!r.ok){
    h += '<div class="adm-banner adm-banner-warn">' + esc(r.data.message || 'Could not load overview metrics (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-kpis">' +
    kpiCard('Users', usersN, isSuper() ? 'Across all tenants' : 'In ' + state.clientId) +
    (isSuper() ? kpiCard('Client Accounts', clientsN, (k.activeClients != null ? k.activeClients + ' active' : 'Tenants')) : '') +
    kpiCard('Active Sessions / Plans', activeN, 'Last 7 days / active plans') +
    kpiCard('Questions', qToday, k.questions7d != null ? (k.questions7d + ' in last 7 days') : 'Recorded usage') +
    kpiCard('Reviews (New / Total)', revNew + ' / ' + revTotal, 'Avg rating: ' + avgRating + ' · Up: ' + upPct) +
  '</div>';

  h += '<div class="adm-grid-2">' +
    '<div class="adm-card"><div class="adm-card-head"><h3>Quick actions</h3></div><div class="adm-row">' +
      '<a class="adm-btn adm-btn-primary adm-btn-sm" href="#reviews">Triage new reviews</a>' +
      '<a class="adm-btn adm-btn-ghost adm-btn-sm" href="#users">Manage users</a>' +
      (isSuper() ? '<a class="adm-btn adm-btn-ghost adm-btn-sm" href="#clients">Manage clients</a><a class="adm-btn adm-btn-ghost adm-btn-sm" href="#health">System health</a>' : '') +
      '<a class="adm-btn adm-btn-ghost adm-btn-sm" href="#audit">View audit log</a>' +
    '</div></div>' +
    '<div class="adm-card"><div class="adm-card-head"><h3>Reviews by status</h3></div>' +
      renderStatusBreakdown(k.reviewsByStatus || k.reviews || {}) +
    '</div>' +
  '</div>';

  var byClient = listOf(d, ['byClient', 'clientBreakdown', 'tenants']);
  if (isSuper() && byClient.length){
    h += '<div class="adm-card"><div class="adm-card-head"><h3>Client breakdown</h3></div>' +
      '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Client</th><th>Plan</th><th>Status</th><th>Users</th><th>Questions</th><th>Reviews</th></tr></thead><tbody>' +
      byClient.map(function(c){
        return '<tr><td><div class="adm-cell-main">' + esc(c.name || c.id) + '</div><div class="adm-cell-sub"><code>' + esc(c.id || c.slug || '') + '</code></div></td>' +
          '<td>' + esc(c.planTier || c.plan || '—') + '</td>' +
          '<td>' + statusBadge(c.status || 'active') + '</td>' +
          '<td>' + esc(c.userCount != null ? c.userCount : '—') + '</td>' +
          '<td>' + esc(c.questionCount != null ? c.questionCount : '—') + '</td>' +
          '<td>' + esc(c.reviewCount != null ? c.reviewCount : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }
  el.innerHTML = h;
}
function kpiCard(lbl, val, sub){
  return '<div class="adm-kpi"><div class="adm-kpi-lbl">' + esc(lbl) + '</div><div class="adm-kpi-val">' + esc(val) + '</div><div class="adm-kpi-sub">' + esc(sub) + '</div></div>';
}
function renderStatusBreakdown(obj){
  var rows = REVIEW_STATUSES.map(function(st){
    var n = obj && obj[st] != null ? obj[st] : 0;
    return '<div>' + statusBadge(st) + ' <b>' + esc(n) + '</b></div>';
  });
  return '<div class="adm-row">' + rows.join('') + '</div>';
}

/* ============================================================
   TAB 2: CLIENTS (super_admin)
   ============================================================ */
async function renderClients(el){
  var r = await api('/api/admin/clients');
  state.clients = listOf(r.data, ['clients', 'items']);
  var h = '';
  if (!r.ok && r.data.code !== 'db-not-configured'){
    h += '<div class="adm-banner adm-banner-warn">' + esc(r.data.message || 'Could not load clients (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-toolbar">' +
    '<input type="search" id="cliSearch" placeholder="Search clients…">' +
    '<div class="adm-toolbar-spacer"></div>' +
    '<div class="adm-toolbar-spacer"></div>' +
    '<button type="button" class="adm-btn adm-btn-primary adm-btn-sm" id="cliNewBtn">+ Create client</button>' +
  '</div>';

  h += '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th>Organization</th><th>Status</th><th>Plan Tier (Preview)</th><th>Seats</th><th>Domains</th><th>Created</th><th>Actions</th>' +
  '</tr></thead><tbody id="cliTbody"></tbody></table></div>';
  el.innerHTML = h;

  function paint(q){
    q = String(q || '').toLowerCase();
    var list = state.clients.filter(function(c){
      return !q || JSON.stringify([c.name, c.slug, c.id, c.domains]).toLowerCase().indexOf(q) >= 0;
    });
    var tb = $('cliTbody');
    if (!list.length){
      tb.innerHTML = '<tr><td colspan="7" class="adm-empty">No client accounts found.</td></tr>';
      return;
    }
    tb.innerHTML = list.map(function(c){
      var id = c.id || c.slug;
      var doms = c.domain || (Array.isArray(c.domains) ? c.domains.join(', ') : (c.domains || '—'));
      var planId = c.planId || c.planTier || 'free';
      var maxU = c.maxUsers != null ? c.maxUsers : (c.seatLimit != null ? c.seatLimit : '∞');
      return '<tr>' +
        '<td><div class="adm-cell-main">' + esc(c.name || id) + '</div><div class="adm-cell-sub"><code>' + esc(id) + '</code></div></td>' +
        '<td>' + statusBadge(c.status || 'active') + '</td>' +
        '<td>' + esc(PLAN_LABELS[planId] || planId) + '</td>' +
        '<td>' + esc((c.seatCount != null ? c.seatCount + ' / ' : '') + maxU) + '</td>' +
        '<td class="adm-clip" title="' + esc(doms) + '">' + esc(doms) + '</td>' +
        '<td>' + esc(fmtShort(c.createdAt)) + '</td>' +
        '<td><div class="adm-row">' +
          '<button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" data-edit-cli="' + esc(id) + '">Edit</button>' +
          '<button type="button" class="adm-btn adm-btn-sm ' + (c.status === 'suspended' ? 'adm-btn-primary' : 'adm-btn-danger') + '" data-toggle-cli="' + esc(id) + '">' + (c.status === 'suspended' ? 'Activate' : 'Suspend') + '</button>' +
        '</div></td></tr>';
    }).join('');
    tb.querySelectorAll('[data-edit-cli]').forEach(function(b){
      b.onclick = function(){
        var c = state.clients.find(function(x){ return (x.id || x.slug) === b.getAttribute('data-edit-cli'); });
        if (c) openClientModal(c);
      };
    });
    tb.querySelectorAll('[data-toggle-cli]').forEach(function(b){
      b.onclick = async function(){
        var id = b.getAttribute('data-toggle-cli');
        var c = state.clients.find(function(x){ return (x.id || x.slug) === id; });
        if (!c) return;
        var nextStatus = c.status === 'suspended' ? 'active' : 'suspended';
        if (!confirm((nextStatus === 'suspended' ? 'Suspend' : 'Reactivate') + ' client "' + (c.name || id) + '"?')) return;
        var res = await api('/api/admin/clients', { method:'PATCH', body:{ id:id, status:nextStatus } });
        if (res.ok){ toast('Client updated'); renderClients(el); }
        else toast(res.data.message || 'Update failed');
      };
    });
  }
  paint('');
  $('cliSearch').oninput = function(){ paint(this.value); };
  $('cliNewBtn').onclick = function(){ openClientModal(null); };
  if ($('cliExportBtn')) $('cliExportBtn').onclick = function(){
    exportCSV('clients-' + fmtShort(Date.now()) + '.csv',
      ['id', 'name', 'status', 'planTier', 'seatLimit', 'domains', 'createdAt'],
      state.clients.map(function(c){
        return [c.id || c.slug, c.name, c.status, c.planTier, c.seatLimit, Array.isArray(c.domains) ? c.domains.join(';') : (c.domains || ''), fmtDate(c.createdAt)];
      }));
  };
}

function openClientModal(existing){
  var isNew = !existing;
  var c = existing || { id:'', name:'', slug:'', status:'active', planId:'basic', maxUsers:50, domain:'' };
  var curPlan = c.planId || c.planTier || 'free';
  var curMax = c.maxUsers != null ? c.maxUsers : (c.seatLimit != null ? c.seatLimit : 50);
  var domStr = c.domain || (Array.isArray(c.domains) ? c.domains.join(', ') : (c.domains || ''));
  openModal(isNew ? 'Create client organization' : 'Edit client: ' + (c.name || c.id),
    '<form id="cliForm" class="adm-form">' +
      '<div class="adm-form-grid">' +
        '<label>Organization name<input id="cfName" required value="' + esc(c.name) + '" placeholder="e.g. Jain Vidya Kendra"></label>' +
        '<label>Slug / ID<input id="cfSlug" required ' + (isNew ? '' : 'readonly') + ' value="' + esc(c.id || c.slug) + '" placeholder="e.g. jain-vidya"></label>' +
      '</div>' +
      '<div class="adm-form-grid">' +
        '<label>Status<select id="cfStatus">' +
          '<option value="active"' + (c.status === 'active' ? ' selected' : '') + '>active</option>' +
          '<option value="suspended"' + (c.status === 'suspended' ? ' selected' : '') + '>suspended</option>' +
        '</select></label>' +
        '<label>Static plan tier (preview)<select id="cfPlan">' +
          PLAN_TIERS.map(function(p){ return '<option value="' + esc(p) + '"' + (curPlan === p ? ' selected' : '') + '>' + esc(PLAN_LABELS[p] || p) + '</option>'; }).join('') +
        '</select></label>' +
      '</div>' +
      '<div class="adm-form-grid">' +
        '<label>Max users<input type="number" min="1" id="cfSeats" value="' + esc(curMax) + '"></label>' +
        '<label>Domain<input id="cfDomains" value="' + esc(domStr) + '" placeholder="example.edu"></label>' +
      '</div>' +
      '<div class="adm-err" id="cfErr"></div>' +
      '<div class="adm-row" style="justify-content:flex-end">' +
        '<button type="button" class="adm-btn adm-btn-ghost" id="cfCancel">Cancel</button>' +
        '<button type="submit" class="adm-btn adm-btn-primary">' + (isNew ? 'Create client' : 'Save changes') + '</button>' +
      '</div>' +
    '</form>',
    function(body){
      body.querySelector('#cfCancel').onclick = closeModal;
      body.querySelector('#cliForm').onsubmit = async function(e){
        e.preventDefault();
        var slug = body.querySelector('#cfSlug').value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        var name = body.querySelector('#cfName').value.trim();
        if (!slug || !name){ body.querySelector('#cfErr').textContent = 'Name and slug are required.'; return; }
        var domains = body.querySelector('#cfDomains').value.split(',').map(function(x){ return x.trim().toLowerCase(); }).filter(Boolean);
        var payload = {
          id: slug, name: name,
          status: body.querySelector('#cfStatus').value,
          planId: body.querySelector('#cfPlan').value,
          maxUsers: Math.max(1, parseInt(body.querySelector('#cfSeats').value || '50', 10) || 50),
          domain: body.querySelector('#cfDomains').value.trim().toLowerCase()
        };
        var res = await api('/api/admin/clients', { method: isNew ? 'POST' : 'PATCH', body: payload });
        if (!res.ok){ body.querySelector('#cfErr').textContent = res.data.message || 'Save failed (HTTP ' + res.status + ').'; return; }
        closeModal();
        toast(isNew ? 'Client created' : 'Client updated');
        renderClients($('tab-clients'));
      };
    });
}

/* ============================================================
   TAB 3: USERS & ROLES
   ============================================================ */
async function renderUsers(el){
  var qs = isSuper() ? '' : ('?clientId=' + encodeURIComponent(state.clientId));
  var r = await api('/api/admin/users' + qs);
  state.users = listOf(r.data, ['users', 'items']);
  if (isSuper() && !state.clients.length){
    var cr = await api('/api/admin/clients');
    if (cr.ok) state.clients = listOf(cr.data, ['clients', 'items']);
  }
  var h = '';
  if (!r.ok && r.data.code !== 'db-not-configured'){
    h += '<div class="adm-banner adm-banner-warn">' + esc(r.data.message || 'Could not load users (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-toolbar">' +
    '<input type="search" id="usrSearch" placeholder="Search name or email…">' +
    '<select id="usrRoleFilter"><option value="">All accessRoles</option><option value="super_admin">super_admin</option><option value="client_admin">client_admin</option><option value="member">member</option></select>' +
    '<div class="adm-toolbar-spacer"></div>' +
    '<div class="adm-toolbar-spacer"></div>' +
  '</div>' +
  '<p class="adm-mut" style="font-size:12.5px;margin-bottom:10px">Permission roles use <code>accessRole</code> (separate from the scholarly reading persona <code>user.role</code>: student / teacher / researcher).</p>' +
  '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th>User</th><th>accessRole</th><th>Client</th><th>Persona</th><th>Status</th><th>Last Active</th><th>Actions</th>' +
  '</tr></thead><tbody id="usrTbody"></tbody></table></div>';
  el.innerHTML = h;

  function paint(){
    var q = $('usrSearch').value.toLowerCase();
    var rf = $('usrRoleFilter').value;
    var list = state.users.filter(function(u){
      if (rf && (u.accessRole || 'member') !== rf) return false;
      if (q && JSON.stringify([u.displayName, u.name, u.email, u.clientId, u.uid]).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var tb = $('usrTbody');
    if (!list.length){
      tb.innerHTML = '<tr><td colspan="7" class="adm-empty">No users found.</td></tr>';
      return;
    }
    tb.innerHTML = list.map(function(u){
      var id = u.uid || u.id;
      var persona = u.readerRole || u.persona || '—';
      return '<tr>' +
        '<td><div class="adm-cell-main">' + esc(u.displayName || u.name || '—') + '</div><div class="adm-cell-sub">' + esc(u.email || id) + '</div></td>' +
        '<td>' + statusBadge(u.accessRole || 'member') + '</td>' +
        '<td><code>' + esc(u.clientId || 'public') + '</code></td>' +
        '<td>' + esc(persona) + '</td>' +
        '<td>' + statusBadge(u.status || 'active') + '</td>' +
        '<td>' + esc(fmtShort(u.lastActiveAt || u.updatedAt || u.createdAt)) + '</td>' +
        '<td><div class="adm-row">' +
          '<button type="button" class="adm-btn adm-btn-sm adm-btn-primary" data-view-usr="' + esc(id) + '">View chats</button>' +
          '<button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" data-edit-usr="' + esc(id) + '">Edit</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
    tb.querySelectorAll('[data-view-usr]').forEach(function(b){
      b.onclick = function(){
        var u = state.users.find(function(x){ return (x.uid || x.id) === b.getAttribute('data-view-usr'); });
        if (u) openUserProfileDrawer(u);
      };
    });
    tb.querySelectorAll('[data-edit-usr]').forEach(function(b){
      b.onclick = function(){
        var u = state.users.find(function(x){ return (x.uid || x.id) === b.getAttribute('data-edit-usr'); });
        if (u) openUserModal(u);
      };
    });
  }
  paint();
  $('usrSearch').oninput = paint;
  $('usrRoleFilter').onchange = paint;
  if ($('usrExportBtn')) $('usrExportBtn').onclick = function(){
    exportCSV('users-' + fmtShort(Date.now()) + '.csv',
      ['uid', 'email', 'displayName', 'accessRole', 'clientId', 'readerRole', 'status', 'lastActiveAt'],
      state.users.map(function(u){
        return [u.uid || u.id, u.email, u.displayName || u.name, u.accessRole || 'member', u.clientId || 'public', u.readerRole || '', u.status || 'active', fmtDate(u.lastActiveAt || u.updatedAt)];
      }));
  };
}

function eventBadge(ev){
  ev = String(ev || '').toLowerCase();
  if (ev === 'share') return '<span class="adm-badge adm-badge-share">share</span>';
  if (ev === 'cite') return '<span class="adm-badge adm-badge-cite">cite</span>';
  if (ev === 'whatsapp') return '<span class="adm-badge adm-badge-whatsapp">whatsapp</span>';
  return '<span class="adm-badge adm-badge-outline">' + esc(ev || 'event') + '</span>';
}

function renderConversationTimeline(parent, children){
  var h = '';
  if (parent){
    h += '<div class="adm-kv-box">' +
      '<div><span>Chat ID</span><code>' + esc(parent.id || '') + '</code></div>' +
      '<div><span>User</span><span>' + esc(parent.user_email || parent.userEmail || 'guest') + '</span></div>' +
      '<div><span>Product / Page</span><span>' + esc((parent.product || '—') + (parent.page ? ' · ' + parent.page : '')) + '</span></div>' +
      '<div><span>Workspace</span><code>' + esc(parent.client_id || parent.clientId || 'public') + '</code></div>' +
      '<div><span>Totals</span><span><b>' + esc(parent.turn_count || 0) + '</b> Q&amp;A · <b>' + esc(parent.event_count || 0) + '</b> actions</span></div>' +
      '<div><span>Last updated</span><span>' + esc(fmtDate(parent.updated_at || parent.updatedAt || parent.created_at || parent.createdAt)) + '</span></div>' +
    '</div>';
  }
  if (!children || !children.length){
    return h + '<div class="adm-empty">No Q&amp;A turns or events recorded inside this chat yet.</div>';
  }
  h += '<div class="adm-conv-list">';
  children.forEach(function(c){
    if (c.kind === 'event' || c.event_type){
      var et = c.event_type || c.eventType || 'event';
      h += '<div class="adm-event-row">' +
        '<div>' + eventBadge(et) + ' <b>' + esc(et.charAt(0).toUpperCase() + et.slice(1)) + ' clicked</b>' +
          (c.question ? ' <span class="adm-mut">— ' + esc(String(c.question).slice(0, 110)) + '</span>' : '') +
        '</div>' +
        '<span class="adm-mut">' + esc(fmtDate(c.created_at || c.createdAt)) + '</span>' +
      '</div>';
    } else {
      h += '<div class="adm-turn">' +
        '<div class="adm-turn-q">' + esc(c.question || c.title || '—') + '</div>' +
        '<div class="adm-turn-a">' + esc(c.answer_text || c.answerText || '(No answer text recorded)') + '</div>' +
        '<div class="adm-turn-meta">' +
          (c.product ? '<span><code>' + esc(c.product) + '</code></span>' : '') +
          (c.model ? '<span>Model: <code>' + esc(c.model) + '</code></span>' : '') +
          (c.level ? '<span>Level: <code>' + esc(c.level) + '</code></span>' : '') +
          '<span>' + esc(fmtDate(c.created_at || c.createdAt)) + '</span>' +
        '</div>' +
      '</div>';
    }
  });
  h += '</div>';
  return h;
}

async function openChatDrawer(chatId, backFn){
  openDrawer('Conversation Details', '<p class="adm-mut">Loading full conversation…</p>');
  var r = await api('/api/admin/activity?parentId=' + encodeURIComponent(chatId));
  var parent = (r.data && r.data.parent) || null;
  var children = listOf(r.data, ['children', 'items']);
  var backHtml = backFn ? '<div style="margin-bottom:8px"><button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" id="chatBackBtn">← Back to user</button></div>' : '';
  var errHtml = (!r.ok && r.data.code !== 'db-not-configured')
    ? '<div class="adm-banner adm-banner-warn" style="margin:0 0 12px">' + esc((r.data.error && r.data.error.message) || r.data.message || 'Could not load conversation.') + '</div>' : '';
  openDrawer((parent && (parent.title || parent.product)) ? ('Chat: ' + String(parent.title || parent.product).slice(0, 48)) : 'Conversation Details',
    backHtml + errHtml + renderConversationTimeline(parent, children),
    function(body){
      var bb = body.querySelector('#chatBackBtn');
      if (bb && backFn) bb.onclick = backFn;
    });
}

async function openUserProfileDrawer(u){
  var uid = u.uid || u.id;
  var name = u.displayName || u.name || u.email || uid;
  openDrawer('User Profile: ' + name,
    '<div class="adm-kv-box">' +
      '<div><span>Name</span><b>' + esc(u.displayName || u.name || '—') + '</b></div>' +
      '<div><span>Email</span><span>' + esc(u.email || '—') + '</span></div>' +
      '<div><span>Role</span>' + statusBadge(u.accessRole || 'member') + '</div>' +
      '<div><span>Workspace</span><code>' + esc(u.clientId || 'public') + '</code></div>' +
      '<div><span>Plan</span><span>' + esc(u.planId || u.plan || 'free') + '</span></div>' +
      '<div><span>Status</span>' + statusBadge(u.status || 'active') + '</div>' +
    '</div>' +
    '<div id="usrChatsHost"><p class="adm-mut">Loading user chats…</p></div>');

  var r = await api('/api/admin/activity?uid=' + encodeURIComponent(uid));
  var host = $('usrChatsHost');
  if (!host) return;
  var chats = listOf(r.data, ['items', 'chats']);
  if (!r.ok && r.data.code !== 'db-not-configured'){
    host.innerHTML = '<div class="adm-banner adm-banner-warn" style="margin:0">' + esc((r.data.error && r.data.error.message) || r.data.message || 'Could not load chats.') + '</div>';
    return;
  }
  if (!chats.length){
    host.innerHTML = '<div class="adm-detail-block"><h4>All Chats (0)</h4><p class="adm-mut">No recorded conversations or events for this user yet.</p></div>';
    return;
  }
  host.innerHTML = '<div class="adm-detail-block"><h4>All Chats &amp; Activity (' + chats.length + ')</h4><div class="adm-conv-list" style="margin-top:8px">' +
    chats.map(function(c){
      if (c.kind === 'event' && !c.parent_id){
        return '<div class="adm-event-row"><div>' + eventBadge(c.event_type) + ' ' + esc(c.question || c.product || 'Standalone event') + '</div><span class="adm-mut">' + esc(fmtShort(c.created_at || c.createdAt)) + '</span></div>';
      }
      return '<div class="adm-chat-card" data-open-chat="' + esc(c.id) + '">' +
        '<div class="adm-chat-card-head"><div class="adm-chat-card-title">' + esc(c.title || c.question || 'Untitled chat') + '</div><span class="adm-mut" style="font-size:11.5px;white-space:nowrap">' + esc(fmtShort(c.updated_at || c.created_at)) + '</span></div>' +
        '<div class="adm-chat-card-meta"><code>' + esc(c.product || 'all') + '</code><span>' + esc(c.turn_count || 0) + ' Q&amp;A</span><span>' + esc(c.event_count || 0) + ' actions</span></div>' +
      '</div>';
    }).join('') + '</div></div>';
  host.querySelectorAll('[data-open-chat]').forEach(function(card){
    card.onclick = function(){
      openChatDrawer(card.getAttribute('data-open-chat'), function(){ openUserProfileDrawer(u); });
    };
  });
}

function openUserModal(u){
  var uid = u.uid || u.id;
  var roleOpts = isSuper() ? ['member', 'client_admin', 'super_admin'] : ['member', 'client_admin'];
  var clientOpts = state.clients.map(function(c){ return c.id || c.slug; });
  if (clientOpts.indexOf('public') < 0) clientOpts.unshift('public');
  if (u.clientId && clientOpts.indexOf(u.clientId) < 0) clientOpts.push(u.clientId);

  openModal('Edit user: ' + (u.email || uid),
    '<form id="usrForm" class="adm-form">' +
      '<div class="adm-kv-box">' +
        '<div><span>UID</span><code>' + esc(uid) + '</code></div>' +
        '<div><span>Email</span><b>' + esc(u.email || '—') + '</b></div>' +
        '<div><span>Reading persona</span><span>' + esc(u.readerRole || '—') + '</span></div>' +
      '</div>' +
      '<div class="adm-form-grid">' +
        '<label>accessRole<select id="ufRole">' +
          roleOpts.map(function(ro){ return '<option value="' + esc(ro) + '"' + ((u.accessRole || 'member') === ro ? ' selected' : '') + '>' + esc(ro) + '</option>'; }).join('') +
        '</select></label>' +
        '<label>Status<select id="ufStatus">' +
          '<option value="active"' + ((u.status || 'active') === 'active' ? ' selected' : '') + '>active</option>' +
          '<option value="suspended"' + ((u.status === 'suspended' || u.status === 'disabled') ? ' selected' : '') + '>suspended</option>' +
        '</select></label>' +
      '</div>' +
      '<label>Client / Tenant' +
        (isSuper()
          ? '<select id="ufClient">' + clientOpts.map(function(cid){ return '<option value="' + esc(cid) + '"' + ((u.clientId || 'public') === cid ? ' selected' : '') + '>' + esc(cid) + '</option>'; }).join('') + '</select>'
          : '<input id="ufClient" readonly value="' + esc(state.clientId) + '">') +
      '</label>' +
      '<div class="adm-err" id="ufErr"></div>' +
      '<div class="adm-row" style="justify-content:flex-end">' +
        '<button type="button" class="adm-btn adm-btn-ghost" id="ufCancel">Cancel</button>' +
        '<button type="submit" class="adm-btn adm-btn-primary">Save changes</button>' +
      '</div>' +
    '</form>',
    function(body){
      body.querySelector('#ufCancel').onclick = closeModal;
      body.querySelector('#usrForm').onsubmit = async function(e){
        e.preventDefault();
        var payload = {
          uid: uid,
          accessRole: body.querySelector('#ufRole').value,
          status: body.querySelector('#ufStatus').value
        };
        if (isSuper()) payload.clientId = body.querySelector('#ufClient').value;
        var res = await api('/api/admin/users', { method:'PATCH', body: payload });
        if (!res.ok){ body.querySelector('#ufErr').textContent = res.data.message || 'Update failed (HTTP ' + res.status + ').'; return; }
        closeModal();
        toast('User updated');
        renderUsers($('tab-users'));
      };
    });
}

/* ============================================================
   TAB 4: REVIEWS & FEEDBACK INBOX
   ============================================================ */
function filteredReviews(){
  var f = state.reviewFilters;
  var q = String(f.q || '').toLowerCase();
  return state.reviews.filter(function(r){
    if (f.type && (r.type || '') !== f.type) return false;
    if (f.status && (r.status || 'new') !== f.status) return false;
    if (f.clientId && (r.clientId || 'public') !== f.clientId) return false;
    if (f.rating){
      if (f.rating === 'up' || f.rating === 'down'){ if (r.verdict !== f.rating) return false; }
      else { if (String(r.rating || '') !== String(f.rating)) return false; }
    }
    if (q && JSON.stringify([r.question, r.q, r.note, r.answerSnippet, r.userEmail, r.product, r.page, r.suggestedRef, r.meta]).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
}

async function renderReviews(el){
  var qs = new URLSearchParams();
  if (!isSuper()) qs.set('clientId', state.clientId);
  var r = await api('/api/admin/reviews' + (qs.toString() ? '?' + qs.toString() : ''));
  state.reviews = listOf(r.data, ['reviews', 'items']);
  state.selectedReviews = {};

  var newCount = state.reviews.filter(function(x){ return (x.status || 'new') === 'new'; }).length;
  $('admNavReviewCount').textContent = String(newCount);
  $('admNavReviewCount').hidden = newCount === 0;

  var clientList = [];
  state.reviews.forEach(function(x){ var cid = x.clientId || 'public'; if (clientList.indexOf(cid) < 0) clientList.push(cid); });

  var h = '';
  if (!r.ok && r.data.code !== 'db-not-configured'){
    h += '<div class="adm-banner adm-banner-warn">' + esc(r.data.message || 'Could not load reviews (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-toolbar">' +
    '<input type="search" id="revSearch" placeholder="Search question, note, user…" value="' + esc(state.reviewFilters.q) + '">' +
    '<select id="revType"><option value="">All types</option>' + REVIEW_TYPES.map(function(t){ return '<option value="' + esc(t) + '"' + (state.reviewFilters.type === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
    '<select id="revStatus"><option value="">All statuses</option>' + REVIEW_STATUSES.map(function(s){ return '<option value="' + esc(s) + '"' + (state.reviewFilters.status === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>' +
    '<select id="revRating"><option value="">Any rating</option><option value="up">Thumbs up</option><option value="down">Thumbs down</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select>' +
    (isSuper() ? '<select id="revClient"><option value="">All clients</option>' + clientList.map(function(c){ return '<option value="' + esc(c) + '"' + (state.reviewFilters.clientId === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' : '') +
  '</div>' +
  '<div class="adm-toolbar">' +
    '<select id="revBulkStatus">' + REVIEW_STATUSES.map(function(s){ return '<option value="' + esc(s) + '">Set selected → ' + esc(s) + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="adm-btn adm-btn-sm adm-btn-primary" id="revBulkBtn">Apply bulk</button>' +
    '<span class="adm-mut" id="revCountLbl" style="font-size:12.5px"></span>' +
    '<div class="adm-toolbar-spacer"></div>' +
    '<button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" id="revExportTests">Promote to Test CSV</button>' +
    '<button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" id="revExportCSV">Export CSV</button>' +
    '<button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" id="revExportJSON">Export JSON</button>' +
  '</div>' +
  '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th style="width:32px"><input type="checkbox" id="revAllChk" aria-label="Select all"></th>' +
    '<th>Type / Verdict</th><th>Summary</th><th>Product / Page</th><th>Client / User</th><th>Status</th><th>Date</th><th></th>' +
  '</tr></thead><tbody id="revTbody"></tbody></table></div>';
  el.innerHTML = h;

  $('revRating').value = state.reviewFilters.rating || '';

  function paint(){
    var list = filteredReviews();
    $('revCountLbl').textContent = list.length + ' shown · ' + Object.keys(state.selectedReviews).length + ' selected';
    var tb = $('revTbody');
    if (!list.length){
      tb.innerHTML = '<tr><td colspan="8" class="adm-empty">No reviews match these filters.</td></tr>';
      return;
    }
    tb.innerHTML = list.map(function(item){
      var id = item.id;
      var ratingTxt = item.verdict ? statusBadge(item.verdict) : (item.rating ? '<span class="adm-badge">' + esc(item.rating) + ' ★</span>' : '');
      var summary = item.question || item.q || (item.meta && item.meta.title) || item.note || '—';
      var sub = (item.why && item.why.length) ? item.why.join('; ') : (item.note || '');
      return '<tr>' +
        '<td><input type="checkbox" data-sel-rev="' + esc(id) + '"' + (state.selectedReviews[id] ? ' checked' : '') + ' aria-label="Select review"></td>' +
        '<td><div class="adm-cell-main"><code>' + esc(item.type || 'feedback') + '</code></div><div class="adm-cell-sub">' + ratingTxt + '</div></td>' +
        '<td class="adm-clip" title="' + esc(summary) + '"><div class="adm-cell-main adm-clip">' + esc(summary) + '</div><div class="adm-cell-sub adm-clip">' + esc(sub) + '</div></td>' +
        '<td><div>' + esc(item.product || '—') + '</div><div class="adm-cell-sub">' + esc(item.page || '') + '</div></td>' +
        '<td><div><code>' + esc(item.clientId || 'public') + '</code></div><div class="adm-cell-sub">' + esc(item.userEmail || 'guest') + '</div></td>' +
        '<td>' + statusBadge(item.status || 'new') + '</td>' +
        '<td>' + esc(fmtShort(item.createdAt || item.at || item.t)) + '</td>' +
        '<td><button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" data-open-rev="' + esc(id) + '">Open</button></td>' +
      '</tr>';
    }).join('');
    tb.querySelectorAll('[data-sel-rev]').forEach(function(chk){
      chk.onchange = function(){
        var id = chk.getAttribute('data-sel-rev');
        if (chk.checked) state.selectedReviews[id] = true; else delete state.selectedReviews[id];
        $('revCountLbl').textContent = list.length + ' shown · ' + Object.keys(state.selectedReviews).length + ' selected';
      };
    });
    tb.querySelectorAll('[data-open-rev]').forEach(function(btn){
      btn.onclick = function(){
        var item = state.reviews.find(function(x){ return x.id === btn.getAttribute('data-open-rev'); });
        if (item) openReviewDrawer(item, el);
      };
    });
  }

  $('revSearch').oninput = function(){ state.reviewFilters.q = this.value; paint(); };
  $('revType').onchange = function(){ state.reviewFilters.type = this.value; paint(); };
  $('revStatus').onchange = function(){ state.reviewFilters.status = this.value; paint(); };
  $('revRating').onchange = function(){ state.reviewFilters.rating = this.value; paint(); };
  if ($('revClient')) $('revClient').onchange = function(){ state.reviewFilters.clientId = this.value; paint(); };
  $('revAllChk').onchange = function(){
    var on = this.checked;
    filteredReviews().forEach(function(x){ if (on) state.selectedReviews[x.id] = true; else delete state.selectedReviews[x.id]; });
    paint();
  };
  $('revBulkBtn').onclick = async function(){
    var ids = Object.keys(state.selectedReviews);
    if (!ids.length){ toast('Select at least one review'); return; }
    var nextStatus = $('revBulkStatus').value;
    var res = await api('/api/admin/reviews', { method:'PATCH', body:{ ids: ids, status: nextStatus } });
    if (res.ok) toast('Updated ' + (res.data.count != null ? res.data.count : ids.length) + ' review(s) to ' + nextStatus);
    else toast((res.data.error && res.data.error.message) || res.data.message || 'Bulk update failed');
    renderReviews(el);
  };
  if ($('revExportCSV')) $('revExportCSV').onclick = function(){
    var list = filteredReviews();
    exportCSV('reviews-' + fmtShort(Date.now()) + '.csv',
      ['id', 'type', 'status', 'verdict', 'rating', 'clientId', 'userEmail', 'product', 'page', 'question', 'suggestedRef', 'note', 'adminNotes', 'createdAt'],
      list.map(function(x){
        return [x.id, x.type, x.status || 'new', x.verdict || '', x.rating || '', x.clientId || 'public', x.userEmail || '', x.product || '', x.page || '',
          x.question || x.q || '', x.suggestedRef || x.right || '', x.note || '',
          Array.isArray(x.adminNotes) ? x.adminNotes.map(function(n){ return n.text || n; }).join(' | ') : (x.adminNotes || ''),
          fmtDate(x.createdAt || x.at || x.t)];
      }));
  };
  if ($('revExportJSON')) $('revExportJSON').onclick = function(){
    downloadFile('reviews-' + fmtShort(Date.now()) + '.json', JSON.stringify(filteredReviews(), null, 2), 'application/json');
  };
  /* Matches gg-tests.js CSV format: question,right place */
  if ($('revExportTests')) $('revExportTests').onclick = function(){
    var list = filteredReviews().filter(function(x){ return (x.question || x.q) && (x.suggestedRef || x.right); });
    if (!list.length){ toast('No filtered reviews have both a question and a suggested right place.'); return; }
    exportCSV('test-questions-from-reviews.csv', ['question', 'right place'],
      list.map(function(x){ return [x.question || x.q, x.suggestedRef || x.right]; }));
    toast('Exported ' + list.length + ' test question(s) for ask.html?check=1');
  };
  paint();
}

function openReviewDrawer(item, hostEl){
  var qTxt = item.question || item.q || '';
  var rightTxt = item.suggestedRef || item.right || '';
  var sources = Array.isArray(item.sources) ? item.sources : (Array.isArray(item.citedSources) ? item.citedSources : (Array.isArray(item.shown) ? item.shown : []));
  var notesArr = Array.isArray(item.adminNotes) ? item.adminNotes : (item.adminNotes ? [{ text:String(item.adminNotes) }] : []);

  var h =
    '<div class="adm-kv-box">' +
      '<div><span>ID</span><code>' + esc(item.id) + '</code></div>' +
      '<div><span>Type</span><code>' + esc(item.type || 'feedback') + '</code></div>' +
      '<div><span>Status</span>' + statusBadge(item.status || 'new') + '</div>' +
      '<div><span>Verdict / Rating</span><b>' + esc(item.verdict || (item.rating ? item.rating + ' ★' : '—')) + '</b></div>' +
      '<div><span>Client</span><code>' + esc(item.clientId || 'public') + '</code></div>' +
      '<div><span>User</span><span>' + esc(item.userEmail || 'guest') + '</span></div>' +
      '<div><span>Product / Page</span><span>' + esc((item.product || '—') + (item.page ? ' · ' + item.page : '')) + '</span></div>' +
      '<div><span>Model / Level</span><span>' + esc((item.model || '—') + (item.level ? ' / ' + item.level : '')) + '</span></div>' +
      '<div><span>Submitted</span><span>' + esc(fmtDate(item.createdAt || item.at || item.t)) + '</span></div>' +
    '</div>' +
    (qTxt ? '<div class="adm-detail-block"><h4>Question</h4><pre>' + esc(qTxt) + '</pre></div>' : '') +
    ((item.answerSnippet || item.direct) ? '<div class="adm-detail-block"><h4>Answer snippet</h4><pre>' + esc(item.answerSnippet || item.direct) + '</pre></div>' : '') +
    ((item.why && item.why.length) ? '<div class="adm-detail-block"><h4>Reasons flagged</h4><ul class="adm-detail-list">' + item.why.map(function(w){ return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' : '') +
    ((item.wrongRefs && item.wrongRefs.length) ? '<div class="adm-detail-block"><h4>Wrong references</h4><ul class="adm-detail-list">' + item.wrongRefs.map(function(w){ return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' : '') +
    (rightTxt ? '<div class="adm-detail-block"><h4>Suggested right place</h4><pre>' + esc(rightTxt) + '</pre></div>' : '') +
    (item.note ? '<div class="adm-detail-block"><h4>Reader note</h4><pre>' + esc(item.note) + '</pre></div>' : '') +
    (sources.length ? '<div class="adm-detail-block"><h4>Cited sources</h4><ul class="adm-detail-list">' + sources.map(function(s){
      if (typeof s === 'string') return '<li>' + esc(s) + '</li>';
      return '<li><b>' + esc(s.title || s.t || s.href || 'Source') + '</b>' + (s.snippet ? ' — ' + esc(s.snippet) : '') + '</li>';
    }).join('') + '</ul></div>' : '') +
    (item.meta ? '<div class="adm-detail-block"><h4>Metadata</h4><pre class="adm-pre-json">' + esc(JSON.stringify(item.meta, null, 2)) + '</pre></div>' : '') +
    '<div class="adm-detail-block"><h4>Moderation</h4>' +
      '<form id="revModForm" class="adm-form" style="margin-top:6px">' +
        '<label>Status<select id="rmStatus">' + REVIEW_STATUSES.map(function(s){ return '<option value="' + esc(s) + '"' + ((item.status || 'new') === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label>' +
        '<label>Add internal admin note<textarea id="rmNote" placeholder="Notes on review, Scholar verification, resolution…"></textarea></label>' +
        '<div class="adm-row">' +
          '<button type="submit" class="adm-btn adm-btn-primary btn-sm">Save moderation</button>' +
          (qTxt && rightTxt ? '<button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" id="rmPromote">Export as test question</button>' : '') +
        '</div>' +
      '</form>' +
      (notesArr.length ? '<div style="margin-top:12px"><h4>Existing notes</h4><ul class="adm-detail-list">' + notesArr.map(function(n){
        return '<li>' + esc(n.text || n) + (n.by ? ' <span class="adm-mut">(' + esc(n.by) + (n.at ? ', ' + esc(fmtShort(n.at)) : '') + ')</span>' : '') + '</li>';
      }).join('') + '</ul></div>' : '') +
    '</div>';

  openDrawer('Review details', h, function(body){
    var promote = body.querySelector('#rmPromote');
    if (promote){
      promote.onclick = function(){
        exportCSV('test-question-' + item.id + '.csv', ['question', 'right place'], [[qTxt, rightTxt]]);
        toast('Exported CSV for ask.html?check=1');
      };
    }
    body.querySelector('#revModForm').onsubmit = async function(e){
      e.preventDefault();
      var payload = { id: item.id, status: body.querySelector('#rmStatus').value };
      var noteTxt = body.querySelector('#rmNote').value.trim();
      if (noteTxt) payload.adminNote = noteTxt;
      var res = await api('/api/admin/reviews', { method:'PATCH', body: payload });
      if (!res.ok){ toast(res.data.message || 'Save failed'); return; }
      closeDrawer();
      toast('Review updated');
      renderReviews(hostEl);
    };
  });
}

/* ============================================================
   TAB 5: PLANS PREVIEW (super_admin)
   ============================================================ */
function defaultPlansFromBrowser(){
  var gp = W.ggPaywall || {};
  if (gp.plans && typeof gp.plans === 'object' && gp.plans.free && gp.plans.basic && gp.plans.unlimited) return JSON.parse(JSON.stringify(gp.plans));
  return {
    free:      { displayName:'Free',      priceLabel:'$0', limits:{ dailyQuestions:3,  maxLevel:'min' },      features:{ exports:false, researchMode:false, verifyPasses:false, crossBook:false } },
    basic:     { displayName:'Basic',     priceLabel:'$1', limits:{ dailyQuestions:10, maxLevel:'moderate' }, features:{ exports:true,  researchMode:true,  verifyPasses:true,  crossBook:true  } },
    unlimited: { displayName:'Unlimited', priceLabel:'$8', limits:{ dailyQuestions:0,  maxLevel:'max' },      features:{ exports:true,  researchMode:true,  verifyPasses:true,  crossBook:true  } }
  };
}

async function renderPlans(el){
  var r = await api('/api/admin/settings');
  var ov = (r.ok && r.data && r.data.overrides) || {};
  var ed = (r.ok && r.data && r.data.envDefaults) || {};
  var basePlans = (r.ok && r.data && r.data.plans) || defaultPlansFromBrowser();
  var cfg = Object.assign({}, basePlans, ov.planOverrides || {});
  var mode = ov.paywallMode || ed.paywallMode || (W.ggPaywall && W.ggPaywall.mode) || 'preview';
  state.plansConfig = cfg;

  var h = '<div class="adm-card">' +
    '<div class="adm-card-head"><h3>Static paywall mode</h3><span class="adm-badge adm-badge-warn">billingEnabled: false</span></div>' +
    '<div class="adm-row">' +
      '<label class="adm-field" style="flex-direction:row;align-items:center;gap:8px">Mode ' +
        '<select id="plMode" class="adm-select" style="width:auto">' +
          '<option value="preview"' + (mode === 'preview' ? ' selected' : '') + '>preview (soft-allow with locked UI badges)</option>' +
          '<option value="enforced"' + (mode === 'enforced' ? ' selected' : '') + '>enforced (block disallowed features, still no billing)</option>' +
        '</select>' +
      '</label>' +
      '<div class="adm-toolbar-spacer"></div>' +
      '<button type="button" class="adm-btn adm-btn-primary adm-btn-sm" id="plSaveBtn">Save preview config</button>' +
    '</div>' +
  '</div>';

  h += '<div class="adm-plans-grid">' + PLAN_TIERS.map(function(tier){
    var p = cfg[tier] || { displayName:tier, priceLabel:'', limits:{}, features:{} };
    var lim = p.limits || {};
    var feat = p.features || {};
    var featKeys = Object.keys(feat);
    if (!featKeys.length) featKeys = ['exports', 'researchMode', 'verifyPasses', 'crossBook'];
    return '<div class="adm-plan-card" data-tier="' + esc(tier) + '">' +
      '<div class="adm-row" style="justify-content:space-between"><code>' + esc(tier) + '</code><span class="adm-badge adm-badge-outline">static</span></div>' +
      '<label class="adm-field">Display name<input class="adm-input" data-k="displayName" value="' + esc(p.displayName || tier) + '"></label>' +
      '<label class="adm-field">Display price label<input class="adm-input" data-k="priceLabel" value="' + esc(p.priceLabel || '') + '"></label>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field">Daily questions (0 = unlimited)<input class="adm-input" type="number" min="0" data-lim="dailyQuestions" value="' + esc(lim.dailyQuestions != null ? lim.dailyQuestions : 0) + '"></label>' +
        '<label class="adm-field">Max level<select class="adm-select" data-lim="maxLevel">' +
          ['min', 'moderate', 'max'].map(function(lv){ return '<option value="' + lv + '"' + ((lim.maxLevel || 'min') === lv ? ' selected' : '') + '>' + lv + '</option>'; }).join('') +
        '</select></label>' +
      '</div>' +
      '<div class="adm-check-list"><strong style="font-size:12px">Feature toggles</strong>' +
        featKeys.map(function(fk){
          return '<label class="adm-check-item"><input type="checkbox" data-feat="' + esc(fk) + '"' + (feat[fk] ? ' checked' : '') + '> <span>' + esc(fk) + '</span></label>';
        }).join('') +
      '</div>' +
    '</div>';
  }).join('') + '</div>';
  el.innerHTML = h;

  $('plSaveBtn').onclick = async function(){
    var nextPlans = {};
    el.querySelectorAll('.adm-plan-card').forEach(function(card){
      var tier = card.getAttribute('data-tier');
      var entry = {
        displayName: card.querySelector('[data-k="displayName"]').value.trim() || tier,
        priceLabel: card.querySelector('[data-k="priceLabel"]').value.trim(),
        limits: {
          dailyQuestions: parseInt(card.querySelector('[data-lim="dailyQuestions"]').value || '0', 10) || 0,
          maxLevel: card.querySelector('[data-lim="maxLevel"]').value
        },
        features: {}
      };
      card.querySelectorAll('[data-feat]').forEach(function(chk){
        entry.features[chk.getAttribute('data-feat')] = !!chk.checked;
      });
      nextPlans[tier] = entry;
    });
    var res = await api('/api/admin/settings', {
      method: 'PATCH',
      body: { paywallMode: $('plMode').value, planOverrides: nextPlans }
    });
    if (!res.ok){ toast(res.data.message || 'Could not save settings (HTTP ' + res.status + ')'); return; }
    toast('Saved static preview plan config (no billing enabled)');
  };
}

/* ============================================================
   TAB 5B: AI ROLE-BASED BASE PROMPTS (super_admin)
   ============================================================ */
async function renderPrompts(el){
  el.innerHTML = '<div class="adm-empty">Loading role base prompts…</div>';
  var res = await api('/api/admin/prompts');
  var defaults = (res.data && res.data.defaults) || {
    student: { label:'Student', prompt:'Focus on conceptual understanding, educational level, examination requirements, explanations, and learning outcomes.' },
    teacher: { label:'Teacher', prompt:'Focus on teaching objectives, student age groups, curriculum requirements, lesson planning, and educational delivery.' },
    researcher: { label:'Researcher', prompt:'Focus on critical research, source reliability, evidence evaluation, methodology, conflicting findings, academic writing, and proper referencing.' }
  };
  var prompts = (res.data && res.data.prompts) || defaults;
  var roles = ['student', 'teacher', 'researcher'];

  var h = '<div class="adm-card" style="margin-bottom:14px">' +
    '<div class="adm-card-head"><h3>Strict Prompt Hierarchy</h3></div>' +
    '<p class="adm-mut" style="font-size:12.5px;margin:0;line-height:1.6">' +
      '<b>1. System Instructions</b> (closed-world grounding &amp; safety) &rarr; ' +
      '<b>2. Admin Role Base Prompt</b> (edited below) &rarr; ' +
      '<b>3. Individual Teacher Customization</b> (Profile &rarr; AI Preferences) &rarr; ' +
      '<b>4. Conversation Context</b> (intent, follow-ups, scope) &rarr; ' +
      '<b>5. User Query</b>' +
    '</p>' +
  '</div>';

  h += '<div class="adm-toolbar"><div class="adm-mut" style="font-size:12.5px">Changes apply live without code edits. Individual teacher settings can never override System Instructions.</div>' +
    '<div class="adm-row"><button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" id="prResetBtn">Reset to defaults</button>' +
    '<button type="button" class="adm-btn adm-btn-primary adm-btn-sm" id="prSaveBtn">Save role prompts</button></div></div>';

  h += '<div style="display:grid;gap:14px">' + roles.map(function(r){
    var item = prompts[r] || defaults[r];
    return '<div class="adm-card" data-pr-role="' + esc(r) + '">' +
      '<div class="adm-card-head"><h3>' + esc(item.label || r) + ' Base Prompt</h3><span class="adm-badge">' + esc(r) + '</span></div>' +
      '<textarea class="adm-in" data-pr-txt="' + esc(r) + '" rows="5" style="width:100%;font-family:inherit;line-height:1.5;resize:vertical">' + esc(item.prompt || '') + '</textarea>' +
    '</div>';
  }).join('') + '</div>';

  el.innerHTML = h;
  $('prResetBtn').onclick = function(){
    roles.forEach(function(r){
      var ta = el.querySelector('[data-pr-txt="' + r + '"]');
      if (ta && defaults[r]) ta.value = defaults[r].prompt || '';
    });
    toast('Defaults loaded — click Save role prompts to persist.');
  };
  $('prSaveBtn').onclick = async function(){
    var payload = {};
    roles.forEach(function(r){
      var ta = el.querySelector('[data-pr-txt="' + r + '"]');
      payload[r] = { label: (defaults[r] && defaults[r].label) || r, prompt: ta ? ta.value.trim() : '' };
    });
    var save = await api('/api/admin/prompts', { method:'PATCH', body:{ prompts: payload } });
    if (!save.ok){ toast(save.data.message || 'Could not save prompts (HTTP ' + save.status + ')'); return; }
    toast('Saved AI role base prompts.');
  };
}

/* ============================================================
   TAB 6: SYSTEM HEALTH (super_admin)
   ============================================================ */
async function renderHealth(el){
  var [hr, ur] = await Promise.all([api('/api/health'), api('/api/admin/usage')]);
  state.health = hr.data || {};
  state.usage = ur.ok ? (ur.data || {}) : null;

  var hd = state.health;
  var lim = hd.limits || {};
  var srcs = hd.sources || {};
  var h = '<div class="adm-kpis">' +
    kpiCard('API Health', hd.ok ? 'OK' : 'ERROR', 'Server marker v' + (hd.v || '?')) +
    kpiCard('AI Key', hd.key ? 'Present' : 'Missing', 'OPENROUTER_API_KEY') +
    kpiCard('Cache Mode', hd.cache || 'unknown', hd.testing ? 'ACCESS_CODES active' : 'Open/normal mode') +
    kpiCard('Sources File', srcs.n != null ? srcs.n : '—', srcs.only ? 'SOURCES_FILE_ONLY=1' : (srcs.from || 'default')) +
  '</div>';

  h += '<div class="adm-grid-2">' +
    '<div class="adm-card"><div class="adm-card-head"><h3>Runtime configuration</h3></div>' +
      '<div class="adm-kv-box">' +
        '<div><span>RATE_LIMIT_PER_HOUR</span><code>' + esc(lim.RATE_LIMIT_PER_HOUR != null ? lim.RATE_LIMIT_PER_HOUR : '—') + '</code></div>' +
        '<div><span>MAX_TOKENS</span><code>' + esc(lim.MAX_TOKENS != null ? lim.MAX_TOKENS : '—') + '</code></div>' +
        '<div><span>Limits source</span><code>' + esc(lim.from || '—') + '</code></div>' +
        '<div><span>WIDER_KNOWLEDGE</span><code>' + esc(hd.wider ? '1' : '0') + '</code></div>' +
        '<div><span>WEB_SEARCH</span><code>' + esc(hd.web ? '1' : '0') + '</code></div>' +
        '<div><span>Supabase admin DB</span>' + statusBadge(state.dbConfigured ? 'active' : 'suspended') + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="adm-card"><div class="adm-card-head"><h3>Diagnostic tools</h3></div>' +
      '<p class="adm-mut" style="font-size:13px;margin-bottom:12px">Reuse the existing built-in diagnostic pages for deep model probes and scholarly retrieval regression checks.</p>' +
      '<div class="adm-row">' +
        '<a class="adm-btn adm-btn-primary adm-btn-sm" href="diagnose.html" target="_blank" rel="noopener">Open diagnose.html (local)</a>' +
        '<a class="adm-btn adm-btn-ghost adm-btn-sm" href="ask.html?check=1" target="_blank" rel="noopener">Open Scholars’ Test Set</a>' +
      '</div>' +
    '</div>' +
  '</div>';

  if (state.usage){
    h += '<div class="adm-card"><div class="adm-card-head"><h3>Usage snapshot</h3></div>' +
      '<pre class="adm-pre-json">' + esc(JSON.stringify(state.usage, null, 2)) + '</pre></div>';
  }
  el.innerHTML = h;
}

/* ============================================================
   TAB 7: AUDIT LOG (Activity & Chat Logs + System Admin Logs)
   ============================================================ */
async function renderAudit(el){
  var sub = state.auditFilters.subtab || 'activity';
  var h = '<div class="adm-subtabs" role="tablist">' +
    '<button type="button" class="adm-pill-btn' + (sub === 'activity' ? ' active' : '') + '" data-aud-sub="activity">Activity &amp; Chat Logs</button>' +
    '<button type="button" class="adm-pill-btn' + (sub === 'system' ? ' active' : '') + '" data-aud-sub="system">System Admin Logs</button>' +
  '</div><div id="audSubHost"><p class="adm-mut">Loading…</p></div>';
  el.innerHTML = h;
  el.querySelectorAll('[data-aud-sub]').forEach(function(b){
    b.onclick = function(){
      state.auditFilters.subtab = b.getAttribute('data-aud-sub');
      renderAudit(el);
    };
  });
  var host = $('audSubHost');
  if (sub === 'system') return renderSystemAuditLogs(host);
  return renderActivityLogs(host);
}

async function renderActivityLogs(el){
  var ev = state.auditFilters.eventType || '';
  var qVal = state.auditFilters.q || '';
  var params = new URLSearchParams();
  if (ev === 'chat') params.set('kind', 'chat');
  else if (ev === 'share' || ev === 'cite' || ev === 'whatsapp') params.set('eventType', ev);
  if (qVal) params.set('q', qVal);
  if (!isSuper()) params.set('clientId', state.clientId);

  var r = await api('/api/admin/activity' + (params.toString() ? '?' + params.toString() : ''));
  state.activity = listOf(r.data, ['items', 'activity', 'chats']);
  state.activitySummary = (r.data && r.data.summary) || { totalChats:0, totalTurns:0, shareCount:0, citeCount:0, whatsappCount:0 };
  var s = state.activitySummary;

  var h = '';
  if (!r.ok && r.data.code !== 'db-not-configured'){
    h += '<div class="adm-banner adm-banner-warn" style="margin:0 0 12px">' + esc((r.data.error && r.data.error.message) || r.data.message || 'Could not load activity logs (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-stat-strip">' +
    '<span class="adm-stat-pill">Chats <b>' + esc(s.totalChats || 0) + '</b></span>' +
    '<span class="adm-stat-pill">Q&amp;A Turns <b>' + esc(s.totalTurns || 0) + '</b></span>' +
    '<span class="adm-stat-pill">Share <b>' + esc(s.shareCount || 0) + '</b></span>' +
    '<span class="adm-stat-pill">Cite <b>' + esc(s.citeCount || 0) + '</b></span>' +
    '<span class="adm-stat-pill">WhatsApp <b>' + esc(s.whatsappCount || 0) + '</b></span>' +
  '</div>' +
  '<div class="adm-toolbar">' +
    '<input type="search" id="actSearch" placeholder="Search question, gen_id, model, email, location…" value="' + esc(qVal) + '">' +
    '<select id="actFilter">' +
      '<option value=""' + (ev === '' ? ' selected' : '') + '>All Logs</option>' +
      '<option value="chat"' + (ev === 'chat' ? ' selected' : '') + '>Chats only</option>' +
      '<option value="llm_call"' + (ev === 'llm_call' ? ' selected' : '') + '>LLM Generations</option>' +
      '<option value="share"' + (ev === 'share' ? ' selected' : '') + '>Share events</option>' +
      '<option value="cite"' + (ev === 'cite' ? ' selected' : '') + '>Cite events</option>' +
      '<option value="whatsapp"' + (ev === 'whatsapp' ? ' selected' : '') + '>WhatsApp events</option>' +
    '</select>' +
  '</div>' +
  '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th>Type</th><th>Gen ID / Chat</th><th>User &amp; Location</th><th>Model / Level</th><th>Tokens (in/out/reas/cache)</th><th>Cost</th><th>Latency</th><th>Finish / Summary</th><th>Created</th>' +
  '</tr></thead><tbody id="actTbody"></tbody></table></div>';
  el.innerHTML = h;

  var tb = $('actTbody');
  if (!state.activity.length){
    tb.innerHTML = '<tr><td colspan="9" class="adm-empty">No activity or generation logs found.</td></tr>';
  } else {
    tb.innerHTML = state.activity.map(function(a){
      var isChat = a.kind === 'chat';
      var m = (a.meta && typeof a.meta === 'object') ? a.meta : {};
      var evType = a.event_type || a.eventType || a.kind;
      var typeBadge = isChat ? '<span class="adm-badge">chat</span>' : eventBadge(evType);
      var idTxt = m.generation_id || a.id || '—';
      var loc = [m.city, m.country].filter(Boolean).join(', ') || (a.client_id || a.clientId || 'public');
      var modelTxt = m.model_permaslug || a.model || a.level || a.product || '—';
      var tokTxt = (m.tokens_prompt != null || m.tokens_completion != null)
        ? ((m.tokens_prompt || 0) + ' / ' + (m.tokens_completion || 0) + ' / ' + (m.tokens_reasoning || 0) + ' / ' + (m.tokens_cached || 0))
        : (isChat ? ((a.turn_count || 0) + ' Q&A · ' + (a.event_count || 0) + ' acts') : '—');
      var costTxt = (m.cost_total != null && m.cost_total !== '') ? ('$' + Number(m.cost_total).toFixed(6)) : '—';
      var latTxt = (m.generation_time_ms != null && m.generation_time_ms > 0) ? (m.generation_time_ms + ' ms') : '—';
      var finTxt = m.finish_reason_normalized || a.title || a.question || '—';
      var rowAttr = isChat ? (' class="adm-row-click" data-act-chat="' + esc(a.id) + '"') : (a.parent_id ? (' class="adm-row-click" data-act-chat="' + esc(a.parent_id) + '"') : '');
      return '<tr' + rowAttr + '>' +
        '<td>' + typeBadge + '</td>' +
        '<td><code class="adm-clip" style="max-width:140px;display:inline-block" title="' + esc(idTxt) + '">' + esc(idTxt) + '</code></td>' +
        '<td><div class="adm-cell-main">' + esc(a.user_email || a.userEmail || 'guest') + '</div><div class="adm-cell-sub">' + esc(loc) + '</div></td>' +
        '<td><code style="font-size:11px">' + esc(modelTxt) + '</code></td>' +
        '<td style="font-size:11.5px;white-space:nowrap">' + esc(tokTxt) + '</td>' +
        '<td style="font-size:11.5px;white-space:nowrap">' + esc(costTxt) + '</td>' +
        '<td style="font-size:11.5px;white-space:nowrap">' + esc(latTxt) + '</td>' +
        '<td class="adm-clip" title="' + esc(finTxt) + '">' + esc(finTxt) + '</td>' +
        '<td style="white-space:nowrap">' + esc(fmtDate(a.updated_at || a.updatedAt || a.created_at || a.createdAt)) + '</td>' +
      '</tr>';
    }).join('');
    tb.querySelectorAll('[data-act-chat]').forEach(function(tr){
      tr.onclick = function(){ openChatDrawer(tr.getAttribute('data-act-chat')); };
    });
  }

  $('actFilter').onchange = function(){ state.auditFilters.eventType = this.value; renderActivityLogs(el); };
  var searchTimer = null;
  $('actSearch').oninput = function(){
    state.auditFilters.q = this.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function(){ renderActivityLogs(el); }, 250);
  };
}

async function renderSystemAuditLogs(el){
  var qs = isSuper() ? '' : ('?clientId=' + encodeURIComponent(state.clientId));
  var r = await api('/api/admin/logs' + qs);
  state.logs = listOf(r.data, ['items', 'logs']);

  var actions = [];
  state.logs.forEach(function(x){ if (x.action && actions.indexOf(x.action) < 0) actions.push(x.action); });

  var h = '';
  if (!r.ok && r.data.code !== 'db-not-configured'){
    h += '<div class="adm-banner adm-banner-warn" style="margin:0 0 12px">' + esc((r.data.error && r.data.error.message) || r.data.message || 'Could not load audit logs (HTTP ' + r.status + ').') + '</div>';
  }
  h += '<div class="adm-toolbar">' +
    '<input type="search" id="audSearch" placeholder="Search actor, target, action…" value="' + esc(state.auditFilters.q) + '">' +
    '<select id="audAction"><option value="">All actions</option>' + actions.map(function(a){ return '<option value="' + esc(a) + '"' + (state.auditFilters.action === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' +
    '<div class="adm-toolbar-spacer"></div>' +
  '</div>' +
  '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th>Timestamp</th><th>Actor</th><th>Action</th><th>Target</th><th>Workspace</th><th>Details</th>' +
  '</tr></thead><tbody id="audTbody"></tbody></table></div>';
  el.innerHTML = h;

  function normLog(l){
    return {
      at: l.created_at || l.at || l.createdAt || l.t,
      actorEmail: l.actor_email || l.actorEmail || l.actor_uid || l.actorUid || '—',
      actorRole: l.actor_role || l.actorRole || '',
      clientId: l.actor_client_id || l.actorClientId || l.client_id || l.clientId || 'public',
      action: l.action || '—',
      targetType: l.target_type || l.targetType || '',
      targetId: l.target_id || l.targetId || '',
      before: l.before,
      after: l.after
    };
  }
  function filtered(){
    var q = String(state.auditFilters.q || '').toLowerCase();
    var act = state.auditFilters.action;
    return state.logs.map(normLog).filter(function(l){
      if (act && l.action !== act) return false;
      if (q && JSON.stringify([l.actorEmail, l.action, l.targetType, l.targetId, l.clientId]).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function paint(){
    var list = filtered();
    var tb = $('audTbody');
    if (!list.length){
      tb.innerHTML = '<tr><td colspan="6" class="adm-empty">No system admin events found.</td></tr>';
      return;
    }
    tb.innerHTML = list.map(function(l, i){
      return '<tr>' +
        '<td>' + esc(fmtDate(l.at)) + '</td>' +
        '<td><div class="adm-cell-main">' + esc(l.actorEmail) + '</div><div class="adm-cell-sub">' + esc(l.actorRole) + '</div></td>' +
        '<td><code>' + esc(l.action) + '</code></td>' +
        '<td>' + esc(l.targetType + (l.targetId ? ' · ' + l.targetId : '')) + '</td>' +
        '<td><code>' + esc(l.clientId) + '</code></td>' +
        '<td><button type="button" class="adm-btn adm-btn-sm adm-btn-ghost" data-aud-idx="' + i + '">View</button></td>' +
      '</tr>';
    }).join('');
    tb.querySelectorAll('[data-aud-idx]').forEach(function(b){
      b.onclick = function(){
        var l = list[parseInt(b.getAttribute('data-aud-idx'), 10)];
        if (!l) return;
        openModal('Audit event: ' + l.action,
          '<div class="adm-kv-box">' +
            '<div><span>When</span><span>' + esc(fmtDate(l.at)) + '</span></div>' +
            '<div><span>Actor</span><span>' + esc(l.actorEmail) + ' (' + esc(l.actorRole || '—') + ')</span></div>' +
            '<div><span>Target</span><code>' + esc(l.targetType + ' / ' + l.targetId) + '</code></div>' +
          '</div>' +
          '<div class="adm-detail-block"><h4>Before</h4><pre class="adm-pre-json">' + esc(JSON.stringify(l.before || null, null, 2)) + '</pre></div>' +
          '<div class="adm-detail-block"><h4>After</h4><pre class="adm-pre-json">' + esc(JSON.stringify(l.after || null, null, 2)) + '</pre></div>');
      };
    });
  }
  $('audSearch').oninput = function(){ state.auditFilters.q = this.value; paint(); };
  $('audAction').onchange = function(){ state.auditFilters.action = this.value; paint(); };
  if ($('audExportBtn')) $('audExportBtn').onclick = function(){
    exportCSV('system-audit-log-' + fmtShort(Date.now()) + '.csv',
      ['created_at', 'actor_email', 'actor_role', 'actor_client_id', 'action', 'target_type', 'target_id'],
      filtered().map(function(l){
        return [fmtDate(l.at), l.actorEmail, l.actorRole, l.clientId, l.action, l.targetType, l.targetId];
      }));
  };
  paint();
}

/* ---------- Events & Auto-Refresh ---------- */
var autoTimer = null, autoOn = true, autoBusy = false;
function canAutoRefresh(){
  if (!autoOn || state.demoMode || autoBusy) return false;
  if (D.hidden || $('admShell').hidden) return false;
  if (!$('admModalBack').hidden || !$('admDrawerBack').hidden) return false;
  if (state.tab === 'plans' || state.tab === 'prompts') return false; /* never overwrite unsaved editor inputs */
  var ae = D.activeElement;
  if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && $('admMain').contains(ae)) return false;
  return true;
}
function runAutoRefresh(){
  if (!canAutoRefresh()) return;
  autoBusy = true;
  Promise.resolve(loadTab(state.tab)).catch(function(){}).finally(function(){ autoBusy = false; });
}
function paintLivePill(){
  var p = $('admLiveBtn');
  if (!p) return;
  p.textContent = autoOn ? 'Live \u25cf' : 'Paused';
  p.className = 'adm-btn adm-btn-sm ' + (autoOn ? 'adm-badge-ok' : 'adm-btn-ghost');
  p.title = autoOn ? 'Auto-refreshing every 8s (click to pause)' : 'Auto-refresh paused (click to resume)';
}
function startAutoRefresh(){
  if (autoTimer) clearInterval(autoTimer);
  autoTimer = setInterval(runAutoRefresh, 8000);
  paintLivePill();
}
function bindGlobal(){
  $('admThemeBtn').onclick = toggleTheme;
  $('admThemeBtnGate').onclick = toggleTheme;
  $('admRefreshBtn').onclick = function(){ loadTab(state.tab); };
  if (!$('admLiveBtn')){
    var liveBtn = D.createElement('button');
    liveBtn.type = 'button';
    liveBtn.id = 'admLiveBtn';
    liveBtn.onclick = function(){ autoOn = !autoOn; paintLivePill(); if (autoOn) runAutoRefresh(); };
    var rb = $('admRefreshBtn');
    if (rb && rb.parentNode) rb.parentNode.insertBefore(liveBtn, rb);
  }
  D.addEventListener('visibilitychange', function(){ if (!D.hidden) runAutoRefresh(); });
  startAutoRefresh();
  $('admModalClose').onclick = closeModal;
  $('admDrawerClose').onclick = closeDrawer;
  $('admModalBack').onclick = function(e){ if (e.target === this) closeModal(); };
  $('admDrawerBack').onclick = function(e){ if (e.target === this) closeDrawer(); };
  $('admMenuBtn').onclick = function(){ $('admSide').classList.add('open'); $('admBackdrop').hidden = false; };
  $('admSideClose').onclick = closeSidebar;
  $('admBackdrop').onclick = closeSidebar;
  W.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){ closeModal(); closeDrawer(); closeSidebar(); }
  });
  W.addEventListener('hashchange', function(){ if (!$('admShell').hidden) routeFromHash(); });

  if (isLocalHost() && $('admDemoWrap')){
    $('admDemoWrap').hidden = false;
    $('admDemoBtn').onclick = enterDemoMode;
  }
  var doOut = async function(){
    if (state.demoMode){
      state.demoMode = false;
      $('admDbBanner').hidden = true;
      showGate('signin');
      return;
    }
    if (W.ggAuth && typeof W.ggAuth.signOut === 'function'){
      try { await W.ggAuth.signOut(); } catch (e){}
    }
    try { localStorage.removeItem('gg.session'); } catch (e){}
    bootstrapAuth();
  };
  $('admSignOut').onclick = doOut;
  $('admForbiddenOut').onclick = doOut;

  $('admLoginForm').onsubmit = async function(e){
    e.preventDefault();
    var err = $('admLoginErr');
    err.textContent = '';
    if (!W.ggAuth || typeof W.ggAuth.signIn !== 'function' || W.ggAuth.mode === 'local'){
      err.textContent = W.GG_OPEN
        ? 'Supabase Auth is disabled while GG_OPEN = true in gg-open.js.'
        : 'Sign-in service is not available right now.';
      return;
    }
    var btn = $('admLoginBtn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      var res = await W.ggAuth.signIn($('admEmail').value.trim(), $('admPassword').value);
      if (!res || !res.ok){
        err.textContent = (res && res.message) || 'Sign-in failed.';
        return;
      }
      await bootstrapAuth();
    } catch (ex){
      err.textContent = (ex && ex.message) || 'Sign-in error.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  };
}

initTheme();
bindGlobal();
bootstrapAuth();
})();
