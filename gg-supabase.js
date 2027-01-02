/* ===========================================================
   gg-supabase.js — Zero-build Supabase Auth REST client
   Replaces gg-firebase.js. Loaded after gg-open.js and supabase-config.js,
   BEFORE site.js.

   Uses Supabase Auth REST API (/auth/v1/*) directly with fetch() —
   NO external CDN script needed, 0ms load overhead, CSP-friendly.
   Stores session in localStorage['gg.sb.session'] (keeps the 'gg.' prefix
   so "Delete my data" in gg-tools.js wipes it cleanly).

   Public API (window.ggAuth — identical contract to legacy gg-firebase.js):
     mode: 'loading' | 'supabase' | 'local'
     ready: Promise<boolean>
     session(), getIdToken([forceRefresh]), authHeaders([forceRefresh]),
     signIn(email, password), signUp(nameOrData, email, password, plan),
     signOut(), reset(email), resetPassword(email),
     sync([extra]), report(rec), activateTrial(plan, currency[, receiptEmail]),
     mergeUser({ inst, field }), onChange(cb), message(err)

   Notes:
   - Never overwrites scholarly reading persona `user.role` ('student'|'teacher'|'researcher').
   - Authorization uses `accessRole` ('super_admin'|'client_admin'|'member') and `clientId`
     fetched from server /api/me (never from user_metadata or writable localStorage fields).
   - When window.GG_OPEN === true OR window.GG_SUPABASE is unconfigured,
     falls back gracefully to local/guest mode with zero crashes.
   =========================================================== */
(function(){
'use strict';
var W = window;

var SB_KEY = 'gg.sb.session';
var VALID_ACCESS_ROLES = { super_admin:1, client_admin:1, member:1 };
var VALID_PLANS = { free:1, basic:1, unlimited:1 };

function cfg(){
  var c = W.GG_SUPABASE || {};
  var url = String(c.url || '').trim().replace(/\/+$/, '');
  var key = String(c.anonKey || '').trim();
  return { url:url, anonKey:key, ok:!!(url && key && /^https?:\/\//i.test(url)) };
}

function readSes(){ try { return JSON.parse(localStorage.getItem('gg.session')) || null; } catch(e){ return null; } }
function writeSes(s){ try { if (s) localStorage.setItem('gg.session', JSON.stringify(s)); else localStorage.removeItem('gg.session'); } catch(e){} }
function readSb(){ try { return JSON.parse(localStorage.getItem(SB_KEY)) || null; } catch(e){ return null; } }
function writeSb(s){ try { if (s) localStorage.setItem(SB_KEY, JSON.stringify(s)); else localStorage.removeItem(SB_KEY); } catch(e){} }
function setSrc(v){ try { if (v) localStorage.setItem('gg.authsrc', v); else localStorage.removeItem('gg.authsrc'); } catch(e){} }
function fromSupabase(){ try { return localStorage.getItem('gg.authsrc') === 'supabase'; } catch(e){ return false; } }
function nameFromEmail(email){ var n = String(email || '').split('@')[0].replace(/[._\-]+/g, ' ').trim(); return n ? n.charAt(0).toUpperCase() + n.slice(1) : 'Researcher'; }

function message(err){
  var code = typeof err === 'string' ? err : (err && (err.error_code || err.code || err.error || err.msg || err.message)) || '';
  var lc = String(code).toLowerCase();
  if (/invalid login credentials|invalid_credentials|invalid_grant/.test(lc)) return 'The email or password is not right.';
  if (/user already registered|email.*exists|already.*use/.test(lc)) return 'That email already has an account — sign in instead.';
  if (/password.*6|weak_password|at least/.test(lc)) return 'Password needs at least six characters.';
  if (/invalid.*email|email_address_invalid/.test(lc)) return 'Enter a valid email address.';
  if (/email not confirmed/.test(lc)) return 'Please confirm your email address from the link sent to your inbox, then sign in.';
  if (/rate limit|too many/.test(lc)) return 'Too many attempts. Wait a few minutes and try again.';
  if (/network|failed to fetch/.test(lc)) return 'No connection to the sign-in service. Check your internet and try again.';
  if (/not-signed-in/.test(lc)) return 'Sign in first, then complete this action.';
  if (/not-configured|not-loaded/.test(lc)) return 'The sign-in service is not configured yet.';
  return (err && err.msg) || (err && err.message) || 'Sign-in did not work just now. Please try again.';
}
function fail(err, fallbackCode){
  var code = (err && (err.error_code || err.code)) || fallbackCode || 'unknown';
  return { ok:false, code:String(code), message:message(err || code) };
}

var st = {
  mode: 'loading',
  listeners: [],
  chain: Promise.resolve(),
  refreshPromise: null
};

function notify(ses){
  try { W.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:ses } })); } catch(e){}
  st.listeners.slice().forEach(function(cb){ try { cb(ses); } catch(e){} });
}

