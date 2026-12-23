/* gg-analytics.js - v44.11 (1 Dec 2026, task A8). THE ONE PLACE that switches on the view counter (Vercel Web Analytics).
   Every page loads this small file; nothing else on the site knows about the counter.

   What it does: on the LIVE site, and only there, it adds Vercel's own counting script (SRC below) to the page.
   Where it does nothing at all (no tag, no request):
     - on localhost, 127.0.0.1, a file opened from the disk, a home / office network address;
     - on any address that is not https (the test servers are http);
     - in an automated browser (the tests);
     - on a Vercel PREVIEW address (a branch address "...-git-<branch>-..." or the address of one single upload).
   LIVE_HOSTS: if the owner writes the live address(es) here, ONLY those addresses count, whatever the rule below says.
   It is empty today because the live address is not written anywhere in the project files.

   What Vercel records for a page view (Vercel's documentation, read on 1 Dec 2026): the page address, the address the visitor
   came from (host only), the country, the kind of device, the operating system and the browser. No name, no account, no email,
   nothing the visitor typed. By Vercel's description it sets no cookie.
   One extra care taken HERE: before a view is sent, everything after "?" in the address is removed except the product id
   ("id") and the Vishay number ("v"), and the part after "#" is removed, so the words a visitor searched for are never sent.

   To switch the counter off: empty this file, or take its <script> tag out of the pages.
   Note for the owner: Web Analytics must also be switched on for the project in the Vercel dashboard (Analytics tab). The
   dashboard then shows the address of the script; if it is not the SRC below, write that address here. */
(function(W){
'use strict';
var SRC = '/_vercel/insights/script.js';
var LIVE_HOSTS = [];                       /* for example ['kosh.example.org'] - lower case, no "https://", no "/" */
var KEEP = ['id', 'v'];                    /* the only query words that stay in the address that is counted */

function isLocal(h){
  return !h || h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || h === '0.0.0.0' ||
         /(\.localhost|\.local|\.test|\.internal)$/.test(h) ||
         /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
}
function isPreview(h){                     /* a Vercel branch address, or the address of one single upload */
  return /\.vercel\.app$/.test(h) && (/-git-/.test(h) || /-[a-z0-9]{9}-[a-z0-9-]+\.vercel\.app$/.test(h));
}
/* may the counter run at this address? loc = { protocol, hostname }, nav = { webdriver } */
function allowed(loc, nav){
  if (!loc || loc.protocol !== 'https:') return false;
  var h = String(loc.hostname || '').toLowerCase();
  if (isLocal(h)) return false;
  if (nav && nav.webdriver) return false;
  if (LIVE_HOSTS.length) return LIVE_HOSTS.indexOf(h) > -1;
  return !isPreview(h);
}
/* the address that is counted: the search words taken out */
function cleanUrl(url){
  try {
    var u = new URL(url), keep = [];
    KEEP.forEach(function(k){ var x = u.searchParams.get(k); if (x != null && /^[\w.-]{1,60}$/.test(x)) keep.push(k + '=' + encodeURIComponent(x)); });
    u.search = keep.length ? '?' + keep.join('&') : ''; u.hash = '';
    return u.toString();
  } catch(e){ return url; }
}
var on = false;
try {
  if (W.document && allowed(W.location, W.navigator)){
    W.va = W.va || function(){ (W.vaq = W.vaq || []).push(arguments); };
    W.va('beforeSend', function(ev){ if (ev && ev.url) ev.url = cleanUrl(ev.url); return ev; });
    var s = W.document.createElement('script');
    s.defer = true; s.src = SRC; s.setAttribute('data-gg', 'analytics');
    W.document.head.appendChild(s);
    on = true;
  }
} catch(e){}
W.ggAnalytics = { on:on, src:SRC, allowed:allowed, cleanUrl:cleanUrl, hosts:LIVE_HOSTS.slice() };
})(typeof window !== 'undefined' ? window : globalThis);
