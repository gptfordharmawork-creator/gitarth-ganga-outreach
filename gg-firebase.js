/* ===========================================================
   gg-firebase.js — DEPRECATED compatibility shim
   Replaced by gg-supabase.js (Supabase Auth + Postgres + RLS).
   If gg-supabase.js has already initialized window.ggAuth, this file
   is a safe no-op. Otherwise it provides a minimal local fallback stub
   so any legacy reference to window.ggAuth never throws.
   =========================================================== */
(function(){
'use strict';
var W = window;
if (W.ggAuth) return;
var fail = function(){ return Promise.resolve({ ok:false, code:'deprecated-firebase', message:'Auth has migrated to Supabase (gg-supabase.js).' }); };
W.ggAuth = {
  mode: 'local',
  provider: 'deprecated-firebase-shim',
  ready: Promise.resolve(false),
  message: function(){ return 'Auth has migrated to Supabase (gg-supabase.js).'; },
  session: function(){ try { return JSON.parse(localStorage.getItem('gg.session')) || W.GG_GUEST || null; } catch(e){ return W.GG_GUEST || null; } },
  getIdToken: function(){ return Promise.resolve(null); },
  authHeaders: function(){ return Promise.resolve({}); },
  signUp: fail,
  signIn: fail,
  signOut: function(){ return Promise.resolve({ ok:true, session:null }); },
  reset: fail,
  resetPassword: fail,
  sync: function(){ return Promise.resolve(W.ggAuth.session()); },
  activateTrial: function(plan){
    return fetch('/api/plan', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ plan:String(plan || 'basic') }) })
      .then(function(r){ return r.json(); }, function(){ return { ok:false, code:'network' }; });
  },
  report: function(rec){
    return fetch('/api/reviews', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(rec || {}) })
      .then(function(r){ return { ok:r.ok }; }, function(){ return { ok:false, code:'network' }; });
  },
  mergeUser: function(){ return Promise.resolve(W.ggAuth.session()); },
  onChange: function(){ return function(){}; }
};
})();
