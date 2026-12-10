/* =========================================================
   MASQUERAVE 2027 — fx.js
   Load AFTER app.js. Adds interactions on top of app.js
   without touching its logic:
   1 gate boot log            6 auto-glitch uploads
   2 KST clock + doors count  7 glitch band follows the cursor
   3 128 BPM beat (sound on)  8 entry checklist
   4 pink/mint split          9 heading reveal
   5 my-night planner
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const calm = () => body.classList.contains('unmasked');
  const pad = n => String(n).padStart(2, '0');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  document.documentElement.classList.add('fx');

  /* ---------- 1. Boot log on the gate ---------- */
  const log = $('#gateLog');
  const LINES = [
    '> MASQUERAVE 2027 — NAMI ISLAND',
    '> SAT 05.01.2027 · DOORS 18:00 · 19+',
    '> loading 3 stages / 9 sets ... ok',
    '> scrambling identities ... ok',
    '> faces detected: 1 (yours)',
    '> put your mask on to enter'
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
        if (ci < text.length) setTimeout(typeChar, 10 + Math.random() * 16);
        else setTimeout(nextLine, 120 + Math.random() * 220);
      };
      typeChar();
    };
    setTimeout(nextLine, 250);
  }

  /* ---------- 2. Korea time + countdown to doors (18:00) ---------- */
  const DOORS = Date.parse('2027-05-01T18:00:00+09:00');
  const clocks = $$('[data-clock]'), dates = $$('[data-date]'), counts = $$('[data-countdown]');
  function tick() {
    const now = Date.now();
    const k = new Date(now + 9 * 3600e3); // shift to UTC+9, read UTC fields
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

  /* ---------- 3. Beat engine: SOUND ON = a quiet 128 BPM kick + hat ---------- */
  const BPM = 128, BEAT = 60 / BPM;
  const audio = { ctx: null, master: null, noise: null, on: false, origin: 0, next: 0, step: 0, timer: 0 };

  function kick(t) {
    const ctx = audio.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(audio.master);
    o.start(t); o.stop(t + 0.36);
  }
  function hat(t) {
    const ctx = audio.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = audio.noise;
    f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(f).connect(g).connect(audio.master);
    src.start(t); src.stop(t + 0.06);
  }
  function schedule() {
    const ctx = audio.ctx;
    if (!ctx || !audio.on) return;
    if (audio.next < ctx.currentTime - 0.05) { audio.origin = audio.next = ctx.currentTime + 0.05; audio.step = 0; }
    while (audio.next < ctx.currentTime + 0.12) {
      if (audio.step % 2 === 0) kick(audio.next); else hat(audio.next); // kick on the beat, hat on the off-beat
      audio.next += BEAT / 2;
      audio.step++;
    }
  }
  function startBeat() {
    if (reduced) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = audio.ctx || new AC();
      const ctx = audio.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      if (!audio.master) {
        audio.master = ctx.createGain();
        audio.master.gain.value = 0.2;
        audio.master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 0.1);
        audio.noise = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = audio.noise.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      audio.on = true;
      audio.origin = audio.next = ctx.currentTime + 0.05;
      audio.step = 0;
      clearInterval(audio.timer);
      audio.timer = setInterval(schedule, 25);
    } catch (err) { audio.on = false; }
  }
  function stopBeat() { audio.on = false; clearInterval(audio.timer); }
  const soundIsOn = () => !!$('[data-sound].on');
  // app.js toggles the .on class first; this listener runs right after it
  $$('[data-sound]').forEach(b => b.addEventListener('click', () => (soundIsOn() && !calm() ? startBeat() : stopBeat())));
  $('#unmaskBtn')?.addEventListener('click', stopBeat);
  $('#remaskBtn')?.addEventListener('click', () => { if (soundIsOn()) startBeat(); });
  document.addEventListener('visibilitychange', () => {
    if (!audio.ctx) return;
    if (document.hidden) audio.ctx.suspend(); else if (audio.on) audio.ctx.resume();
  });

  /* ---------- 4. Pink/mint split: cursor speed + scroll speed + the beat ---------- */
  const rgbEls = $$('[data-rgb]');
  const visible = new Set();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
    }));
    rgbEls.forEach(el => io.observe(el));
  } else rgbEls.forEach(el => visible.add(el));

  let energy = 0, lastX = null, lastY = null, lastScroll = scrollY, lastSplit = -1;
  addEventListener('pointermove', e => {
    if (lastX !== null) energy = Math.min(60, energy + Math.hypot(e.clientX - lastX, e.clientY - lastY) * 0.06);
    lastX = e.clientX; lastY = e.clientY;
  }, { passive: true });
  addEventListener('scroll', () => {
    energy = Math.min(60, energy + Math.abs(scrollY - lastScroll) * 0.04);
    lastScroll = scrollY;
  }, { passive: true });

  const frame = ms => {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    energy *= 0.9;
    let split = 0;
    if (!reduced && !calm()) {
      const t = audio.on && audio.ctx ? audio.ctx.currentTime - audio.origin : ms / 1000;
      const phase = (((t % BEAT) + BEAT) % BEAT) / BEAT;
      const kickAmt = Math.pow(1 - phase, 6) * (audio.on ? 7 : 2.5);
      split = Math.min(22, energy * 0.4 + kickAmt);
    }
    if (Math.abs(split - lastSplit) < 0.2) return;
    lastSplit = split;
    const v = split.toFixed(1) + 'px';
    visible.forEach(el => el.style.setProperty('--split', v));
  };
  requestAnimationFrame(frame);

  /* ---------- 5. My night: pick sets, catch clashes, remember them ---------- */
  const ttBody = $('#ttBody'), mnList = $('#mnList'), mnCount = $('#mnCount'), mnHint = $('#mnHint');
  if (ttBody && mnList) {
    const KEY = 'msq-mynight';
    let picks = new Set();
    try { picks = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (err) {}
    const sets = $$('.set', ttBody).map(el => {
      const stage = el.closest('.tt-col').dataset.stage;
      const nameNode = $('.set-name', el).firstChild;
      return {
        el, stage,
        key: `${stage}|${el.dataset.s}`,
        s: Number(el.dataset.s), e: Number(el.dataset.e),
        time: $('.set-time', el).textContent.trim(),
        name: nameNode ? nameNode.textContent.trim() : ''
      };
    });
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...picks])); } catch (err) {} };
    const render = () => {
      const chosen = sets.filter(x => picks.has(x.key)).sort((a, b) => a.s - b.s);
      const clash = new Set();
      chosen.forEach((a, i) => chosen.slice(i + 1).forEach(b => {
        if (a.s < b.e && b.s < a.e) { clash.add(a.key); clash.add(b.key); }
      }));
      const unmasked = ttBody.classList.contains('unmasked');
      sets.forEach(x => {
        const on = picks.has(x.key);
        x.el.classList.toggle('picked', on);
        x.el.classList.toggle('clash', clash.has(x.key));
        x.el.setAttribute('aria-pressed', String(on));
      });
      mnCount.textContent = `${chosen.length} ${chosen.length === 1 ? 'SET' : 'SETS'}`;
      mnList.innerHTML = chosen.map(x => `
        <li class="mn-item st-${x.stage}${clash.has(x.key) ? ' is-clash' : ''}">
          <span class="mn-time">${x.time}</span>
          <span class="mn-name">${unmasked ? x.name : 'MASKED ARTIST'}</span>
          <span class="mn-stage">${x.stage.toUpperCase()} STAGE</span>
          ${clash.has(x.key) ? '<span class="tag tag-y">CLASH</span>' : '<span></span>'}
        </li>`).join('');
      mnHint.textContent = !chosen.length
        ? 'Click any set in the grid to add it. Clashes light up yellow.'
        : clash.size
          ? 'You can’t be at two stages at once — drop one of the yellow sets.'
          : 'No clashes. Your night is saved in this browser.';
    };
    sets.forEach(x => {
      x.el.setAttribute('role', 'button');
      const toggle = () => { picks.has(x.key) ? picks.delete(x.key) : picks.add(x.key); save(); render(); };
      x.el.addEventListener('click', toggle);
      x.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    $('#mnClear')?.addEventListener('click', () => { picks.clear(); save(); render(); });
    $('#namesBtn')?.addEventListener('click', () => setTimeout(render, 0));
    render();
  }

  /* ---------- 6. Auto-glitch uploads: poster colors + glitch over the eye line ---------- */
  const upFile = $('#upFile'), autoMask = $('#autoMask');
  const TONES = [[234, 67, 208], [153, 51, 255], [134, 240, 96], [79, 153, 255], [115, 239, 235]];
  function glitchMask(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * k));
        const h = Math.max(1, Math.round(img.naturalHeight * k));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        const data = g.getImageData(0, 0, w, h), d = data.data;
        const tone = pick(TONES);
        // black-to-color: shadows stay black, highlights take one palette color
        for (let i = 0; i < d.length; i += 4) {
          let l = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          l = Math.min(1, Math.max(0, (l - 0.5) * 1.5 + 0.55));
          const n = (Math.random() - 0.5) * 36;
          d[i] = tone[0] * l + n; d[i + 1] = tone[1] * l + n; d[i + 2] = tone[2] * l + n;
        }
        // glitch stripes across the usual eye line (~29–46% from the top)
        const y0 = Math.round(h * 0.29), y1 = Math.round(h * 0.46);
        for (let y = y0; y < y1;) {
          const bh = 2 + Math.floor(Math.random() * 6);
          const xa = Math.floor(w * Math.random() * 0.1);
          const xb = Math.ceil(w * (0.9 + Math.random() * 0.1));
          let col;
          if (Math.random() < 0.45) col = pick(TONES);
          else { const si = (y * w + Math.floor(Math.random() * w)) * 4; col = [d[si], d[si + 1], d[si + 2]]; }
          for (let yy = y; yy < Math.min(y1, y + bh); yy++) {
            for (let x = xa; x < xb; x++) {
              const i = (yy * w + x) * 4, j = (Math.random() - 0.5) * 28;
              d[i] = col[0] + j; d[i + 1] = col[1] + j; d[i + 2] = col[2] + j;
            }
          }
          y += bh;
        }
        g.putImageData(data, 0, 0);
        c.toBlob(b => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load')); };
      img.src = url;
    });
  }
  if (upFile && window.DataTransfer) {
    // capture phase runs before app.js's listener, so app.js receives the processed photo
    document.addEventListener('change', e => {
      if (e.target !== upFile) return;
      if (upFile.dataset.fxDone) { delete upFile.dataset.fxDone; return; }
      const f = upFile.files && upFile.files[0];
      if (!f || !autoMask || !autoMask.checked) return;
      e.stopImmediatePropagation();
      const pass = file => {
        const dt = new DataTransfer();
        dt.items.add(file);
        upFile.files = dt.files;
        upFile.dataset.fxDone = '1';
        upFile.dispatchEvent(new Event('change', { bubbles: true }));
      };
      glitchMask(f)
        .then(blob => pass(new File([blob], 'masked.jpg', { type: 'image/jpeg' })))
        .catch(() => pass(f));
    }, true);
  }

  /* ---------- 7. The glitch bar on Guess Who follows your cursor ---------- */
  $$('.teaser-img').forEach(box => {
    box.addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect();
      box.style.setProperty('--by', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
    });
    box.addEventListener('pointerleave', () => box.style.removeProperty('--by'));
  });

  /* ---------- 8. Entry checklist ---------- */
  const chks = $$('#checklist .chk'), chkStatus = $('#chkStatus');
  if (chks.length && chkStatus) {
    const sync = () => {
      const n = chks.filter(b => b.getAttribute('aria-pressed') === 'true').length;
      const done = n === chks.length;
      chkStatus.textContent = done ? 'ALL SET. SEE YOU ON THE ISLAND.' : `${n} / ${chks.length} — NOT READY YET`;
      chkStatus.classList.toggle('done', done);
    };
    chks.forEach(b => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      sync();
    }));
  }

  /* ---------- 9. Heading reveal ---------- */
  const reveals = $$('[data-reveal]');
  if (!reduced && 'IntersectionObserver' in window) {
    const rev = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); }
    }), { threshold: 0.2 });
    reveals.forEach(el => rev.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));
})();