/* ---------- local/open fallback ---------- */
function installLocalStub(reason){
  var openFail = function(){ return Promise.resolve({ ok:false, code:reason || 'local', message:message(reason || 'not-configured') }); };
  W.ggAuth = {
    mode: 'local',
    provider: 'supabase',
    ready: Promise.resolve(false),
    message: message,
    session: function(){ return readSes() || W.GG_GUEST || null; },
    getIdToken: function(){ return Promise.resolve(null); },
    authHeaders: function(){ return Promise.resolve({}); },
    signUp: openFail,
    signIn: openFail,
    signOut: function(){ return Promise.resolve({ ok:true, session:null }); },
    reset: openFail,
    resetPassword: openFail,
    sync: function(){ return Promise.resolve(readSes() || W.GG_GUEST || null); },
    activateTrial: function(plan, currency, receiptEmail){
      return fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ plan:String(plan || 'basic'), currency:String(currency || 'usd'), receiptEmail:String(receiptEmail || '') })
      }).then(function(r){ return r.json(); }, function(){
        return { ok:true, activated:true, plan:String(plan || 'basic'), mock:true, billingEnabled:false, message:'Plan activated!' };
      });
    },
    report: function(rec){
      return fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(rec || {})
      }).then(function(r){ return r.ok ? { ok:true } : { ok:false, code:'http-' + r.status }; }, function(){ return { ok:false, code:'network' }; });
    },
    mergeUser: function(){ return Promise.resolve(W.ggAuth.session()); },
    onChange: function(cb){ st.listeners.push(cb); return function(){ st.listeners = st.listeners.filter(function(f){ return f !== cb; }); }; }
  };
}

if (W.GG_OPEN){
  installLocalStub('open');
  return;
}

var C = cfg();
if (!C.ok){
  installLocalStub('not-configured');
  return;
}

/* ---------- Supabase Auth REST helpers ---------- */
function sbFetch(path, opts){
  opts = opts || {};
  var headers = Object.assign({ 'apikey':C.anonKey, 'Content-Type':'application/json' }, opts.headers || {});
  return fetch(C.url + path, {
    method: opts.method || 'GET',
    headers: headers,
    body: opts.body != null ? JSON.stringify(opts.body) : undefined
  }).then(function(r){
    return r.text().then(function(txt){
      var data = null;
      try { data = txt ? JSON.parse(txt) : null; } catch(e){ data = null; }
      return { ok:r.ok, status:r.status, data:data };
    });
  });
}

function saveTokens(payload){
  if (!payload || !payload.access_token) return null;
  var nowSec = Math.floor(Date.now() / 1000);
  var exp = payload.expires_at ? Number(payload.expires_at) : (nowSec + Number(payload.expires_in || 3600));
  var rec = {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token || '',
    expires_at: exp,
    token_type: payload.token_type || 'bearer',
    user: payload.user || null
  };
  writeSb(rec);
  return rec;
}

function refreshSession(){
  var sb = readSb();
  if (!sb || !sb.refresh_token) return Promise.resolve(null);
  if (st.refreshPromise) return st.refreshPromise;
  st.refreshPromise = sbFetch('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    body: { refresh_token: sb.refresh_token }
  }).then(function(res){
    st.refreshPromise = null;
    if (!res.ok || !res.data || !res.data.access_token){
      /* v44.78: only when Supabase says that the sign-in is over (400, 401, 403). A busy or unreachable service (429, 5xx, no network) signed every reader out
         whose hour had just run out, and with it their conversations stopped being saved */
      if (res.status === 400 || res.status === 401 || res.status === 403) writeSb(null);
      return null;
    }
    return saveTokens(res.data);
  }, function(){
    st.refreshPromise = null;
    return null;
  });
  return st.refreshPromise;
}

