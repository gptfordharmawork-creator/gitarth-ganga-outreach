/* ===========================================================
   gg-firebase.js — v44.1 (15 Nov 2026), Firebase step 1 of 3
   Real sign-up / sign-in / sign-out through Firebase Auth, in place of the
   device-local demo accounts (gg.accounts). Loaded on every page BEFORE site.js.

   CONFIG — the Firebase WEB config below is PUBLIC BY DESIGN. Every visitor's
   browser needs it to reach Firebase; it is not a secret and it is NOT the
   OpenRouter key (that one lives only in the server environment). What
   protects the data is the Firestore security rules of project
   gg-research-355ac:
     - subscriptions/{uid}: readable by its owner; created only with
       trial == true && active == true; never updated or deleted from here;
     - users/{uid}/questions: written by the server only (step 2).

   WHAT THIS FILE DOES
     window.ggAuth = {
       mode:  'loading' | 'firebase' | 'local'   ('local' = the old demo store)
       ready: Promise<boolean>   true once Firebase is loaded AND the first sign-in
                                 state is known; false when it cannot load (file://,
                                 offline, blocked) - the pages then use the old code.
       signUp(name, email, pass, plan), signIn(email, pass), signOut(),
       resetPassword(email), activateTrial(plan, currency[, receiptEmail]),
       onChange(cb), mergeUser({ inst, field }), message(code), session()
     }
     Every call returns a Promise of { ok:true, session } or { ok:false, code, message }.

   gg.session keeps EXACTLY its shape: { user:{ name, email, inst, field, role? }, plan, ai:true, since }
     name  = the Firebase displayName
     plan  = subscriptions/{uid}.plan when that record is active, else 'free'
     inst  = '' and field = 'Other' for a new session; when the same email was
             already signed in on this browser, its inst / field / role (and the
             language gg-i18n keeps there) are carried over, so My account
             settings are not lost on every sign-in.
   NO PASSWORD IS EVER WRITTEN TO localStorage HERE. Firebase keeps its own
   sign-in token in IndexedDB; the password goes only to Firebase.
   Signed out of Firebase: gg.session is removed only if Firebase wrote it (key gg.authsrc = 'firebase').
   On every change the page is told through the window event 'gg-session'
   (site.js and kosh.js repaint on it, the same way startSession() does).
   =========================================================== */
