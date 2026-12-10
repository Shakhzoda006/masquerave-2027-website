/* =========================================================
   MASQUERAVE 2027 — mood.js
   The "Night Protocol" HUD layer. Load it AFTER app.js.
   It never touches app.js logic — only adds atmosphere:
   boot log · KST clock · doors countdown · jittering meters ·
   section counter · heading reveal · oscilloscope · screen tears
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const calm = () => body.classList.contains('unmasked');
  const pad = n => String(n).padStart(2, '0');
  document.documentElement.classList.add('mood');

  /* 1. Boot log on the entry gate (Chrono-style loader) */
  const log = $('#gateLog');
  const LINES = [
    '> uplink: nami island [37.79N 127.52E] ... ok',
    '> scrambling identities ... ok',
    '> loading 3 stages / 9 sets ... ok',
    '> locking kick drum to 140 bpm ... ok',
    '> faces detected: 1 (yours)',
    '> a mask is required to continue'
  ];
  if (log) {
    let li = 0;
    const nextLine = () => {
      if (li >= LINES.length || !log.isConnected) return;
      const row = document.createElement('div');
      const text = LINES[li++];
      log.appendChild(row);
      if (reduced) { row.textContent = text; nextLine(); return; }
      let ci = 0;
      const typeChar = () => {
        if (!log.isConnected) return;
        row.textContent = text.slice(0, ++ci);
        if (ci < text.length) setTimeout(typeChar, 8 + Math.random() * 16);
        else setTimeout(nextLine, 140 + Math.random() * 260);
      };
      typeChar();
    };
    setTimeout(nextLine, 300);
  }

  /* 2. Live Korea time + countdown to doors (works from any timezone) */
  const DOORS = Date.parse('2027-05-01T20:00:00+09:00');
  const clocks = $$('[data-clock]'), dates = $$('[data-date]'), counts = $$('[data-countdown]');
  function tick() {
    const now = Date.now();
    const k = new Date(now + 9 * 3600e3); // shift to UTC+9, then read UTC fields
    const time = `${pad(k.getUTCHours())}:${pad(k.getUTCMinutes())}:${pad(k.getUTCSeconds())} KST`;
    const date = `${k.getUTCFullYear()}.${pad(k.getUTCMonth() + 1)}.${pad(k.getUTCDate())}`;
    let d = DOORS - now, left = 'DOORS OPEN';
    if (d > 0) {
      const D = Math.floor(d / 864e5); d %= 864e5;
      const H = Math.floor(d / 36e5); d %= 36e5;
      const M = Math.floor(d / 6e4);
      const S = Math.floor((d % 6e4) / 1e3);
      left = `${D}D ${pad(H)}:${pad(M)}:${pad(S)}`;
    }
    clocks.forEach(el => { el.textContent = time; });
    dates.forEach(el => { el.textContent = date; });
    counts.forEach(el => { el.textContent = left; });
  }
  tick();
  setInterval(tick, 1000);

  /* 3. Meters that never sit still */
  $$('[data-meter]').forEach(el => {
    const base = Number(el.dataset.meter);
    const jitter = () => {
      const v = (reduced || calm()) ? base
        : Math.max(0, Math.min(100, base + Math.round((Math.random() - .5) * 8)));
      el.textContent = v + '%';
      setTimeout(jitter, 700 + Math.random() * 1400);
    };
    jitter();
  });

  /* 4. Section counter in the right rail + heading reveal */
  const secNow = $('#secNow');
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting && secNow) secNow.textContent = e.target.dataset.sec;
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-sec]').forEach(s => spy.observe(s));

    if (reduced) reveals.forEach(el => el.classList.add('in'));
    else {
      const rev = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); }
      }), { threshold: .2 });
      reveals.forEach(el => rev.observe(el));
    }
  } else reveals.forEach(el => el.classList.add('in'));

  /* 5. Oscilloscope behind the hero title — kicks at 140 BPM, swells near the cursor */
  const cv = $('#scope');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const BEAT = 60 / 140;
    let W = 0, H = 0, mx = .5, onScreen = true;

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = ms => {
      const t = ms / 1000, still = reduced || calm();
      const kick = still ? 0 : Math.pow(1 - (t % BEAT) / BEAT, 5);
      const amp = H * .42 * (still ? .08 : .14 + kick * .86);
      ctx.clearRect(0, 0, W, H);
      [['rgba(255,43,28,.85)', 1.6, 0], ['rgba(232,228,218,.22)', 1, 1.7]].forEach(([col, lw, off]) => {
        ctx.beginPath();
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        for (let x = 0; x <= W; x += 3) {
          const u = x / W;
          const near = Math.exp(-(((u - mx) * 3.2) ** 2));
          let y = Math.sin(u * 38 + t * 5 + off) * .55 + Math.sin(u * 113 - t * 9) * .3;
          if (!still) y += (Math.random() - .5) * kick * 1.2;
          y *= amp * (.35 + near * .65);
          if (x === 0) ctx.moveTo(x, H / 2 + y); else ctx.lineTo(x, H / 2 + y);
        }
        ctx.stroke();
      });
    };

    fit();
    addEventListener('resize', () => { fit(); if (reduced) frame(0); });

    if (reduced) frame(0);
    else {
      addEventListener('pointermove', e => { mx = e.clientX / innerWidth; }, { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(cv);
      }
      const loop = ms => {
        requestAnimationFrame(loop);
        if (onScreen && !document.hidden && !body.classList.contains('locked')) frame(ms);
      };
      requestAnimationFrame(loop);
    }
  }

  /* 6. Screen tears — a thin strip of the page inverts for a split second */
  const tear = $('#tear');
  if (tear && !reduced) {
    const rip = () => {
      if (!document.hidden && !calm() && !body.classList.contains('locked')) {
        tear.style.top = (Math.random() * 92) + 'vh';
        tear.style.height = (4 + Math.random() * 36) + 'px';
        tear.classList.add('on');
        setTimeout(() => tear.classList.remove('on'), 90 + Math.random() * 90);
      }
      setTimeout(rip, 3500 + Math.random() * 6000);
    };
    setTimeout(rip, 4000);
  }
})();
