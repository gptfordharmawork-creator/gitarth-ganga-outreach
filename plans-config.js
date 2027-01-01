/* ============================================================
   GITARTH GANGA — plans-config.js
   Single browser-side static plan configuration mirroring
   api/_plans.js. Three plans: Free ($0, 3 q/day), Basic ($1,
   10 q/day), Unlimited ($8, unlimited q/day).
   Clicking Pay / Activate immediately activates the chosen plan
   via POST /api/plan — NO live billing or card inputs.
   ============================================================ */
(function(){
'use strict';
var W = window, D = document;

var PAYWALL_MODE = (typeof W.GG_PAYWALL_MODE === 'string') ? W.GG_PAYWALL_MODE : 'preview';
var BILLING_ENABLED = false;

var PLAN_ORDER = ['free', 'basic', 'unlimited'];

var PLANS = {
  free: {
    id: 'free',
    label: 'Free',
    price: '$0 / \u20b90',
    inr: '\u20b90',
    usd: '$0',
    per: 'always',
    dailyQuestions: 3,
    limitLabel: '3 questions/day',
    seats: 1,
    products: 'all',
    models: 'open-weight',
    features: { notes: false, citations: false, export: false, aiMax: false, research: false, admin: false },
    bullets: ['3 questions per day', 'All products to browse', 'Open-weight AI models'],
    line: 'Three questions a day at no cost.'
  },
  basic: {
    id: 'basic',
    label: 'Basic',
    price: '$1 / \u20b985 a month',
    inr: '\u20b985',
    usd: '$1',
    per: 'per month',
    dailyQuestions: 10,
    limitLabel: '10 questions/day',
    seats: 1,
    products: 'all',
    models: 'all',
    features: { notes: true, citations: true, export: false, aiMax: false, research: true, admin: false },
    bullets: ['10 questions per day', 'Research notes & citations', 'All products & sources'],
    line: 'Ten questions a day, with research notes and citations.'
  },
  unlimited: {
    id: 'unlimited',
    label: 'Unlimited',
    price: '$8 / \u20b9699 a month',
    inr: '\u20b9699',
    usd: '$8',
    per: 'per month',
    dailyQuestions: null,
    limitLabel: 'Unlimited questions/day',
    seats: 1,
    products: 'all',
    models: 'all',
    featured: true,
    features: { notes: true, citations: true, export: true, aiMax: true, research: true, admin: true },
    bullets: ['Unlimited questions per day', 'All AI models & deep references', 'Research notes, citations & exports'],
    line: 'Unlimited questions every day across all products and features.'
  }
};

/* Legacy ID aliases so old sessions never throw */
var LEGACY_MAP = { tiny: 'basic', individual: 'unlimited', institutional: 'unlimited', partner: 'unlimited' };

function esc(t){
  return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

function normalizePlanId(tier){
  var k = String(tier || 'free').toLowerCase();
  if (PLANS[k]) return k;
  return LEGACY_MAP[k] || 'free';
}

function getTierInfo(tier){
  return PLANS[normalizePlanId(tier)] || PLANS.free;
}

function dailyLimitFor(tier){
  var info = getTierInfo(tier);
  return info.dailyQuestions === null ? Infinity : info.dailyQuestions;
}

function isPreview(){
  return PAYWALL_MODE !== 'enforced' || !BILLING_ENABLED;
}

function authHeadersAsync(){
  try {
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var extra = W.ggAuth.authHeaders();
      if (extra && typeof extra.then === 'function'){
        return extra.then(function(x){
          return Object.assign({ 'Content-Type': 'application/json' }, x || {});
        }).catch(function(){ return { 'Content-Type': 'application/json' }; });
      }
      return Promise.resolve(Object.assign({ 'Content-Type': 'application/json' }, extra || {}));
    }
  } catch(e){}
  return Promise.resolve({ 'Content-Type': 'application/json' });
}

function readLocalSession(){
  try { return JSON.parse(localStorage.getItem('gg.session')) || null; } catch(e){ return null; }
}

function applyLocalPlan(planId){
  var id = normalizePlanId(planId);
  var ses = readLocalSession() || { user: { name: '', email: '', inst: '', field: '' }, guest: true };
  ses.plan = id;
  ses.dailyQuestions = PLANS[id].dailyQuestions;
  ses.ai = true;
  ses.since = Date.now();
  try { localStorage.setItem('gg.session', JSON.stringify(ses)); } catch(e){}
  try {
    var log = JSON.parse(localStorage.getItem('gg.planlog') || '[]');
    log.push({ t: Date.now(), to: id, mock: true });
    localStorage.setItem('gg.planlog', JSON.stringify(log.slice(-50)));
  } catch(e){}
  try { W.dispatchEvent(new CustomEvent('gg-session', { detail: ses })); } catch(e){}
  if (typeof W.paintSiteAuth === 'function') W.paintSiteAuth();
  return ses;
}

function showActivatedBanner(tier){
  var m = ensureModal();
  var box = m.querySelector('.modal');
  if (!box) return;
  box.innerHTML =
    '<button class="close" aria-label="Close" id="ggPwClose">&times;</button>' +
    '<span class="eyebrow" style="display:block;margin-bottom:6px;color:var(--ganga)">Plan activated!</span>' +
    '<h3 id="ggPwTitle">Plan activated!</h3>' +
    '<p class="sub">Your <strong>' + esc(tier.label) + '</strong> plan is now active.</p>' +
    '<div class="pay-row pay-row-soft" style="margin:14px 0">' +
      '<span class="l">Daily question limit</span>' +
      '<span class="r">' + esc(tier.limitLabel) + '</span>' +
    '</div>' +
    '<p class="alt" style="margin:10px 0 16px;font-size:13.5px">No charge was made &mdash; online payments are not enabled yet.</p>' +
    '<button type="button" class="btn btn-solid btn-full" id="ggPwDoneBtn">Continue researching</button>' +
    '<p class="alt" style="margin-top:12px;font-size:13px"><a href="profile.html">View your Profile &amp; usage</a></p>';
  var closeFn = function(){ if (W.closeModal) W.closeModal('ggPaywallModal'); else m.classList.remove('open'); };
  var cb = D.getElementById('ggPwClose'); if (cb) cb.onclick = closeFn;
  var db = D.getElementById('ggPwDoneBtn'); if (db) db.onclick = closeFn;
  if (typeof W.openModal === 'function') W.openModal('ggPaywallModal');
  else { m.classList.add('open'); D.body.style.overflow = 'hidden'; }
}

function notify(msg){
  if (W.ggTools && typeof W.ggTools.toast === 'function'){
    W.ggTools.toast(msg);
    return;
  }
  var t = D.createElement('div');
  t.setAttribute('role', 'status');
  t.setAttribute('aria-live', 'polite');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2000;background:#10334F;color:#FAF7F2;padding:10px 18px;border-radius:8px;font:600 14px/1.4 Montserrat,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);max-width:92vw;text-align:center';
  D.body.appendChild(t);
  setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
}

function activatePlan(planId, opts){
  var id = normalizePlanId(planId);
  var tier = PLANS[id];
  var o = opts || {};
  var body = {
    plan: id,
    currency: o.currency || 'usd',
    note: o.note || ('Instant plan activation: ' + tier.label)
  };
  /* Immediately apply locally so the UI reflects the plan right away */
  applyLocalPlan(id);
  return authHeadersAsync().then(function(headers){
    return fetch('/api/plan', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    }).then(function(res){
      return res.json().catch(function(){ return { ok: true, plan: id }; });
    }).catch(function(){
      return { ok: true, plan: id, mock: true, billingEnabled: false };
    });
  }).then(function(data){
    if (!o.silent){
      showActivatedBanner(tier);
      notify('Plan activated! ' + tier.label + ' (' + tier.limitLabel + ')');
    }
    return Object.assign({ ok: true, plan: id, tier: tier, billingEnabled: false }, data || {});
  });
}

function ensureModal(){
  var m = D.getElementById('ggPaywallModal');
  if (m) return m;
  m = D.createElement('div');
  m.className = 'modal-backdrop';
  m.id = 'ggPaywallModal';
  m.onclick = function(e){ if (e.target === m){ if (W.closeModal) W.closeModal('ggPaywallModal'); else m.classList.remove('open'); } };
  m.innerHTML = '<div class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="ggPwTitle"></div>';
  D.body.appendChild(m);
  return m;
}

function showLocked(feature, requiredTier, reason){
  var m = ensureModal();
  var box = m.querySelector('.modal');
  if (!box) return m;
  var cur = normalizePlanId((readLocalSession() || {}).plan || 'free');
  var rec = normalizePlanId(requiredTier || 'unlimited');
  var cards = PLAN_ORDER.map(function(pid){
    var p = PLANS[pid];
    var isCur = pid === cur;
    var isRec = pid === rec;
    return '<div class="price-card' + (isRec ? ' featured' : '') + '" style="padding:18px 16px;text-align:left">' +
      '<span class="plan">' + esc(p.label) + (isCur ? ' (Current)' : '') + '</span>' +
      '<div class="amount" style="font-size:28px;margin:8px 0 2px">' + esc(p.usd) + '</div>' +
      '<div class="per" style="margin-bottom:10px">' + esc(p.limitLabel) + '</div>' +
      '<ul style="margin-bottom:14px">' + p.bullets.map(function(b){ return '<li style="font-size:13px;padding:5px 0 5px 18px">' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '<button type="button" class="btn ' + (isRec ? 'btn-light' : 'btn-solid') + ' btn-full" data-pick-plan="' + esc(pid) + '">' +
        (isCur ? 'Active' : (pid === 'free' ? 'Switch to Free' : 'Pay / Activate ' + esc(p.label))) +
      '</button>' +
    '</div>';
  }).join('');

  box.innerHTML =
    '<button class="close" aria-label="Close" id="ggPwClose">&times;</button>' +
    '<span class="eyebrow" style="display:block;margin-bottom:6px">Choose your plan</span>' +
    '<h3 id="ggPwTitle">' + esc(feature ? feature + ' \u2014 Choose a plan' : 'Choose your plan') + '</h3>' +
    '<p class="sub">' + esc(reason || 'Pick any plan below to activate it immediately. No card or charge is required.') + '</p>' +
    '<div class="price-grid" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-top:12px">' + cards + '</div>' +
    '<p class="alt" style="margin-top:14px;font-size:12.5px">Mock activation enabled &mdash; clicking Pay / Activate immediately unlocks your chosen plan without charging.</p>';

  var cb = D.getElementById('ggPwClose');
  if (cb) cb.onclick = function(){ if (W.closeModal) W.closeModal('ggPaywallModal'); else m.classList.remove('open'); };
  box.querySelectorAll('[data-pick-plan]').forEach(function(btn){
    btn.onclick = function(){
      var pid = btn.getAttribute('data-pick-plan');
      activatePlan(pid, { note: feature ? ('Selected for: ' + feature) : 'Plan selector' });
    };
  });
  if (typeof W.openModal === 'function') W.openModal('ggPaywallModal');
  else { m.classList.add('open'); D.body.style.overflow = 'hidden'; }
  return m;
}

W.ggPaywall = {
  plans: PLANS,
  order: PLAN_ORDER,
  mode: PAYWALL_MODE,
  billingEnabled: BILLING_ENABLED,
  isPreview: isPreview,
  normalizePlanId: normalizePlanId,
  getTierInfo: getTierInfo,
  dailyLimitFor: dailyLimitFor,
  showLocked: showLocked,
  activatePlan: activatePlan,
  requestPreviewUpgrade: activatePlan
};
})();