(function(){
'use strict';
var W = window;

var FB_CONFIG = {
  apiKey:            'AIzaSyCsPLWtfJ2k7tpro2n9xV8HPewt3ELVYXA',   /* public web key, not a secret (see above) */
  authDomain:        'gg-research-355ac.firebaseapp.com',
  projectId:         'gg-research-355ac',
  storageBucket:     'gg-research-355ac.firebasestorage.app',
  messagingSenderId: '1048167537584',
  appId:             '1:1048167537584:web:e2751041680a1f10d9d475'
};
/* v44.32: no accounts for now (gg-open.js): Firebase is not loaded and nothing is sent to it */
if (W.GG_OPEN){ W.ggAuth = { mode:'local', ready:Promise.resolve(false), report:function(){ return Promise.resolve({ ok:false, code:'open' }); } }; return; }
var SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
var LOAD_MS = 9000;   /* no answer from the SDK in this time: the page falls back to the old local accounts */

/* ---------- plain messages for the Firebase error codes ---------- */
var MSG = {
  'auth/email-already-in-use':  'That email already has an account — sign in instead.',
  'auth/invalid-credential':    'The email or password is not right.',
  'auth/wrong-password':        'The email or password is not right.',
  'auth/user-not-found':        'The email or password is not right.',
  'auth/invalid-email':         'Enter a valid email address.',
  'auth/weak-password':         'Password needs at least six characters.',
  'auth/missing-password':      'Password needs at least six characters.',
  'auth/unauthorized-domain':   'Sign-in is not allowed from this web address yet. Please tell the site team.',
  'auth/operation-not-allowed': 'Email sign-in is not switched on for this site yet. Please tell the site team.',
  'auth/network-request-failed':'No connection to the sign-in service. Check your internet and try again.',
  'auth/too-many-requests':     'Too many attempts. Wait a few minutes and try again.',
  'permission-denied':          'A plan is already recorded for this account; it cannot be changed here yet.',
  'not-signed-in':              'Sign in first, then complete the plan.',
  'not-loaded':                 'The sign-in service could not be reached. Check your internet and try again.'
};
var MSG_OTHER = 'Sign-in did not work just now. Please try again.';
function message(code){ return MSG[code] || MSG[String(code || '').replace(/^firestore\//, '')] || MSG_OTHER; }
function fail(e){ var code = (e && e.code) || (e && e.message) || 'unknown'; return { ok:false, code:code, message:message(code) }; }

/* ---------- gg.session, in its existing shape ---------- */
function readSes(){ try { return JSON.parse(localStorage.getItem('gg.session')) || null; } catch(e){ return null; } }
function writeSes(s){ try { if (s) localStorage.setItem('gg.session', JSON.stringify(s)); else localStorage.removeItem('gg.session'); } catch(e){} }
/* which code wrote gg.session: 'firebase' here (a separate key, so gg.session keeps its shape). With nobody signed in to
   Firebase, only a session Firebase itself wrote is removed: an older device-local session (or one a test seeds) is left
   alone until its owner signs out, so nobody is signed out by surprise when this file first loads. */
function setSrc(v){ try { if (v) localStorage.setItem('gg.authsrc', v); else localStorage.removeItem('gg.authsrc'); } catch(e){} }
function fromFirebase(){ try { return localStorage.getItem('gg.authsrc') === 'firebase'; } catch(e){ return false; } }
function nameFromEmail(email){ var n = String(email || '').split('@')[0].replace(/[._\-]+/g, ' ').trim(); return n ? n.charAt(0).toUpperCase() + n.slice(1) : 'Researcher'; }

var st = { mode:'loading', A:null, F:null, auth:null, db:null, chain:Promise.resolve(), listeners:[], firstDone:null };

function notify(ses){
  try { W.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:ses } })); } catch(e){}
  st.listeners.slice().forEach(function(cb){ try { cb(ses); } catch(e){} });
}
/* the plan of a signed-in user: subscriptions/{uid}.plan when active, else 'free' */
function planOf(uid, prevPlan){
  return st.F.getDoc(st.F.doc(st.db, 'subscriptions', uid)).then(function(d){
    var x = d && d.exists() ? d.data() : null;
    return (x && x.active === true && x.plan) ? String(x.plan) : 'free';
  }, function(){ return prevPlan || 'free'; });   /* the record could not be read just now: keep what this browser had */
}
/* write gg.session for whoever Firebase has signed in right now (serialised, so two writes never cross) */
function sync(extra){
  st.chain = st.chain.then(function(){
    var u = st.auth && st.auth.currentUser;
    if (!u){ if (fromFirebase()){ writeSes(null); setSrc(null); notify(null); } return null; }
    var prev = readSes(), same = prev && prev.user && String(prev.user.email || '').toLowerCase() === String(u.email || '').toLowerCase();
    var base = same ? prev.user : {};
    return planOf(u.uid, same ? prev.plan : null).then(function(plan){
      var user = Object.assign({}, base, { name: u.displayName || base.name || nameFromEmail(u.email), email: u.email || '',
                                           inst: base.inst != null ? base.inst : '', field: base.field || 'Other' }, extra || {});
      var ses = { user:user, plan:plan, ai:true, since:(same && prev.since) || Date.now() };
      writeSes(ses); setSrc('firebase'); notify(ses); return ses;
    });
  });
  return st.chain;
}

/* ---------- loading the SDK (dynamic import from gstatic) ---------- */
function load(){
  if (!/^https?:$/.test(location.protocol)) return Promise.resolve(false);   /* file:// - Firebase Auth cannot run here */
  var timer, timeout = new Promise(function(res){ timer = setTimeout(function(){ res('timeout'); }, LOAD_MS); });
  var go = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')])
    .then(function(m){
      var app = m[0].initializeApp(FB_CONFIG);
      st.A = m[1]; st.F = m[2]; st.auth = m[1].getAuth(app); st.db = m[2].getFirestore(app);
      return new Promise(function(res){
        var first = true;
        m[1].onAuthStateChanged(st.auth, function(){
          sync().then(function(){ if (first){ first = false; res(true); } });
        });
      });
    });
  return Promise.race([go, timeout]).then(function(r){ clearTimeout(timer); return r === true; }, function(e){ clearTimeout(timer); console.warn('[ggAuth] Firebase did not load; the device-local accounts are used.', e && e.message); return false; });
}

function need(){ return st.mode === 'firebase' ? null : Promise.resolve({ ok:false, code:'not-loaded', message:message('not-loaded') }); }

var ggAuth = W.ggAuth = {
  mode: 'loading',
  ready: null,
  message: message,
  session: readSes,
  signUp: function(name, email, pass, plan){
    return need() || st.A.createUserWithEmailAndPassword(st.auth, email, pass).then(function(cred){
      st.pendingPlan = plan || 'free';
      return st.A.updateProfile(cred.user, { displayName: String(name || '').trim() || nameFromEmail(email) })
        .then(function(){ return sync(); }).then(function(ses){ return { ok:true, session:ses }; });
    }, fail);
  },
  signIn: function(email, pass){
    return need() || st.A.signInWithEmailAndPassword(st.auth, email, pass)
      .then(function(){ return sync(); }).then(function(ses){ return { ok:true, session:ses }; }, fail);
  },
  signOut: function(){
    return need() || st.A.signOut(st.auth).then(function(){ return sync(); }).then(function(){ return { ok:true, session:null }; }, fail);
  },
  resetPassword: function(email){
    return need() || st.A.sendPasswordResetEmail(st.auth, email).then(function(){ return { ok:true }; }, fail);
  },
  /* the "Jai Jinendra" trial: one subscriptions/{uid} record, as the published rules allow (create once, trial and active true) */
  activateTrial: function(plan, currency, receiptEmail){
    var n = need(); if (n) return n;
    var u = st.auth.currentUser; if (!u) return Promise.resolve(fail({ code:'not-signed-in' }));
    var rec = { active:true, trial:true, plan:String(plan || 'individual'), currency:String(currency || 'inr'),
                receiptEmail:String(receiptEmail || u.email || ''), since:st.F.serverTimestamp() };
    return st.F.setDoc(st.F.doc(st.db, 'subscriptions', u.uid), rec)
      .then(function(){ return sync(); }).then(function(ses){ return { ok:true, session:ses }; }, fail);
  },
  /* v44.25: a reader's report on one answer. It needs the rule in _source/firestore-answer-reports.rules.txt; without it Firestore refuses and ok is false */
  report: function(rec){
    var n = need(); if (n) return n;
    var u = st.auth.currentUser; if (!u) return Promise.resolve(fail({ code:'not-signed-in' }));
    return st.F.addDoc(st.F.collection(st.db, 'answer_reports'), Object.assign({}, rec, { uid:u.uid, at:st.F.serverTimestamp() })).then(function(){ return { ok:true }; }, fail);
  },
  /* the Ask page's form also asks for institution and field: kept in gg.session (same shape), never sent anywhere */
  mergeUser: function(fields){
    if (st.mode !== 'firebase') return Promise.resolve(readSes());
    var x = {}; ['inst', 'field'].forEach(function(k){ if (fields && fields[k] != null && String(fields[k]).trim() !== '') x[k] = String(fields[k]).trim(); });
    return sync(x);
  },
  onChange: function(cb){ st.listeners.push(cb); return function(){ st.listeners = st.listeners.filter(function(f){ return f !== cb; }); }; }
};
ggAuth.ready = load().then(function(ok){ st.mode = ggAuth.mode = ok ? 'firebase' : 'local'; return ok; });
})();