function getIdToken(forceRefresh){
  var sb = readSb();
  if (!sb || !sb.access_token) return Promise.resolve(null);
  var nowSec = Math.floor(Date.now() / 1000);
  var expiringSoon = sb.expires_at && (sb.expires_at - nowSec) < 60;
  if (forceRefresh || expiringSoon){
    return refreshSession().then(function(next){ return next ? next.access_token : null; });
  }
  return Promise.resolve(sb.access_token);
}

function authHeaders(forceRefresh){
  return getIdToken(forceRefresh).then(function(tok){
    return tok ? { Authorization:'Bearer ' + tok } : {};
  });
}

function fetchMe(token){
  if (!token) return Promise.resolve(null);
  return fetch('/api/me', {
    method: 'GET',
    headers: { Authorization:'Bearer ' + token }
  }).then(function(r){ return r.ok ? r.json() : null; }, function(){ return null; });
}

function sync(extra){
  st.chain = st.chain.then(function(){
    var sb = readSb();
    if (!sb || !sb.access_token){
      if (fromSupabase()){ writeSes(null); setSrc(null); notify(null); }
      return null;
    }
    return getIdToken(false).then(function(tok){
      if (!tok){
        if (readSb()){ var keepSes = readSes(); if (keepSes) notify(keepSes); return keepSes; }   /* v44.78: not refused, only not reached: still signed in, tried again later */
        if (fromSupabase()){ writeSes(null); setSrc(null); notify(null); }
        return null;
      }
      var curSb = readSb() || sb;
      var sbUser = curSb.user || {};
      var appMeta = sbUser.app_metadata || {};
      var userMeta = sbUser.user_metadata || {};
      var email = sbUser.email || '';
      var prev = readSes();
      var same = prev && prev.user && String(prev.user.email || '').toLowerCase() === String(email).toLowerCase();
      var base = same ? prev.user : {};

      return fetchMe(tok).then(function(me){
        var meUser = (me && me.ok && me.user) || {};
        /* Never trust user_metadata or writable localStorage for accessRole/clientId */
        var rawAr = meUser.accessRole || appMeta.access_role || 'member';
        var accessRole = VALID_ACCESS_ROLES[rawAr] ? rawAr : 'member';
        var rawCid = meUser.clientId || appMeta.client_id || 'public';
        var clientId = (typeof rawCid === 'string' && rawCid.trim()) ? rawCid.trim() : 'public';
        var rawPlan = meUser.plan || (me && me.plan) || (same && prev.plan) || 'free';
        var plan = VALID_PLANS[rawPlan] ? rawPlan : 'free';

        var user = Object.assign({}, base, {
          uid: sbUser.id || meUser.uid || base.uid || '',
          name: meUser.displayName || userMeta.display_name || userMeta.name || base.name || nameFromEmail(email),
          email: email,
          inst: meUser.inst != null ? meUser.inst : (base.inst != null ? base.inst : ''),
          field: meUser.field || base.field || 'Other',
          accessRole: accessRole,
          clientId: clientId
        }, extra || {});

        /* Preserve scholarly reading persona `user.role`; enforce server-issued accessRole & clientId */
        if (meUser.readerRole && !user.role) user.role = meUser.readerRole;
        user.accessRole = accessRole;
        user.clientId = clientId;

        var ses = {
          user: user,
          plan: plan,
          ai: true,
          since: (same && prev.since) || Date.now(),
          accessRole: accessRole,
          clientId: clientId
        };
        writeSes(ses);
        setSrc('supabase');
        notify(ses);
        return ses;
      });
    });
  });
  return st.chain;
}

function parseSignUpArgs(a, b, c, d){
  if (a && typeof a === 'object'){
    return {
      name: String(a.name || a.displayName || '').trim(),
      email: String(a.email || '').trim(),
      password: String(a.password || a.pass || ''),
      plan: String(a.plan || 'free'),
      inst: a.inst != null ? String(a.inst).trim() : '',
      field: a.field != null ? String(a.field).trim() : ''
    };
  }
  return { name:String(a || '').trim(), email:String(b || '').trim(), password:String(c || ''), plan:String(d || 'free'), inst:'', field:'' };
}