/* =========================================================
   FIX PACK — keep at the very end of fx.js
   ========================================================= */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. Show the mask follower only while a mouse is actually on the page
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') document.body.classList.add('cursor-live');
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => document.body.classList.remove('cursor-live'));

  // 2. Logo: check the actual file and decide whether it needs inverting
  const logo = document.querySelector('img[data-slot="logo"]');
  if (logo) {
    const checkLogo = () => {
      try {
        const n = 24, c = document.createElement('canvas');
        c.width = c.height = n;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(logo, 0, 0, n, n);
        const d = g.getImageData(0, 0, n, n).data;
        const lum = i => d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        const corners = [0, n - 1, n * (n - 1), n * n - 1].map(p => p * 4);
        let invert;
        if (corners.every(i => d[i + 3] > 200)) {
          invert = corners.reduce((s, i) => s + lum(i), 0) / 4 > 128;      // light background → invert
        } else {                                                            // transparent PNG → look at the mark
          let s = 0, k = 0;
          for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { s += lum(i); k++; }
          invert = k ? s / k < 128 : true;                                  // dark mark → invert
        }
        document.documentElement.classList.toggle('logo-on-dark', !invert);
      } catch (err) { /* pixels unreadable (placeholder) — keep default */ }
    };
    if (logo.complete && logo.naturalWidth) checkLogo();
    logo.addEventListener('load', checkLogo);
  }

  // 3. Fit the giant one-line words to the screen (real Elephant is much wider than the fallback)
  const fitEls = $$('.hero-title, .foot-word');
  const fitText = () => fitEls.forEach(el => {
    el.style.fontSize = '';
    const avail = el.clientWidth, need = el.scrollWidth;
    if (avail && need > avail) {
      el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * (avail / need) * 0.97).toFixed(1) + 'px';
    }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);
  addEventListener('load', fitText);
  let fitTimer;
  addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitText, 150); });

  // 4. Never allow sideways scrolling
  addEventListener('scroll', () => { if (scrollX !== 0) scrollTo(0, scrollY); }, { passive: true });
})();
