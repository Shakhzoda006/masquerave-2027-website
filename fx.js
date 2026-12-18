/* =========================================================
   MASQUERAVE 2027 — fx.js   (load AFTER app.js)
   clock + countdown · 128 BPM beat while sound is on ·
   pink/mint split on big type · auto-glitch uploads ·
   glitch bar that follows the cursor · heading reveal ·
   headings glitch under the mouse · fit-to-screen hero title
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const calm = () => body.classList.contains('unmasked');
  const covered = () => document.documentElement.classList.contains('framed'); // another page is open on top
  const pad = n => String(n).padStart(2, '0');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  document.documentElement.classList.add('fx');

  /* ---------- 1. Korea time + countdown to doors (18:00) ---------- */
  const DOORS = Date.parse('2027-05-01T18:00:00+09:00');
  const clocks = $$('[data-clock]'), counts = $$('[data-countdown]');
  function tick() {
    const now = Date.now();
    const k = new Date(now + 9 * 3600e3); // shift to UTC+9, read UTC fields
    const time = `${pad(k.getUTCHours())}:${pad(k.getUTCMinutes())}:${pad(k.getUTCSeconds())} KST`;
    let d = DOORS - now, left = 'DOORS OPEN';
    if (d > 0) {
      const D = Math.floor(d / 864e5); d %= 864e5;
      const H = Math.floor(d / 36e5); d %= 36e5;
      const M = Math.floor(d / 6e4);
      const S = Math.floor((d % 6e4) / 1e3);
      left = `${D}D ${pad(H)}:${pad(M)}:${pad(S)}`;
    }
    clocks.forEach(el => { el.textContent = time; });
    counts.forEach(el => { el.textContent = left; });
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- 2. Beat: 128 BPM kick + hat while sound is on ---------- */
  const BPM = 128, BEAT = 60 / BPM;
  let audio = { ctx: null, master: null, noise: null, on: false, origin: 0, next: 0, step: 0, timer: 0 };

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
    if (!ctx || !audio.on || ctx.state !== 'running') return;
    if (audio.next < ctx.currentTime - 0.05) { audio.origin = audio.next = ctx.currentTime + 0.05; audio.step = 0; }
    while (audio.next < ctx.currentTime + 0.12) {
      if (audio.step % 2 === 0) kick(audio.next); else hat(audio.next);
      audio.next += BEAT / 2;
      audio.step++;
    }
  }
  // tells the SOUND button that the beat can really be heard (also on the page shown in the frame, see shell.js)
  function announce() {
    if (!audio.on || audio.ctx.state !== 'running') return;
    [document, ...$$('.page-frame').map(f => f.contentDocument)].forEach(d => d && d.dispatchEvent(new CustomEvent('msq:audible')));
  }
  function play() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!audio.ctx) {
        audio.ctx = new AC();
        audio.ctx.addEventListener('statechange', announce);
      }
      const ctx = audio.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      if (audio.on) return announce(); // already playing: keep the rhythm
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
      announce();
    } catch (err) { audio.on = false; }
  }
  function stop() { audio.on = false; clearInterval(audio.timer); }

  // a page opened in the frame uses the beat of the page under it, so the music never restarts
  let under = null;
  try { if (parent !== window) under = parent.MSQ_BEAT || null; } catch (e) {}
  const beat = window.MSQ_BEAT = under || { audio, play, stop };
  if (under) audio = under.audio;
  const startBeat = () => { if (!reduced && !calm()) beat.play(); };
  const stopBeat = () => beat.stop();

  // app.js announces sound / mask changes; the beat just follows them
  document.addEventListener('msq:sound', e => (e.detail ? startBeat() : stopBeat()));
  document.addEventListener('msq:mask', e => { if (!e.detail) stopBeat(); });
  if (body.dataset.audio === 'on') startBeat();

  // browsers only allow audio after a click/tap/key — resume then
  ['pointerdown', 'pointerup', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => {
    if (audio.on && audio.ctx && audio.ctx.state !== 'running') {
      audio.ctx.resume().then(() => { audio.origin = audio.next = audio.ctx.currentTime + 0.05; audio.step = 0; }).catch(() => {});
    }
  }, { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!audio.ctx || under) return; // the page under the frame takes care of it
    if (document.hidden) audio.ctx.suspend(); else if (audio.on) audio.ctx.resume();
  });

  /* ---------- 3. Pink/mint split: cursor speed + scroll speed + the beat ---------- */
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
    if (lastX !== null) energy = Math.min(60, energy + Math.hypot(e.clientX - lastX, e.clientY - lastY) * 0.05);
    lastX = e.clientX; lastY = e.clientY;
  }, { passive: true });
  addEventListener('scroll', () => {
    energy = Math.min(60, energy + Math.abs(scrollY - lastScroll) * 0.04);
    lastScroll = scrollY;
  }, { passive: true });

  const frame = ms => {
    requestAnimationFrame(frame);
    if (document.hidden || covered()) return;
    energy *= 0.9;
    let split = 0;
    if (!reduced && !calm()) {
      const playing = audio.on && audio.ctx && audio.ctx.state === 'running';
      const t = playing ? audio.ctx.currentTime - audio.origin : ms / 1000;
      const phase = (((t % BEAT) + BEAT) % BEAT) / BEAT;
      const kickAmt = Math.pow(1 - phase, 6) * (playing ? 7 : 2);
      split = Math.min(18, energy * 0.35 + kickAmt);
    }
    if (Math.abs(split - lastSplit) < 0.2) return;
    lastSplit = split;
    const v = split.toFixed(1) + 'px';
    visible.forEach(el => el.style.setProperty('--split', v));
  };
  requestAnimationFrame(frame);

  /* ---------- 4. Auto-glitch uploads: poster colors + glitch over the eye line ---------- */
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
        for (let i = 0; i < d.length; i += 4) {
          let l = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          l = Math.min(1, Math.max(0, (l - 0.5) * 1.5 + 0.55));
          const n = (Math.random() - 0.5) * 36;
          d[i] = tone[0] * l + n; d[i + 1] = tone[1] * l + n; d[i + 2] = tone[2] * l + n;
        }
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

  /* ---------- 6. Heading reveal ---------- */
  const reveals = $$('[data-reveal]');
  if (!reduced && 'IntersectionObserver' in window) {
    const rev = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); }
    }), { threshold: 0.2 });
    reveals.forEach(el => rev.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  /* ---------- 7. Big headings: one short glitch when the mouse lands on the letters ----------
     The word is cut into horizontal strips that slip sideways and snap back, most of all along
     its eye line, the same cut the headliners wear. Night theme only. */
  const CUTS = [-25, 22, 34, 41, 47, 55, 62, 78, 125]; // strip edges, % of the word's height
  const GLITCH_MS = 420;
  function sliceHeading(word) {
    if (reduced || calm() || word.classList.contains('cut')) return;
    const text = word.textContent, box = document.createElement('span');
    box.className = 'strips';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < CUTS.length - 1; i++) {
      const strip = document.createElement('span');
      strip.textContent = text;
      strip.style.clipPath = `inset(${CUTS[i]}% -60% ${100 - CUTS[i + 1]}%)`;
      const eyes = i > 0 && i < CUTS.length - 2, reach = eyes ? 0.42 : 0.07;
      const side = i % 2 ? 1 : -1;
      const steps = [1, -0.6, 0.75, -0.3, 0.12, 0].map(k => ({
        transform: `translateX(${(side * k * reach * (0.45 + Math.random() * 0.55)).toFixed(3)}em)`, easing: 'steps(1,end)'
      }));
      box.append(strip);
      strip.animate(steps, { duration: GLITCH_MS, fill: 'forwards' });
    }
    ['var(--pink)', 'var(--green)'].forEach((c, i) => { // the thin bright lines that cross the eyes
      const line = document.createElement('i');
      line.style.cssText = `top:${i ? 61 : 40}%;background:${c}`;
      box.append(line);
      line.animate([
        { transform: `translateX(${i ? 9 : -7}%)`, opacity: 1 },
        { transform: `translateX(${i ? -4 : 5}%)`, opacity: 1 },
        { opacity: 0 }
      ], { duration: GLITCH_MS * 0.7, easing: 'steps(3)', fill: 'forwards' });
    });
    word.append(box);
    word.classList.add('cut');
    setTimeout(() => { box.remove(); word.classList.remove('cut'); }, GLITCH_MS);
  }
  $$('.sec-title').forEach(h => {
    const word = document.createElement('span'); // the letters only, not the empty space beside them
    word.className = 'word';
    word.append(...h.childNodes);
    h.append(word);
    word.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sliceHeading(word); });
  });

  /* ---------- 8. Fit the hero title to the screen (never cut off) ---------- */
  const hero = $('.hero-title');
  const fitHero = () => {
    if (!hero) return;
    hero.style.fontSize = '';
    const avail = hero.clientWidth, need = hero.scrollWidth;
    if (avail && need > avail) {
      hero.style.fontSize = (parseFloat(getComputedStyle(hero).fontSize) * (avail / need) * 0.97).toFixed(1) + 'px';
    }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);
  addEventListener('load', fitHero);
  let fitTimer;
  addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitHero, 150); });

  /* ---------- 9. Never allow sideways scrolling ---------- */
  addEventListener('scroll', () => { if (scrollX !== 0) scrollTo(0, scrollY); }, { passive: true });
})();
