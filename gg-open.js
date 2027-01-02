/* ===========================================================
   gg-open.js - v44.32 (31 Dec 2026), owner's word: "remove the entire auth logic, anyone can do any amount of queries, we will add auth later".
   THE ONE SWITCH. true = no sign-in, no plans, no count of questions: every visitor is a guest with every feature.
   false = accounts and plans as they were (gg-firebase.js, site.js, kosh.js); nothing of them was deleted.
   The limits of the server are apart from this: RATE_LIMIT_* in api/_util.js and server.py (0 = no limit).
   Loaded in the head of every page, before anything reads gg.session.
   SINCE 1 Jan 2027 (commit "enable auth") THE SWITCH IS false: sign-in and the three demo plans are on (Supabase; plans are activated at once,
   nothing is charged: plans-config.js, api/plan.js). Whether a visitor without an account may still ask is the server's word
   (ALLOW_GUEST_ASK in Vercel, or the admin console's settings), not this file's.
   =========================================================== */
(function(){
'use strict';
var W = window, D = document;
W.GG_OPEN = false;
W.GG_PAYWALL_MODE = 'preview';
W.GG_BILLING_ENABLED = false;
function get(){ try { return JSON.parse(localStorage.getItem('gg.session')); } catch(e){ return null; } }
var s = get();
if (!W.GG_OPEN){ try { if (s && s.guest) localStorage.removeItem('gg.session'); } catch(e){} return; }

/* the name, institution and field that a reader typed on this device stay (they are used in exports); no email, no account */
var u = (s && s.user) || {}, keep = { name:s && s.guest ? u.name || '' : '', email:'', inst:u.inst || '', field:u.field || '', accessRole:'guest', clientId:'public' };
if (u.role) keep.role = u.role;   /* scholarly reading persona (student/teacher/researcher) stays separate from accessRole */
/* While GG_OPEN=true, guest preview bypasses limits with 'unlimited'; new signed-in accounts start on 'free' (3 q/day). */
W.GG_GUEST = { user:keep, plan:'unlimited', ai:true, guest:true, accessRole:'guest', clientId:'public' };
try { localStorage.setItem('gg.session', JSON.stringify(W.GG_GUEST)); localStorage.removeItem('gg.authsrc'); sessionStorage.removeItem('gg.next'); } catch(e){}
D.documentElement.classList.add('gg-open');   /* style.css hides plans, payment, sign-in and log-out; .when-open and .when-plans choose between two texts */

D.addEventListener('DOMContentLoaded', function(){
  D.querySelectorAll('a[href$="#pricing"]').forEach(function(a){ if (!a.closest('.nav-views, .m-links, footer li')) a.setAttribute('href', a.getAttribute('href').replace('#pricing', '#products')); });
  /* an old link to the sign-in goes where it wanted to go */
  var q = new URLSearchParams(location.search), n = q.get('next') || '';
  if (q.get('auth') && /^[\w\-]+(\.html)?(\?[^#]*)?$/.test(n)) location.replace(n);
});
})();
