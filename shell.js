/* =========================================================
   MASQUERAVE 2027 — shell.js   (load LAST)
   Keeps the beat playing from page to page.
   Browsers mute every newly opened page until the first click, so while the
   sound is on the next page opens in a full-screen frame on top of this one,
   and the first page keeps playing underneath. The address bar, Back and
   refresh work as usual. With the sound off, links are ordinary links.
   ========================================================= */
(() => {
  if (!/^http/.test(location.protocol)) return; // opened as a file: ordinary links
  const PAGES = /\/(index\.html|gallery\.html|product\.html)?$/;
  const keyOf = u => u.pathname.replace(/\/$/, '/index.html') + u.search; // a page, without its #part
  const jump = (win, hash, y) => {
    let el = null;
    try { el = hash.length > 1 && win.document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) {}
    if (y == null && el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    else win.scrollTo({ top: y || 0, behavior: 'instant' });
  };

  let host = null;
  try { if (parent !== window) host = parent.MSQ_SHELL || null; } catch (e) {}
  const beatOn = () => !!(window.MSQ_BEAT && window.MSQ_BEAT.audio.on);

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || !PAGES.test(url.pathname)) return;
    if (host) { e.preventDefault(); host.go(url); }
    else if (keyOf(url) !== home && beatOn()) { e.preventDefault(); go(url); }
  });

  const home = keyOf(location);
  if (host) { host.ready(window); return; }

  /* ---------- the first page: holds the frame and the sound ---------- */
  const root = document.documentElement;
  const title = document.title;
  let frame = null, next = null, shown = home, homeY = 0; // next = a page that is still loading
  const drop = f => { if (f) f.remove(); };

  function open(url, y) {
    drop(next);
    const f = next = document.createElement('iframe');
    f.className = 'page-frame';
    f.title = 'MASQUERAVE 2027';
    f.y = y; f.hash = url.hash;
    f.addEventListener('load', () => {
      reveal(f); // in case the page never says it is ready
      if (f === frame && Math.abs(f.contentWindow.scrollY - f.at) < 2) place(f); // photos above may have moved it
    });
    f.src = url.href;
    document.body.append(f);
    shown = keyOf(url);
  }
  const place = f => { if (f.y != null || f.hash) jump(f.contentWindow, f.hash, f.y); f.at = f.contentWindow.scrollY; };
  function reveal(f) {
    if (f !== next) return;
    if (!frame) homeY = scrollY;
    drop(frame);
    frame = f; next = null;
    f.classList.add('on');
    root.classList.add('framed');
    const hero = document.getElementById('top');
    if (hero) hero.dispatchEvent(new Event('pointerleave')); // the title stops tearing while it is covered
    document.title = f.contentDocument.title;
    place(f);
    f.contentWindow.focus();
  }
  function close(hash, y) {
    drop(next); drop(frame);
    frame = next = null;
    shown = home;
    root.classList.remove('framed');
    document.title = title;
    document.dispatchEvent(new CustomEvent('msq:return')); // app.js picks up what changed meanwhile
    jump(window, hash, y);
  }
  function show(url, y) {
    const key = keyOf(url);
    if (key === home) { if (frame || next) close(url.hash, y); }
    else if (key !== shown) open(url, y);
    else if (frame) jump(frame.contentWindow, url.hash, y);
  }
  function go(url) {
    // remember how far down this page was, for Back
    const y = frame ? frame.contentWindow.scrollY : scrollY;
    history.replaceState({ ...history.state, y }, '');
    if (url.href !== location.href) history.pushState({}, '', url.href);
    show(url);
  }
  addEventListener('popstate', e => {
    const back = e.state && e.state.y;
    show(new URL(location.href), back == null && !location.hash && keyOf(location) === home ? homeY : back);
  });

  window.MSQ_SHELL = { go, ready: win => { if (next && next.contentWindow === win) reveal(next); } };
})();