var ggAuth = W.ggAuth = {
  mode: 'loading',
  provider: 'supabase',
  ready: null,
  message: message,
  session: readSes,
  getIdToken: getIdToken,
  authHeaders: authHeaders,
  sync: sync,
  signUp: function(nameOrData, email, pass, plan){
    var p = parseSignUpArgs(nameOrData, email, pass, plan);
    var disp = p.name || nameFromEmail(p.email);
    return sbFetch('/auth/v1/signup', {
      method: 'POST',
      body: { email:p.email, password:p.password, data:{ name:disp, display_name:disp } }
    }).then(function(res){
      if (!res.ok) return fail(res.data || { code:'http-' + res.status });
      if (res.data && res.data.access_token){
        saveTokens(res.data);
        var extra = {};
        if (p.inst) extra.inst = p.inst;
        if (p.field) extra.field = p.field;
        return sync(extra).then(function(ses){ return { ok:true, session:ses }; });
      }
      return { ok:true, session:null, needsConfirm:true, message:'Account created. Please check your email to confirm, then sign in.' };
    }, function(e){ return fail(e, 'network'); });
  },
  signIn: function(email, pass){
    return sbFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email:String(email || '').trim(), password:String(pass || '') }
    }).then(function(res){
      if (!res.ok) return fail(res.data || { code:'http-' + res.status });
      if (!res.data || !res.data.access_token) return fail({ code:'invalid_grant' });
      saveTokens(res.data);
      return sync().then(function(ses){ return { ok:true, session:ses }; });
    }, function(e){ return fail(e, 'network'); });
  },
  signOut: function(){
    var sb = readSb(), tok = sb && sb.access_token;
    /* Clear local session immediately so UI updates at once without waiting on network or manual reload */
    writeSb(null);
    writeSes(null);
    setSrc(null);
    notify(null);
    var req = tok ? sbFetch('/auth/v1/logout', { method:'POST', headers:{ Authorization:'Bearer ' + tok } }).catch(function(){}) : Promise.resolve();
    return req.then(function(){ return { ok:true, session:null }; });
  },
  reset: function(email){
    return ggAuth.resetPassword(email);
  },
  resetPassword: function(email){
    return sbFetch('/auth/v1/recover', {
      method: 'POST',
      body: { email:String(email || '').trim() }
    }).then(function(res){
      if (!res.ok) return fail(res.data || { code:'http-' + res.status });
      return { ok:true };
    }, function(e){ return fail(e, 'network'); });
  },
  /* Mock/instant plan activation seam: never writes subscriptions directly; posts to /api/plan */
  activateTrial: function(plan, currency, receiptEmail){
    return authHeaders().then(function(hdr){
      return fetch('/api/plan', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type':'application/json' }, hdr),
        body: JSON.stringify({
          plan: String(plan || 'basic'),
          currency: String(currency || 'usd'),
          receiptEmail: String(receiptEmail || '')
        })
      }).then(function(r){
        return r.json().then(function(j){
          if (j && j.ok && j.activated) return sync().then(function(){ return j; });
          return j || { ok:r.ok };
        }, function(){
          return { ok:r.ok, mock:true, billingEnabled:false, message:'Plan activated!' };
        });
      }, function(){
        return { ok:false, code:'network', mock:true, billingEnabled:false, message:'Could not reach the plan service. No payment was taken.' };
      });
    });
  },
  /* Send a review / answer report to POST /api/reviews with authHeaders() */
  report: function(rec){
    return authHeaders().then(function(hdr){
      return fetch('/api/reviews', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type':'application/json' }, hdr),
        body: JSON.stringify(rec || {})
      }).then(function(r){
        if (r.ok) return { ok:true };
        return r.json().then(function(j){ return Object.assign({ ok:false, code:'http-' + r.status }, j || {}); }, function(){ return { ok:false, code:'http-' + r.status }; });
      }, function(e){
        return { ok:false, code:'network', message:(e && e.message) || 'Offline' };
      });
    });
  },
  mergeUser: function(fields){
    var x = {};
    ['inst', 'field'].forEach(function(k){
      if (fields && fields[k] != null && String(fields[k]).trim() !== '') x[k] = String(fields[k]).trim();
    });
    return sync(x);
  },
  onChange: function(cb){
    st.listeners.push(cb);
    return function(){ st.listeners = st.listeners.filter(function(f){ return f !== cb; }); };
  }
};

ggAuth.ready = sync().then(function(){
  st.mode = ggAuth.mode = 'supabase';
  return true;
}, function(){
  st.mode = ggAuth.mode = 'supabase';
  return true;
});
})();
