/* =========================================================
   MASQUERAVE 2027 — app.js
   Shared by index.html and gallery.html. Every part checks that
   its elements exist, so the same file runs on both pages.
   MASK ON  = night theme + sound + glitch effects
   MASK OFF = light theme, calm (body.unmasked)
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const won = n => '₩' + Number(n).toLocaleString('en-US');
  const calm = () => body.classList.contains('unmasked');
  const store = {
    get: (area, k) => { try { return window[area].getItem(k); } catch (e) { return null; } },
    set: (area, k, v) => { try { window[area].setItem(k, v); } catch (e) {} }
  };
  const COLORS = ['#EA43D0', '#9933FF', '#86F060', '#4F99FF', '#73EFEB', '#F4FA3C'];

  /* ---------- 1. ASSET LOADER (real file if present, placeholder if not) ---------- */
  const SLOTS = {
    'logo':            { w: 1448, h: 1086, label: 'MR LOGO' },
    'poster':          { w: 800,  h: 1100, label: 'MAIN POSTER' },
    'map':             { w: 1623, h: 2296, label: 'FESTIVAL MAP' },
    'teaser-ladygaga': { w: 600,  h: 800,  label: 'TEASER 01' },
    'teaser-anyma':    { w: 600,  h: 800,  label: 'TEASER 02' },
    'teaser-peggygou': { w: 600,  h: 800,  label: 'TEASER 03' },
    'gallery':         { w: 600,  h: 750,  label: 'GALLERY PHOTO' },
    'merch':           { w: 800,  h: 800,  label: 'MERCH PHOTO' }
  };
  const EXTS = ['jpg', 'png', 'webp', 'jpeg'];
  const resolved = new Map();

  function placeholderSVG(slot, path) {
    const { w, h, label } = SLOTS[slot] || { w: 800, h: 600, label: slot };
    const fs = Math.round(Math.min(w, h) * 0.055);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="100%" height="100%" fill="#0C0913"/>
      <rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="#EA43D0" stroke-width="3" stroke-dasharray="14 8"/>
      <g font-family="Impact,Arial Narrow,sans-serif" text-anchor="middle" letter-spacing="3">
        <text x="50%" y="48%" fill="#EA43D0" font-size="${fs}">REPLACE ME</text>
        <text x="50%" y="56%" fill="#F5F0FF" font-size="${Math.round(fs * .62)}">${label}</text>
        <text x="50%" y="63%" fill="#73EFEB" font-size="${Math.round(fs * .45)}">${path || 'assets/' + slot + '.jpg'}</text>
      </g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function resolveSlot(slot) {
    if (resolved.has(slot)) return resolved.get(slot);
    const p = new Promise(done => {
      let i = 0;
      const exts = slot === 'logo' ? ['png', ...EXTS] : EXTS; // the logo needs transparency
      const tryNext = () => {
        if (i >= exts.length) return done({ url: placeholderSVG(slot), real: false });
        const url = `assets/${slot}.${exts[i++]}`;
        const probe = new Image();
        probe.onload = () => done({ url, real: true });
        probe.onerror = tryNext;
        probe.src = url;
      };
      tryNext();
    });
    resolved.set(slot, p);
    return p;
  }
  function hydrateSlots(root = document) {
    $$('img[data-slot]', root).forEach(img => {
      resolveSlot(img.dataset.slot).then(({ url }) => { img.src = url; });
    });
  }
  const fallback = (img, slot, path) =>
    img.addEventListener('error', () => { img.src = placeholderSVG(slot, path); }, { once: true });

  /* ---------- 2. SOUND ---------- */
  let actx = null, soundOn = false;
  // after a refresh the browser mutes the page until the first click: show that as SOUND OFF, not ON
  let audible = false;
  const waiting = () => soundOn && !audible && !$('#gate:not(.open)');
  function labelSound() {
    const on = soundOn && !waiting();
    $$('[data-sound]').forEach(b => {
      b.innerHTML = `♪ <span class="lbl">${on ? 'SOUND ON' : 'SOUND OFF'}</span>`;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  document.addEventListener('msq:audible', () => { audible = true; labelSound(); });
  function beep(freq = 220, dur = 0.08, type = 'sawtooth', gain = 0.06, slide = 0) {
    if (!soundOn || reduced) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + dur);
    } catch (err) {}
  }
  function setSound(on, quiet) {
    soundOn = on;
    body.dataset.audio = on ? 'on' : 'off';
    labelSound();
    document.dispatchEvent(new CustomEvent('msq:sound', { detail: on }));
    if (on && !quiet) { beep(220, .09, 'triangle', .08); setTimeout(() => beep(440, .14, 'triangle', .08), 80); }
  }
  let wasWaiting = false; // noted on press, because the press itself already unmutes the page
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { wasWaiting = waiting(); }, true));
  $$('[data-sound]').forEach(b => b.addEventListener('click', () => {
    setSound(wasWaiting || !soundOn);
    wasWaiting = false;
    store.set('sessionStorage', 'msq-sound', soundOn ? 'on' : 'off');
  }));

  /* ---------- 3. MASK ON / OFF (night ↔ light theme) ---------- */
  function setMask(on, quiet) {
    body.classList.toggle('unmasked', !on);
    $$('[data-mask]').forEach(b => {
      b.innerHTML = `${on ? '◐' : '○'} <span class="lbl">${on ? 'MASK ON' : 'MASK OFF'}</span>`;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    store.set('localStorage', 'msq-mask', on ? 'on' : 'off');
    document.dispatchEvent(new CustomEvent('msq:mask', { detail: on }));
    if (!quiet) {
      setSound(on, !on); // mask on → sound on · mask off → sound off
      store.set('sessionStorage', 'msq-sound', on ? 'on' : 'off');
    }
  }
  $$('[data-mask]').forEach(b => b.addEventListener('click', () => setMask(calm())));

  /* ---------- 4. OVERLAYS, TOAST, TEXT SCRAMBLE ---------- */
  function openOverlay(sel) { const o = $(sel); if (o) o.hidden = false; }
  function closeOverlays() {
    $$('.overlay').forEach(o => { o.hidden = true; });
    const mb = $('#menuBtn');
    if (mb) mb.setAttribute('aria-expanded', 'false');
    if (history.state && history.state.ticket) history.back(); // leave no extra step behind (see openTicketModal)
  }
  $$('[data-close]').forEach(b => b.addEventListener('click', closeOverlays));
  $$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOverlays(); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#gate')) closeOverlays(); });

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  const GLYPHS = '▲◆✦✕#%@&?!*01';
  function scramble(el, text) {
    if (!el) return;
    if (text) { el.dataset.orig = text; el.textContent = text; }
    if (reduced || calm() || el.dataset.scrambling) return;
    el.dataset.orig = el.dataset.orig || el.textContent;
    el.dataset.scrambling = '1';
    let step = 0;
    const id = setInterval(() => {
      const orig = el.dataset.orig;
      el.textContent = [...orig].map((c, i) => (c === ' ' || i < step) ? c : pick(GLYPHS)).join('');
      if (++step > orig.length) { clearInterval(id); el.textContent = orig; delete el.dataset.scrambling; }
    }, 26);
  }
  $$('[data-scramble]').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));

  /* ---------- 5. CURSOR TRAIL + CLICK SPARKS (night theme only) ---------- */
  const fxLayer = $('#fx');
  const WHISPERS = ['NOBODY SAW THAT', 'WHO ARE YOU?', 'NO FACES', 'MASK ON', 'ANONYMOUS', 'KEEP DANCING', 'NOT YOUR NAME'];

  function spawnPixel(x, y, s, tx, ty) {
    if (!fxLayer) return;
    const p = document.createElement('i');
    p.className = 'px';
    p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${pick(COLORS)};--tx:${tx}px;--ty:${ty}px`;
    fxLayer.appendChild(p);
    setTimeout(() => p.remove(), 620);
  }

  // pixels that fall off the cursor as it moves (the cursor itself is in styles.css)
  if (finePointer && !reduced) {
    let lastTrail = 0;
    addEventListener('pointermove', e => {
      if (calm() || e.timeStamp - lastTrail < 70) return;
      lastTrail = e.timeStamp;
      spawnPixel(e.clientX + 14, e.clientY + 14, 5, rand(-12, 12), rand(-12, 12));
    }, { passive: true });
  }

  document.addEventListener('click', e => {
    if (reduced || calm()) return;
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2;
    beep(rand(150, 520), 0.055, 'square', 0.035, rand(-120, 180));
    const hit = e.target.closest('button,a,.teaser,.mcard,.tile');
    if (hit && !hit.classList.contains('gate-btn')) {
      hit.classList.remove('glitch-hit'); void hit.offsetWidth;
      hit.classList.add('glitch-hit');
      setTimeout(() => hit.classList.remove('glitch-hit'), 360);
    }
    for (let i = 0; i < 8; i++) {
      const a = rand(0, Math.PI * 2), d = rand(26, 100);
      spawnPixel(x, y, rand(4, 10), Math.cos(a) * d, Math.sin(a) * d);
    }
    if (fxLayer && Math.random() < 0.15) {
      const w = document.createElement('span');
      w.className = 'whisper';
      w.textContent = pick(WHISPERS);
      w.style.cssText = `left:${x}px;top:${y}px`;
      fxLayer.appendChild(w);
      setTimeout(() => w.remove(), 1100);
    }
  });

  /* ---------- 6. ENTRY GATE (main page only) ---------- */
  const gate = $('#gate');
  if (gate) {
    const gateBtn = $('#gateBtn'), gateHint = $('#gateHint'), gateSkip = $('#gateSkip'), bars = $('#gateBars');
    for (let i = 0; i < 12; i++) bars.appendChild(document.createElement('i'));
    gate.dataset.ready = '1'; // tells the failsafe in index.html that the gate works

    let prog = 0, filling = false, gateDone = false, lastT = 0;
    const openGate = () => {
      if (gateDone) return;
      gateDone = true;
      store.set('sessionStorage', 'msq-masked', '1');
      gate.classList.add('open');
      body.classList.remove('locked');
      beep(130, .25, 'sawtooth', .09, 260);
      setTimeout(() => gate.remove(), 750);
    };
    const startFill = e => {
      if (gateDone || filling) return;
      if (e && e.target && e.target.closest && e.target.closest('[data-sound], #gateSkip')) return;
      filling = true;
      gateHint.textContent = 'MASK GOING ON…';
      if (calm()) setMask(true, true);                                            // putting the mask on = night theme
      if (store.get('sessionStorage', 'msq-sound') !== 'off') setSound(true, true); // … and sound on
    };
    const gateTick = t => {
      if (gateDone) return;
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
      lastT = t;
      if (filling) prog = Math.min(1, prog + dt / 0.9);
      gate.style.setProperty('--p', prog.toFixed(3));
      if (filling && !reduced) {
        const s = prog * 8;
        gate.style.setProperty('--jx', rand(-s, s) + 'px');
        gate.style.setProperty('--jy', rand(-s, s) + 'px');
        if (Math.random() < 0.35) beep(90 + prog * 420, .05, 'sawtooth', .03);
      }
      if (prog >= 1) return openGate();
      requestAnimationFrame(gateTick);
    };

    if (store.get('sessionStorage', 'msq-masked') === '1') openGate();
    else {
      requestAnimationFrame(gateTick);
      gate.addEventListener('pointerdown', startFill);
      gateBtn.addEventListener('click', startFill);
      if (gateSkip) gateSkip.addEventListener('click', openGate);
      try { gateBtn.focus({ preventScroll: true }); } catch (err) {}
    }

    addEventListener('keydown', e => {
      if (gateDone) return;
      if (e.key === 'Enter' || e.code === 'Space') {
        const a = document.activeElement;
        if (a && a.closest && a.closest('[data-sound], #gateSkip')) return;
        e.preventDefault();
        startFill();
      }
      if (e.key === 'Escape') openGate();
    });
  } else {
    body.classList.remove('locked');
  }

  /* ---------- 7. MENU ---------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  if (menu && menuBtn) {
    const setMenu = open => {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) $$('.menu-links a', menu).forEach(a => scramble(a));
    };
    menuBtn.addEventListener('click', () => setMenu(menu.hidden));
    const mc = $('#menuClose');
    if (mc) mc.addEventListener('click', () => setMenu(false));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* ---------- 8. HERO: see hero.js ---------- */

  /* ---------- 9. MARQUEE + TOP BAR + SCROLL SKEW ---------- */
  $$('.marquee').forEach(m => {
    const track = $('.marquee-track', m);
    track.innerHTML = track.innerHTML.repeat(6);
    let x = 0;
    const dir = Number(m.dataset.dir || -1);
    const step = () => {
      if (!reduced && !calm() && !document.documentElement.classList.contains('framed')) {
        x += dir * 0.7;
        const half = track.scrollWidth / 2;
        if (x <= -half) x += half;
        if (x >= 0) x -= half;
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  const syncTopbar = () => body.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', syncTopbar, { passive: true });
  syncTopbar();

  let lastY = scrollY, skewT;
  addEventListener('scroll', () => {
    if (reduced || calm()) return;
    const v = Math.max(-3, Math.min(3, (scrollY - lastY) * 0.08));
    lastY = scrollY;
    document.documentElement.style.setProperty('--skew', v.toFixed(2) + 'deg');
    clearTimeout(skewT);
    skewT = setTimeout(() => document.documentElement.style.setProperty('--skew', '0deg'), 130);
  }, { passive: true });

  /* ---------- 10. RULES: pink words change on click ---------- */
  $$('[data-swap]').forEach(el => {
    const list = el.dataset.swap.split('|');
    let idx = 0;
    el.addEventListener('click', () => {
      idx = (idx + 1) % list.length;
      if (calm()) { el.textContent = list[idx]; el.dataset.orig = list[idx]; }
      else scramble(el, list[idx]);
    });
  });

  /* ---------- 11. GUESS WHO ---------- */
  const teaserBox = $('#teasers');
  if (teaserBox) {
    const TEASERS = [
      { slot: 'teaser-ladygaga', name: 'LADY GAGA', stage: 'EDM STAGE · 00:15—01:45',    clue: 'Sixteen Grammys. Born for the theatrics of a mask.' },
      { slot: 'teaser-anyma',    name: 'ANYMA',     stage: 'TECHNO STAGE · 00:00—01:30', clue: 'Melodic techno built for giant screens and human-machine silhouettes.' },
      { slot: 'teaser-peggygou', name: 'PEGGY GOU', stage: 'HOUSE STAGE · 00:30—02:00',  clue: 'Seoul-born, Berlin-forged house selector.' }
    ];
    teaserBox.innerHTML = TEASERS.map((t, i) => `
      <article class="teaser" tabindex="0" role="button" aria-expanded="false" aria-label="Mystery headliner ${i + 1}" data-i="${i}">
        <div class="teaser-img"><img data-slot="${t.slot}" alt=""><img class="torn" src="assets/${t.slot}-torn.webp" alt=""></div>
        <div class="teaser-body">
          <span class="info teaser-tag">${t.stage}</span>
          <h3 class="teaser-name">????</h3>
          <p class="teaser-clue">${t.clue}</p>
        </div>
      </article>`).join('');
    hydrateSlots(teaserBox);
    $$('.teaser', teaserBox).forEach(card => {
      const toggle = () => {
        const open = card.classList.toggle('open');
        const nm = $('.teaser-name', card);
        nm.textContent = open ? TEASERS[card.dataset.i].name : '????';
        delete nm.dataset.orig;
        if (open) scramble(nm);
        card.setAttribute('aria-expanded', String(open));
        beep(open ? 520 : 190, .1, 'triangle', .07);
      };
      card.addEventListener('click', toggle);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }

  /* ---------- 12. TIMETABLE (20:00 — 02:00 · 360 min = 540px · 1.5px/min) ---------- */
  const ttBody = $('#ttBody');
  if (ttBody) {
    const SETS = [
      { stage: 'techno', s: 0,   e: 90,  time: '20:00 — 21:30', name: 'BORIS BREJCHA',      note: 'ALREADY MASKED' },
      { stage: 'techno', s: 120, e: 210, time: '22:00 — 23:30', name: 'CHARLOTTE DE WITTE', note: '' },
      { stage: 'techno', s: 240, e: 330, time: '00:00 — 01:30', name: 'ANYMA',              note: '' },
      { stage: 'edm',    s: 15,  e: 105, time: '20:15 — 21:45', name: 'MARTIN GARRIX',      note: '' },
      { stage: 'edm',    s: 135, e: 225, time: '22:15 — 23:45', name: 'DAVID GUETTA',       note: '' },
      { stage: 'edm',    s: 255, e: 345, time: '00:15 — 01:45', name: 'LADY GAGA',          note: 'SPECIAL LIVE SET' },
      { stage: 'house',  s: 30,  e: 120, time: '20:30 — 22:00', name: 'FRED AGAIN..',       note: '' },
      { stage: 'house',  s: 150, e: 240, time: '22:30 — 00:00', name: 'CHARLI XCX',         note: 'SPECIAL LIVE SET' },
      { stage: 'house',  s: 270, e: 360, time: '00:30 — 02:00', name: 'PEGGY GOU',          note: '' }
    ];
    const STAGES = [
      { id: 'techno', label: 'TECHNO STAGE', color: 'var(--mint)' },
      { id: 'edm',    label: 'EDM STAGE',    color: 'var(--pink)' },
      { id: 'house',  label: 'HOUSE STAGE',  color: 'var(--green)' }
    ];
    const hoursHTML = ['20:00', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00']
      .map((h, i) => `<span style="top:${i * 90}px">${h}</span>`).join('');
    const colsHTML = STAGES.map(st => {
      const items = SETS.filter(x => x.stage === st.id).map(x => `
        <div class="set" data-s="${x.s}" data-e="${x.e}" style="--top:${x.s * 1.5}px;--h:${(x.e - x.s) * 1.5}px;--c:${st.color}">
          <span class="info set-time">${x.time}</span>
          <strong class="set-name"><span class="nm">${x.name}</span><span class="maskbar" aria-hidden="true"></span></strong>
          <span class="set-note">${x.note}</span>
        </div>`).join('');
      return `<div class="tt-col" data-stage="${st.id}">${items}</div>`;
    }).join('');
    ttBody.innerHTML = `
      <div class="tt-head"><div>TIME</div>${STAGES.map(s => `<div class="st-${s.id}">${s.label}</div>`).join('')}</div>
      <div class="tt-grid" id="ttGrid" tabindex="0" role="group" aria-label="Timetable: press Enter to show or hide the names"><div class="tt-hours">${hoursHTML}</div>${colsHTML}<div class="tt-needle" id="ttNeedle"><span>20:00</span></div><span class="tt-hint" id="ttHint" aria-hidden="true">PRESS TO UNMASK</span></div>`;

    const ttGrid = $('#ttGrid'), needle = $('#ttNeedle'), hint = $('#ttHint'), allSets = $$('.set', ttBody);
    ttGrid.addEventListener('pointermove', e => {
      const r = ttGrid.getBoundingClientRect();
      const y = Math.max(0, Math.min(540, e.clientY - r.top));
      const mins = Math.round(y / 1.5);
      const hh = String((20 + Math.floor(mins / 60)) % 24).padStart(2, '0');
      const mm = String(mins % 60).padStart(2, '0');
      needle.style.opacity = '1';
      if (e.pointerType === 'mouse') { // the hint sits next to the cursor, on its left near the right edge
        const x = e.clientX - r.left, w = hint.offsetWidth;
        hint.style.transform = `translate(${x + 26 + w > r.width ? x - w - 12 : x + 26}px,${Math.min(y + 22, 516)}px)`;
        hint.classList.add('on');
      }
      needle.style.top = y + 'px';
      $('span', needle).textContent = `${hh}:${mm}`;
      allSets.forEach(s => s.classList.toggle('now', mins >= +s.dataset.s && mins <= +s.dataset.e));
    });
    ttGrid.addEventListener('pointerleave', () => {
      needle.style.opacity = '0';
      hint.classList.remove('on');
      allSets.forEach(s => s.classList.remove('now'));
    });

    // point at one set → its mask glitches off and only that name shows
    allSets.forEach(s => {
      s.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || ttBody.classList.contains('all') || calm()) return;
        scramble($('.nm', s));
        beep(rand(320, 640), .05, 'square', .03);
      });
      s.addEventListener('pointerleave', () => s.classList.remove('bare'));
    });

    // click anywhere in the timetable → every name, spreading out from the click; click again → masked
    let sweep = [];
    const toggleNames = from => {
      if (calm()) return; // MASK OFF already shows every name
      const all = ttBody.classList.toggle('all');
      hint.textContent = all ? 'PRESS TO MASK' : 'PRESS TO UNMASK';
      const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const [x, y] = from || mid(allSets[0]);
      sweep.forEach(clearTimeout);
      sweep = allSets.map(s => {
        const [sx, sy] = mid(s), wait = reduced ? 0 : Math.min(450, Math.hypot(sx - x, sy - y) * 0.6);
        s.style.setProperty('--wait', Math.round(wait) + 'ms');
        const open = finePointer && s.matches(':hover'); // already showing under the mouse: leave it
        s.classList.toggle('bare', open);
        return all && !open ? setTimeout(() => scramble($('.nm', s)), wait) : 0;
      });
      beep(all ? 520 : 260, .09, 'square', .04);
    };
    ttGrid.addEventListener('click', e => toggleNames([e.clientX, e.clientY]));
    ttGrid.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      toggleNames();
    });
  }

  /* ---------- 13. TICKETS ---------- */
  const newCode = () => '#' + String(Math.floor(1 + Math.random() * 9999)).padStart(4, '0');
  // every visit to the main page draws a new number, until something is reserved under it
  const keepCode = () => store.set('sessionStorage', 'msq-code-kept', '1');
  let maskCode = store.get('sessionStorage', 'msq-code');
  if (!maskCode || ($('#tixForm') && !store.get('sessionStorage', 'msq-code-kept'))) maskCode = newCode();
  store.set('sessionStorage', 'msq-code', maskCode);
  let stopRoll = null, rolling = ''; // what the number shows while its digits are still spinning

  // What is written on the ticket. Positions are the ones in the ticket PDF (566.93 × 249.45 units);
  // the artwork itself has these spots empty. The name stays in this page only: never saved or sent.
  const ticket = { name: '', reserved: false };
  const TICKET_W = 566.93, TICKET_H = 249.45;
  const TICKET_TEXT = {
    front: [{ f: 'code', piece: 'stub', x: 504.57, y: 231.35, size: 6, gap: 1.8, color: '#F5F0FF' }],
    back: [
      { f: 'name', piece: 'stub', x: 17.01, y: 46.66, size: 18, gap: .36, color: '#000', max: 104 },
      { f: 'code', piece: 'stub', x: 17.01, y: 233.76, size: 6, gap: 1.8, color: '#000' },
      { f: 'mask', piece: 'main', x: 356.65, y: 140.61, size: 34, gap: 0, color: '#73EFEB', mid: true, turn: -2.5 },
      { f: 'mask', piece: 'main', x: 354.15, y: 141.87, size: 34, gap: 0, color: '#EA43D0', mid: true, turn: -2.5 },
      { f: 'mask', piece: 'main', x: 355.4, y: 141.24, size: 34, gap: 0, color: '#000', mid: true, turn: -2.5 }
    ]
  };
  const ticketWord = f => f === 'name' ? ticket.name : f === 'mask' ? rolling || maskCode : 'MSQ27' + (rolling || maskCode).slice(1);
  // Anton has no Korean (or other non-Latin) letters, so those names use a heavy system font
  const ticketFont = (word, size) => /[^\u0000-\u024f]/.test(word)
    ? `900 ${size}px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`
    : `400 ${size}px Anton,"Arial Narrow",Impact,sans-serif`;
  const ruler = document.createElement('canvas').getContext('2d');
  const ticketSize = (t, word) => {
    if (!t.max || !word) return t.size;
    ruler.font = ticketFont(word, 100);
    const wide = ruler.measureText(word).width / 100; // width at size 1
    return Math.min(t.size, (t.max - t.gap * word.length) / wide); // long names get smaller instead of running off
  };
  const ticketText = (side, piece) => `<svg class="tk-text" viewBox="0 0 ${TICKET_W} ${TICKET_H}" aria-hidden="true">${TICKET_TEXT[side].filter(t => !piece || t.piece === piece).map(t =>
    `<text data-f="${t.f}" data-i="${TICKET_TEXT[side].indexOf(t)}" data-side="${side}" x="${t.x}" y="${t.y}" letter-spacing="${t.gap}" fill="${t.color}"${t.mid ? ' text-anchor="middle"' : ''}${t.turn ? ` transform="rotate(${t.turn} ${t.x} ${t.y})"` : ''}></text>`).join('')}</svg>`;
  function writeTicket(only, glitch) {
    $$('.tk-text text').forEach(el => {
      const t = TICKET_TEXT[el.dataset.side][el.dataset.i], word = ticketWord(t.f);
      if (only && !only.includes(t.f)) return;
      el.style.font = ticketFont(word, ticketSize(t, word));
      clearInterval(el.tick);
      el.textContent = word;
      if (!glitch || !word || reduced || calm() || !el.closest('.t3')) return; // the pop-up and print always get the finished text
      let step = 0;
      const chars = [...word];
      el.tick = setInterval(() => {
        const done = ++step / 14 * chars.length;
        el.textContent = chars.map((c, i) => c === ' ' || i < done ? c : pick('0123456789#%&XE')).join('');
        if (step >= 14) clearInterval(el.tick);
      }, 34);
    });
  }
  // both sides in one picture, for the download button
  async function ticketPicture() {
    const Z = 2000 / TICKET_W, H = 880, GAP = 60;
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = 2000; cv.height = H * 2 + GAP;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, cv.width, cv.height);
    await document.fonts.load('18px Anton');
    for (const [n, side] of ['front', 'back'].entries()) {
      const im = new Image();
      im.src = `assets/ticket-${side}.webp`;
      await im.decode();
      g.setTransform(1, 0, 0, 1, 0, n * (H + GAP));
      g.drawImage(im, 0, 0, 2000, H);
      TICKET_TEXT[side].forEach(t => {
        const word = ticketWord(t.f);
        g.setTransform(Z, 0, 0, Z, t.x * Z, t.y * Z + n * (H + GAP));
        g.rotate((t.turn || 0) * Math.PI / 180);
        g.font = ticketFont(word, ticketSize(t, word));
        g.fillStyle = t.color;
        let x = t.mid ? -g.measureText(word).width / 2 : 0;
        if (!t.gap) return g.fillText(word, x, 0);
        [...word].forEach(ch => { g.fillText(ch, x, 0); x += g.measureText(ch).width + t.gap; });
      });
    }
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png'));
  }
  $$('.tv-side').forEach(el => el.insertAdjacentHTML('beforeend', ticketText(el.dataset.side)));

  if (history.state && history.state.ticket) history.replaceState(null, ''); // page reloaded with the pop-up open
  addEventListener('popstate', e => {
    if (e.state && e.state.ticket) openOverlay('#ticketView');
    else if ($('#ticketView') && !$('#ticketView').hidden) closeOverlays();
  });
  // printing hides the rest of the page, which can lose your place: go back to it afterwards
  let printY = 0;
  addEventListener('beforeprint', () => { printY = scrollY; });
  addEventListener('afterprint', () => requestAnimationFrame(() => scrollTo({ top: printY, behavior: 'instant' })));

  function openTicketModal(autoPrint) {
    if (stopRoll) stopRoll();
    openOverlay('#ticketView');
    // the pop-up counts as a step, so the browser's Back button closes it and you stay at the tickets
    if (!(history.state && history.state.ticket)) history.pushState({ ticket: true }, '');
    if (autoPrint) setTimeout(() => window.print(), 250);
  }

  // 3D ticket: follows the mouse, drag to turn, click to flip, and the stub tears off
  function ticket3d(box) {
    // the torn edge of the stub as drawn on the ticket, "x,y" in % of the front side
    const TEAR = '74.82,0 74.82,0 74.69,0.67 74.32,2.03 74.97,3.66 74.69,5.72 74.51,6.42 74.25,7.46 75.36,8.25 74.27,10.2 75.36,11.17 75.05,12.01 75.53,13.6 74.79,14.4 74.98,16.64 74.26,17.48 75.13,19.63 75.32,20.46 75.09,21.52 75.28,22.83 75.15,24.57 75.01,26.57 75,27.37 74.7,29.49 75.37,31.34 75.15,33.58 74.67,34.31 75.52,36.26 74.39,38.23 75.33,40.6 75.53,42.79 75.88,44.53 75.95,45.67 74.84,47.66 75.53,49.26 74.5,50.98 75.28,52.18 75.02,54.61 75.34,55.56 74.6,56.32 74.44,58.42 74.31,60.84 74.67,62.9 74.32,64.86 75.07,66.12 75.35,67.02 74.97,68.93 74.72,71.06 74.72,71.97 74.63,73.93 74.39,75.97 74.47,76.68 75.16,78.82 74.88,80.53 74.45,82.38 75.49,84.73 75.15,86.99 75.53,88.25 75.07,89.7 74.53,91.73 74.56,92.89 75.66,95.37 74.62,97.08 75.91,98.02 74.97,100'.split(' ').map(p => p.split(',').map(Number));
    const shape = (edge, end) => [[end, 0], ...edge, [end, 100]];
    const clip = (pts, back) => `clip-path:polygon(${pts.map(([x, y]) => `${back ? 100 - x : x}% ${y}%`).join(',')})`;
    const THICK = 7, REST = { x: 9, y: -17 };
    const piece = (name, end) => {
      const pts = shape(TEAR, end);
      const paper = Array.from({ length: THICK - 1 }, (_, i) => `<i style="${clip(pts)};transform:translateZ(${i + 1 - THICK / 2}px)"></i>`).join('');
      return `<div class="t3-piece t3-${name}">${paper}
        <div class="t3-side" style="${clip(pts)};background-image:url(assets/ticket-front.webp);transform:translateZ(${THICK / 2}px)">${ticketText('front', name)}</div>
        <div class="t3-side" style="${clip(pts, true)};background-image:url(assets/ticket-back.webp);transform:rotateY(180deg) translateZ(${THICK / 2}px)">${ticketText('back', name)}</div></div>`;
    };
    box.innerHTML = `<div class="t3-turn">${piece('main', 0)}${piece('stub', 100)}</div>`;
    const turn = $('.t3-turn', box), tear = $('#t3Tear');
    let side = 0, tilt = REST, from = null; // side: 0 = front, 180 = back, and so on round
    const draw = (extra = 0) => {
      turn.style.transform = `rotateX(${tilt.x}deg) rotateY(${side + tilt.y + extra}deg)`;
      turn.style.setProperty('--shine', `${50 + (tilt.y + extra % 180) * 1.6}%`);
    };
    const turnTo = deg => {
      side = deg;
      box.classList.add('flip');
      draw();
      clearTimeout(turnTo.t);
      turnTo.t = setTimeout(() => box.classList.remove('flip'), 850);
      beep(260, .06, 'triangle', .04);
    };
    box.addEventListener('pointerdown', e => {
      if (e.button) return;
      from = { x: e.clientX, d: 0 };
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', e => {
      if (from) {
        from.d = (e.clientX - from.x) * .5;
        if (Math.abs(from.d) > 3) { box.classList.remove('flip'); box.classList.add('held'); draw(from.d); }
      } else if (e.pointerType === 'mouse' && !calm() && !reduced) {
        const r = box.getBoundingClientRect();
        tilt = { x: (.5 - (e.clientY - r.top) / r.height) * 22, y: ((e.clientX - r.left) / r.width - .5) * 36 };
        draw();
      }
    });
    box.addEventListener('pointerup', () => {
      if (!from) return;
      const held = box.classList.contains('held'), d = from.d;
      from = null;
      box.classList.remove('held');
      void turn.offsetWidth;
      // a click flips it; a drag lands on whichever side is closer, 45° is enough to turn it over
      turnTo(side + (held ? Math.sign(d) * Math.floor((Math.abs(d) + 135) / 180) * 180 : 180));
    });
    box.addEventListener('pointercancel', () => { from = null; box.classList.remove('held'); draw(); });
    box.addEventListener('pointerleave', () => { if (!from) { tilt = REST; draw(); } });
    $('#t3Flip').addEventListener('click', () => turnTo(side + 180));
    tear.addEventListener('click', () => {
      const torn = box.classList.toggle('torn');
      tear.textContent = torn ? 'Put it back' : 'Tear the stub';
      tear.setAttribute('aria-pressed', String(torn));
      if (torn) [0, 130, 300, 430].forEach(t => setTimeout(() => beep(rand(90, 160), .05, 'sawtooth', .05), t));
    });
    draw();
    return { showBack: () => { if (side / 180 % 2 === 0) turnTo(side + 180); } };
  }

  const tixForm = $('#tixForm');
  if (tixForm) {
    const PRICE = Number(tixForm.dataset.price) || 89000;
    const ticketArt = $('#ticketLive');
    const live = ticketArt && ticket3d(ticketArt);
    const maskNum = $('#maskNum');
    let qty = 1;
    const doneText = () => { $('#doneMsg').textContent = `RESERVED FOR MASK ${maskCode} — READY TO VIEW OR PRINT`; };
    const setCode = c => {
      maskCode = c;
      store.set('sessionStorage', 'msq-code', c);
      showCode();
      if (ticket.reserved) doneText();
    };
    const showCode = () => {
      if (maskNum) maskNum.textContent = rolling || maskCode;
      writeTicket(['mask', 'code']);
    };
    // slot machine: all four digits spin, then stop one by one from the left
    let spin = 0;
    const roll = c => {
      clearInterval(spin);
      rolling = '';
      setCode(c);
      if (calm() || reduced) return;
      let step = 0, stopped = 0;
      stopRoll = () => { clearInterval(spin); rolling = ''; stopRoll = null; maskNum.classList.remove('rolling'); showCode(); };
      const tick = () => {
        const n = Math.max(0, Math.floor((step++ - 8) / 6)); // digits that have stopped
        if (n > stopped) { stopped = n; beep(300 + n * 110, .05, 'square', .04); }
        if (n >= 4) return stopRoll();
        rolling = '#' + [...maskCode.slice(1)].map((d, i) => i < n ? d : Math.floor(Math.random() * 10)).join('');
        showCode();
      };
      maskNum.classList.add('rolling');
      tick();
      spin = setInterval(tick, 45);
    };
    showCode();
    // the first draw happens in front of you, when the tickets come into view
    const firstDraw = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      firstDraw.disconnect();
      if (!store.get('sessionStorage', 'msq-code-kept')) roll(maskCode);
    }, { threshold: 1 });
    firstDraw.observe(maskNum);
    const glitchTicket = () => {
      if (!ticketArt || calm() || reduced) return;
      ticketArt.classList.remove('glitch-hit'); void ticketArt.offsetWidth;
      ticketArt.classList.add('glitch-hit');
    };
    $('#reroll').addEventListener('click', () => { roll(newCode()); if (live) live.showBack(); }); // the back has the big number

    const update = () => {
      $$('.tile', tixForm).forEach(t => t.classList.toggle('on', $('input', t).checked));
      const delivery = $('input[name="delivery"]:checked', tixForm).value;
      const mailed = delivery === 'MAILED PAPER TICKET';
      const addr = $('#gAddr');
      $('#addrField').hidden = !mailed;
      addr.required = mailed;
      addr.disabled = !mailed;
      $('#qtyOut').textContent = qty;
      $('#total').textContent = won(PRICE * qty);
    };
    tixForm.addEventListener('change', update);
    $('#qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); update(); glitchTicket(); });
    $('#qtyPlus').addEventListener('click', () => { qty = Math.min(8, qty + 1); update(); glitchTicket(); });
    update();

    tixForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!tixForm.reportValidity()) return;
      const stamp = $('#stamp');
      if (stamp) {
        $('#stampSub').textContent = `WELCOME, MASK ${maskCode}`;
        stamp.hidden = false;
        setTimeout(() => { stamp.hidden = true; }, 1550);
      }
      beep(110, .28, 'sawtooth', .11, -40);
      ticket.name = $('#gName').value.trim().slice(0, 40);
      ticket.reserved = true;
      if (stopRoll) stopRoll();
      keepCode();
      doneText();
      $('#tixDone').hidden = false;
      // once the stamp is gone, the ticket turns over and the name is printed on it
      setTimeout(() => {
        if (!live) return writeTicket(['name']);
        const r = ticketArt.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) ticketArt.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
        live.showBack();
        setTimeout(() => {
          writeTicket(['name'], true);
          [0, 70, 140, 210].forEach(t => setTimeout(() => beep(rand(500, 900), .03, 'square', .03), t));
        }, 750);
      }, 1450);
    });

    $('#openTicket').addEventListener('click', () => openTicketModal(false));
    $('#printTicket').addEventListener('click', () => openTicketModal(true));
    $('#tvDownload').addEventListener('click', async () => {
      try {
        const url = URL.createObjectURL(await ticketPicture()), a = document.createElement('a');
        a.href = url;
        a.download = `MASQUERAVE-2027-TICKET-${maskCode.slice(1)}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch (e) { window.print(); } // pages opened straight from a folder can't save pictures; print to PDF instead
    });
    const tvPrint = $('#tvPrint');
    if (tvPrint) tvPrint.addEventListener('click', () => window.print());
  }

  /* ---------- 14. MAP: glitch the spot under the cursor ---------- */
  const mapWrap = $('#mapWrap');
  if (mapWrap) {
    const mapImg = $('img', mapWrap);
    const cv = document.createElement('canvas');
    cv.className = 'map-glitch';
    cv.setAttribute('aria-hidden', 'true');
    mapWrap.appendChild(cv);
    const g = cv.getContext('2d');
    let spot = null, raf = 0, last = 0, W = 0, H = 0;

    const size = () => {
      const r = mapWrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = t => {
      raf = 0;
      if (!spot || calm() || reduced || !mapImg.naturalWidth || !W) { g.clearRect(0, 0, W, H); return; }
      raf = requestAnimationFrame(draw);
      if (t - last < 55) return; // ~18 fps — choppy on purpose
      last = t;
      g.clearRect(0, 0, W, H);
      const kx = mapImg.naturalWidth / W, ky = mapImg.naturalHeight / H;
      const bw = Math.min(260, W * .6), bh = Math.min(170, H * .3);
      let y = Math.max(0, spot.y - bh / 2);
      const yEnd = Math.min(H, spot.y + bh / 2);
      while (y < yEnd) {
        const h = Math.min(yEnd - y, 3 + Math.random() * 12);
        const len = bw * (0.45 + Math.random() * 0.65);
        const sx = Math.max(0, Math.min(W - len, spot.x - len / 2 + (Math.random() - .5) * 40));
        const off = (Math.random() - .5) * 50;
        // copy a strip of the map and draw it shifted sideways
        g.drawImage(mapImg, sx * kx, y * ky, len * kx, h * ky, sx + off, y, len, h);
        if (Math.random() < 0.16) {
          g.globalAlpha = 0.8;
          g.fillStyle = pick(COLORS);
          g.fillRect(sx + off * 1.4, y, len * (0.15 + Math.random() * 0.5), Math.max(2, h * 0.4));
          g.globalAlpha = 1;
        }
        y += h;
      }
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const point = e => {
      const r = mapWrap.getBoundingClientRect();
      spot = { x: e.clientX - r.left, y: e.clientY - r.top };
      start();
    };
    mapWrap.addEventListener('pointerenter', size);
    mapWrap.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e); });
    mapWrap.addEventListener('pointerleave', () => { spot = null; });
    mapWrap.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      size(); point(e);
      setTimeout(() => { spot = null; }, 700);
    });
    addEventListener('resize', () => { if (spot) size(); });
  }

  /* ---------- 15. MASK GALLERY (preview on the main page, everything on gallery.html) ---------- */
  const board = $('#board');
  if (board) {
    const isPreview = board.hasAttribute('data-preview');
    const PREVIEW = Number(board.dataset.preview) || 8;
    const PAGE = 24;
    const TONES = ['pink', 'purple', 'mint', 'green', 'blue']; // a mask keeps its colour in every filter
    const seed = (Array.isArray(window.MSQ_GALLERY) ? window.MSQ_GALLERY : []).map((g, i) => ({
      key: g.file,
      id: '#' + String(i + 1).padStart(4, '0'),
      src: 'assets/gallery/' + g.file,
      cat: g.cat || 'MOST CREATIVE',
      base: Number(g.votes) || 0,
      order: i
    }));
    const uploads = [];
    let myVotes = {};
    const loadVotes = () => { try { myVotes = JSON.parse(store.get('localStorage', 'msq-votes') || '{}') || {}; } catch (e) {} };
    loadVotes();
    document.addEventListener('msq:return', () => { loadVotes(); render(); });
    const votesOf = m => m.base + (myVotes[m.key] ? 1 : 0);
    let galCat = 'ALL', galSort = 'votes', shown = PAGE, onlyMine = false; // onlyMine works together with the category
    const mineBtn = $('#mineBtn');
    const moreBtn = $('#moreBtn'), galCount = $('#galCount'), sortSel = $('#sortSel');

    const listAll = () => {
      const list = [...uploads, ...seed].filter(m => (galCat === 'ALL' || m.cat === galCat) && (!onlyMine || myVotes[m.key]));
      if (isPreview || galSort === 'votes') list.sort((a, b) => votesOf(b) - votesOf(a));
      else if (galSort === 'new') list.sort((a, b) => b.order - a.order);
      else list.sort(() => Math.random() - 0.5);
      return list;
    };
    const render = () => {
      const list = listAll();
      const visible = list.slice(0, isPreview ? PREVIEW : shown);
      board.innerHTML = visible.map(m => {
        const voted = !!myVotes[m.key];
        return `
          <article class="mcard" data-key="${m.key}" style="--tone:var(--${TONES[m.order % 5]})">
            <img src="${m.src}" alt="Masked guest ${m.id}" loading="lazy">
            <div class="mcard-top"><strong class="mcard-id">${m.id}</strong><span class="info mcard-cat">${m.cat}</span></div>
            <div class="mcard-foot">
              <button type="button" class="vote ${voted ? 'on' : ''}" aria-pressed="${voted}">${voted ? '♥ VOTED' : '♡ VOTE'}</button>
              <span class="mcard-votes">${votesOf(m)}</span>
            </div>
          </article>`;
      }).join('') || `<p class="demo-note board-empty">${!onlyMine ? 'No masks here yet.'
        : galCat === 'ALL' ? 'No votes yet. Tap ♡ VOTE on a mask you like and it will show up here.'
        : 'None of your votes are in this category.'}</p>`;
      $$('img', board).forEach(img => fallback(img, 'gallery', img.getAttribute('src')));
      if (moreBtn) moreBtn.hidden = visible.length >= list.length;
      if (mineBtn) {
        $('#mineCount').textContent = [...uploads, ...seed].filter(m => myVotes[m.key]).length;
        mineBtn.classList.toggle('on', onlyMine);
        mineBtn.setAttribute('aria-pressed', String(onlyMine));
      }
      if (galCount) galCount.textContent = `${list.length} ${list.length === 1 ? 'MASK' : 'MASKS'}`;
    };

    board.addEventListener('click', e => {
      const btn = e.target.closest('.vote');
      if (!btn) return;
      const card = btn.closest('.mcard'), key = card.dataset.key;
      if (myVotes[key]) delete myVotes[key]; else myVotes[key] = 1;
      store.set('localStorage', 'msq-votes', JSON.stringify(myVotes));
      const m = [...uploads, ...seed].find(x => x.key === key);
      const voted = !!myVotes[key];
      btn.classList.toggle('on', voted);
      btn.setAttribute('aria-pressed', String(voted));
      btn.textContent = voted ? '♥ VOTED' : '♡ VOTE';
      if (m) $('.mcard-votes', card).textContent = votesOf(m);
      beep(voted ? 660 : 240, .07, 'triangle', .06);
      if (onlyMine) render(); // an un-voted mask leaves the list
      else if (mineBtn) $('#mineCount').textContent = [...uploads, ...seed].filter(x => myVotes[x.key]).length;
    });
    render();
    if (mineBtn) mineBtn.addEventListener('click', () => { onlyMine = !onlyMine; shown = PAGE; render(); });

    $$('#catPills [data-cat]').forEach(p => p.addEventListener('click', () => {
      $$('#catPills [data-cat]').forEach(x => x.classList.remove('on'));
      p.classList.add('on');
      galCat = p.dataset.cat;
      shown = PAGE;
      render();
    }));
    if (sortSel) sortSel.addEventListener('change', e => { galSort = e.target.value; shown = PAGE; render(); });
    if (moreBtn) moreBtn.addEventListener('click', () => { shown += PAGE; render(); });

    // upload (gallery page)
    const upForm = $('#uploadForm');
    if (upForm) {
      let uploadDataURL = '';
      const upBtn = $('#uploadBtn');
      if (upBtn) upBtn.addEventListener('click', () => openOverlay('#uploadOverlay'));
      $('#upFile').addEventListener('change', e => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          uploadDataURL = rd.result;
          const pv = $('#upPreview');
          pv.src = uploadDataURL;
          pv.hidden = false;
        };
        rd.readAsDataURL(f);
      });
      upForm.addEventListener('submit', e => {
        e.preventDefault();
        if (!uploadDataURL) return;
        const id = newCode();
        uploads.unshift({ key: 'upload-' + id, id, src: uploadDataURL, cat: $('#upCat').value, base: 1, order: seed.length + uploads.length });
        uploadDataURL = '';
        $('#upPreview').hidden = true;
        upForm.reset();
        closeOverlays();
        galSort = 'new';
        onlyMine = false;
        if (sortSel) sortSel.value = 'new';
        render();
        toast(`POSTED ANONYMOUSLY AS ${id}`);
      });
      if (new URLSearchParams(location.search).has('upload')) openOverlay('#uploadOverlay');
    }
  }

  /* ---------- 16. MERCH (photo loop on hover) + BAG (kept across pages) ---------- */
  const MERCH = Array.isArray(window.MSQ_MERCH) ? window.MSQ_MERCH : [];
  const bag = new Map(); // key → quantity; a key is the item id, plus the chosen version: 'bag:EDM'
  const picksOf = m => (m && m.pick ? m.pick.list : []);
  const fromKey = key => {
    const [id, name] = String(key).split(':'), m = MERCH.find(x => x.id === id), list = picksOf(m);
    const pick = list.find(p => p.name === name) || list[0];
    return m ? { m, pick, key: pick ? `${id}:${pick.name}` : id } : null;
  };
  const loadBag = () => {
    bag.clear();
    try {
      (JSON.parse(store.get('sessionStorage', 'msq-bag') || '[]') || []).forEach(([key, q]) => {
        const it = fromKey(key);
        if (it && q > 0) bag.set(it.key, (bag.get(it.key) || 0) + q);
      });
    } catch (e) {}
  };
  loadBag();

  function renderBag() {
    const countEl = $('#bagCount'), items = $('#bagItems'), totalEl = $('#bagTotal');
    let count = 0, total = 0;
    const rows = [];
    bag.forEach((q, id) => {
      const { m, pick } = fromKey(id);
      count += q; total += m.price * q;
      rows.push(`<div class="bag-row"><div><b>${m.name}</b>${pick ? `<span class="bag-pick">${pick.swatch ? `<i style="background:${pick.swatch}"></i>` : ''}${pick.name}</span>` : ''}<small>${won(m.price * q)}</small></div>
        <div class="bag-q"><button type="button" data-d="-1" data-id="${id}" aria-label="One less">−</button><span>${q}</span><button type="button" data-d="1" data-id="${id}" aria-label="One more">+</button></div></div>`);
    });
    if (countEl) countEl.textContent = count;
    if (totalEl) totalEl.textContent = won(total);
    if (items) {
      items.innerHTML = rows.length ? rows.join('') : '<p class="demo-note">Your bag is empty.</p>';
      $$('.bag-q button', items).forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.id, nq = (bag.get(id) || 0) + Number(b.dataset.d);
        if (nq <= 0) bag.delete(id); else bag.set(id, nq);
        renderBag();
      }));
    }
    store.set('sessionStorage', 'msq-bag', JSON.stringify([...bag]));
  }
  renderBag();

  const bagBtn = $('#bagBtn');
  if (bagBtn) bagBtn.addEventListener('click', () => {
    const msg = $('#bagMsg');
    if (msg) msg.hidden = true;
    openOverlay('#bagOverlay');
  });
  const checkout = $('#checkout');
  if (checkout) checkout.addEventListener('click', () => {
    if (!bag.size) return toast('YOUR BAG IS EMPTY');
    const msg = $('#bagMsg');
    msg.textContent = `PRE-ORDER RESERVED UNDER MASK ${maskCode}. PICK UP AT THE MERCH BOOTH WITH YOUR MASK NUMBER.`;
    msg.hidden = false;
    keepCode();
    bag.clear();
    renderBag();
  });

  const CART = '<svg class="cart" viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 3.5h4l3 12h11l3-9H6.3"/><path d="M9 19h2.5v2.5H9zM17 19h2.5v2.5H17z"/></svg>';
  const badge = m => `<span class="info item-badge ${m.where}">${m.where === 'online' ? 'ONLINE PRE-ORDER' : 'ONSITE ONLY'}</span>`;
  const pageOf = m => `product.html?id=${m.id}`;
  const addToBag = (id, n = 1) => {
    bag.set(id, (bag.get(id) || 0) + n);
    renderBag();
    beep(520, .07, 'triangle', .06);
    const it = fromKey(id);
    toast(it.pick ? `ADDED TO BAG · ${it.pick.name}` : 'ADDED TO BAG');
  };
  const pickTags = (m, on) => picksOf(m).map((p, i) => `<button type="button" class="pick${i === on ? ' on' : ''}" data-pick="${m.id}:${p.name}"${on === undefined ? '' : ` aria-pressed="${i === on}"`}>${p.swatch ? `<i style="background:${p.swatch}"></i>` : ''}${p.name}</button>`).join('');
  // shows photo n of a box; returns a function that does it
  const photoLoop = box => {
    const imgs = $$('img', box), dots = $$('.item-dots i', box);
    let i = 0;
    return { count: imgs.length, at: () => i, show(n, withGlitch = true) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if (withGlitch && !calm() && !reduced) {
        box.classList.remove('photo-swap'); void box.offsetWidth;
        box.classList.add('photo-swap');
      }
    } };
  };
  const fitColour = m => typeof m.fit === 'string' ? ` style="--fit:${m.fit}"` : '';
  const photoTags = (m, files) => files.map((f, i) => `<img ${f ? `src="assets/merch/${f}"` : ''} data-file="${f}" alt="${m.name}${files.length > 1 ? ' — photo ' + (i + 1) : ''}" class="${i === 0 ? 'on' : ''}"${m.fill && m.fill[f] ? ` style="object-fit:cover;object-position:${m.fill[f]}"` : ''}${i ? ' loading="lazy"' : ''}>`).join('');
  const guardPhotos = root => $$('img[data-file]', root).forEach(img => {
    const f = img.dataset.file;
    if (!f) img.src = placeholderSVG('merch', 'assets/merch/');
    else fallback(img, 'merch', 'assets/merch/' + f);
  });

  function fillShelf(box, list) {
    box.innerHTML = list.map(m => {
      const imgs = Array.isArray(m.images) && m.images.length ? m.images : [''];
      return `
        <article class="item${m.fit ? ' fit' : ''}"${fitColour(m)}>
          <a class="item-img" href="${pageOf(m)}" tabindex="-1" aria-hidden="true">
            ${photoTags(m, imgs)}
            ${badge(m)}
            ${imgs.length > 1 ? `<span class="item-dots">${imgs.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</span>` : ''}
            <span class="item-view">View details →</span>
          </a>
          <div class="item-body">
            <h3><a href="${pageOf(m)}">${m.name}</a></h3>
            <p>${m.desc || ''}</p>
            <a class="item-more" href="${pageOf(m)}" aria-label="View details: ${m.name}">View details →</a>
            <div class="item-foot">
              <span class="item-price">${won(m.price)}</span>
              ${m.where === 'online'
                ? `<button type="button" class="btn btn-pink btn-cart" data-add="${m.id}" aria-label="Add ${m.name} to bag" title="Add to bag">${CART}</button>`
                : `<span class="info" style="font-size:11px;color:var(--pink)">AT THE BOOTH</span>`}
            </div>
            ${m.where === 'online' && m.pick ? `<div class="item-pick" hidden><span class="label">${m.pick.title}</span><div class="picks">${pickTags(m)}</div></div>` : ''}
          </div>
        </article>`;
    }).join('');
    guardPhotos(box);

    // hover: photo 1 → 2 → 3 → 1 … every 1.2 s (a click opens the item's page)
    $$('.item-img', box).forEach(el => {
      const loop = photoLoop(el);
      if (loop.count < 2) return;
      let timer = 0;
      el.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        loop.show(loop.at() + 1);
        clearInterval(timer);
        timer = setInterval(() => loop.show(loop.at() + 1), 1200);
      });
      el.addEventListener('pointerleave', () => { clearInterval(timer); loop.show(0, false); });
    });
    $$('[data-add]', box).forEach(b => {
      const panel = $('.item-pick', b.closest('.item'));
      if (!panel) return b.addEventListener('click', () => addToBag(b.dataset.add));
      b.setAttribute('aria-expanded', 'false');
      const open = on => { panel.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
      b.addEventListener('click', () => { open(true); $('.pick', panel).focus({ preventScroll: true }); });
      $$('.pick', panel).forEach(p => p.addEventListener('click', () => { addToBag(p.dataset.pick); open(false); b.focus({ preventScroll: true }); }));
      panel.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); b.focus(); } });
      document.addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target)) open(false); });
    });
  }

  const shelf = $('#shelf');
  if (shelf) {
    let merchFilter = 'all';
    const renderMerch = () => fillShelf(shelf, MERCH.filter(m => merchFilter === 'all' || m.where === merchFilter));
    renderMerch();
    $$('#merchPills .pill').forEach(p => p.addEventListener('click', () => {
      $$('#merchPills .pill').forEach(x => x.classList.remove('on'));
      p.classList.add('on');
      merchFilter = p.dataset.where;
      renderMerch();
    }));
  }

  /* ---------- 17. ONE ITEM (product.html?id=bag) ---------- */
  const product = $('#product');
  if (product) {
    const m = MERCH.find(x => x.id === new URLSearchParams(location.search).get('id'));
    if (!m) {
      product.classList.remove('pd');
      product.innerHTML = '<h1 class="pd-name">This one left early.</h1><p class="pd-desc">We could not find that item.</p><a class="btn pd-back" href="index.html#merch">Back to merch</a>';
    } else {
      document.title = `${m.name} — MASQUERAVE 2027`;
      product.classList.toggle('tall', !!m.tall);
      product.classList.toggle('fit', !!m.fit);
      if (typeof m.fit === 'string') product.style.setProperty('--fit', m.fit);
      const worn = m.worn || [], all = m.images && m.images.length ? m.images : [''];
      const own = all.filter(f => !worn.includes(f)), photos = own.length ? own : all;
      product.innerHTML = `
        <div class="pd-photos">
          <div class="pd-main">${photoTags(m, photos)}${badge(m)}</div>
          ${photos.length > 1 ? `<div class="pd-thumbs">${photos.map((f, i) => `<button type="button" class="${i ? '' : 'on'}" aria-label="Photo ${i + 1}"><img src="assets/merch/${f}" alt=""></button>`).join('')}</div>` : ''}
        </div>
        <div class="pd-info">
          <h1 class="pd-name">${m.name}</h1>
          <p class="pd-price">${won(m.price)}</p>
          <p class="pd-desc">${m.desc || ''}</p>
          ${m.details ? `<ul class="pd-details">${m.details.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
          ${m.where === 'online' ? `
          ${m.pick ? `<div class="pd-pick"><span class="label">${m.pick.title}</span><div class="picks">${pickTags(m, 0)}</div></div>` : ''}
          <div class="pd-buy">
            <div class="qty"><button type="button" data-q="-1" aria-label="One less">−</button><output id="pdQty">1</output><button type="button" data-q="1" aria-label="One more">+</button></div>
            <button type="button" class="btn btn-pink" id="pdAdd">${CART} Add to bag</button>
          </div>
          <p class="pd-note">Pre-order now, pick up at the merch booth with your mask number.</p>` : `
          <p class="pd-booth">Only at the merch booth</p>
          <p class="pd-note">Not sold online. Find it on the night, May 01.</p>`}
        </div>`;
      guardPhotos(product);
      const loop = photoLoop($('.pd-main', product)), thumbs = $$('.pd-thumbs button', product);
      const picks = $$('.pd-pick .pick', product);
      let picked = 0; // photo and version follow each other when a version has its own photo
      const showPhoto = i => { loop.show(i); thumbs.forEach((x, k) => x.classList.toggle('on', k === i)); };
      const choose = n => {
        picked = n;
        picks.forEach((x, k) => { x.classList.toggle('on', k === n); x.setAttribute('aria-pressed', String(k === n)); });
      };
      thumbs.forEach((b, i) => b.addEventListener('click', () => {
        showPhoto(i);
        const n = picksOf(m).findIndex(p => p.photo === i);
        if (n >= 0) choose(n);
      }));
      picks.forEach((b, n) => b.addEventListener('click', () => {
        choose(n);
        const i = picksOf(m)[n].photo;
        if (i !== undefined && i !== loop.at()) showPhoto(i);
      }));
      if (m.where === 'online') {
        let q = 1;
        $$('[data-q]', product).forEach(b => b.addEventListener('click', () => {
          q = Math.min(9, Math.max(1, q + Number(b.dataset.q)));
          $('#pdQty').textContent = q;
        }));
        $('#pdAdd').addEventListener('click', () => addToBag(picks.length ? picks[picked].dataset.pick : m.id, q));
      }
      if (worn.length) {
        $('#wornGrid').innerHTML = photoTags(m, worn).replaceAll(' loading="lazy"', ''); // loaded up front so the page doesn't jump while scrolling
        guardPhotos($('#wornGrid'));
        if (m.wornRow) {
          $('#wornGrid').classList.add('row');
          $('#wornGrid').style.setProperty('--row', m.wornRow);
          $$('img', $('#wornGrid')).forEach((im, i) => im.classList.toggle('wide', i >= m.wornRow));
        }
        $('#wornGrid').classList.toggle('spaced', !!m.wornSpaced);
        $('#worn').hidden = false;
      }
    }
    fillShelf($('#moreShelf'), MERCH.filter(x => x !== m).slice(0, 3));
  }

  /* ---------- 17. START ---------- */
  // theme class is applied by the tiny script at the top of <body>; this syncs the buttons.
  const syncSettings = on => {
    setMask(on, true);
    // mask on → sound on (it starts playing on the first click/tap — browsers require that)
    setSound(on && store.get('sessionStorage', 'msq-sound') !== 'off', true);
  };
  syncSettings(!calm());
  // back from a page that was open on top of this one (shell.js): take over what changed there
  document.addEventListener('msq:return', () => {
    syncSettings(store.get('localStorage', 'msq-mask') !== 'off');
    maskCode = store.get('sessionStorage', 'msq-code') || maskCode;
    loadBag();
    renderBag();
  });
  hydrateSlots();
})();
