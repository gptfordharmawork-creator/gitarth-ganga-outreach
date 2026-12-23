/* ===========================================================
   GITARTH GANGA — content protection
   Makes casual copying and automated scraping of the research text
   hard. Nothing on the web can stop a determined person completely;
   this stops the easy routes: select-and-copy, right-click, save page,
   print to PDF, view-source shortcuts, drag-out, and plain-text crawlers
   (the database itself ships packed — see kosh-data.js).

   Typing in search boxes, forms and the chat is never affected.
   =========================================================== */
(function(){
  var NOTICE = '© Gitarth Ganga · Arya Yug Vishay Kosh. This research text may be read on gitarthganga.com and may not be copied or redistributed. Contact mygg@gitarthganga.com for permissions.';

  function editable(el){
    while (el && el !== document){
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable) return true;
      el = el.parentNode;
    }
    return false;
  }

  /* right-click menu */
  document.addEventListener('contextmenu', function(e){ if (!editable(e.target)) e.preventDefault(); });

  /* copy / cut anywhere outside a form control: clipboard gets the notice instead */
  ['copy','cut'].forEach(function(ev){
    document.addEventListener(ev, function(e){
      if (editable(e.target)) return;
      e.preventDefault();
      if (e.clipboardData) e.clipboardData.setData('text/plain', NOTICE);
    });
  });

  /* dragging text or images out of the page */
  document.addEventListener('dragstart', function(e){ if (!editable(e.target)) e.preventDefault(); });

  /* keyboard shortcuts: save, print, view source, select-all, dev tools */
  document.addEventListener('keydown', function(e){
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (k === 'f12' ||
        (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c' || k === 'k')) ||
        (mod && (k === 's' || k === 'u' || k === 'p')) ||
        (mod && k === 'a' && !editable(e.target)) ||
        (mod && (k === 'c' || k === 'x') && !editable(e.target))){
      e.preventDefault(); e.stopPropagation(); return false;
    }
  }, true);

  /* print: the page body is blanked by CSS (@media print), this cancels the dialog where possible */
  window.addEventListener('beforeprint', function(){ document.documentElement.classList.add('printing'); });
  window.addEventListener('afterprint',  function(){ document.documentElement.classList.remove('printing'); });

  /* headless / automated browsers: show the notice instead of the content */
  var bot = navigator.webdriver ||
            /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|python-requests|scrapy|curl|wget/i.test(navigator.userAgent);
  if (bot){
    document.addEventListener('DOMContentLoaded', function(){
      document.body.innerHTML = '<p style="font:16px/1.6 sans-serif;max-width:60ch;margin:80px auto;padding:0 20px">' + NOTICE + '</p>';
    });
  }

  /* mark the document so CSS can disable selection outside form controls */
  document.documentElement.classList.add('guarded');
})();
