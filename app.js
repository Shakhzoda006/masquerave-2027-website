/* =========================================================
   MASQUERAVE 2027 — app.js
   Every interaction in one plain-JS file.
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const won = n => '₩' + Number(n).toLocaleString('en-US');

  /* ---------- 1. ASSET LOADER (real file if present, glitch placeholder if not) ---------- */
  const SLOTS = {
    'poster':          { w: 800,  h: 1100, label: 'MAIN POSTER' },
    'map':             { w: 1200, h: 860, label: 'FESTIVAL MAP' },
    'ticket-final':    { w: 1400, h: 560, label: 'FINAL TICKET DESIGN' },
    'teaser-ladygaga': { w: 600,  h: 800, label: 'MASKED TEASER 01' },
    'teaser-anyma':    { w: 600,  h: 800, label: 'MASKED TEASER 02' },
    'teaser-peggygou': { w: 600,  h: 800, label: 'MASKED TEASER 03' },
    'mask-01':         { w: 600,  h: 750, label: 'MASK #0237' },
    'mask-02':         { w: 600,  h: 750, label: 'MASK #0412' },
    'mask-03':         { w: 600,  h: 750, label: 'MASK #0019' },
    'mask-04':         { w: 600,  h: 750, label: 'MASK #0666' },
    'mask-05':         { w: 600,  h: 750, label: 'MASK #1104' },
    'mask-06':         { w: 600,  h: 750, label: 'MASK #0808' },
    'mask-07':         { w: 600,  h: 750, label: 'MASK #0371' },
    'mask-08':         { w: 600,  h: 750, label: 'MASK #0950' },
    'merch-satin-bag': { w: 800,  h: 800, label: 'SATIN DRAWSTRING BAG' },
    'merch-tote':      { w: 800,  h: 800, label: 'MASQUERAVE TOTE' },
    'merch-mask-case': { w: 800,  h: 800, label: 'MASK CASE' },
    'merch-stickers':  { w: 800,  h: 800, label: 'TATTOO STICKERS' },
    'merch-wristbands':{ w: 800,  h: 800, label: 'GLOW WRISTBANDS' }
  };
  const EXTS = ['jpg', 'png', 'webp', 'jpeg'];
  const resolved = new Map();

  function placeholderSVG(slot) {
    const { w, h, label } = SLOTS[slot] || { w: 800, h: 600, label: slot };
    const fs = Math.round(Math.min(w, h) * 0.055);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs><pattern id="g" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#9933FF" stroke-opacity=".28"/></pattern></defs>
      <rect width="100%" height="100%" fill="#07060b"/><rect width="100%" height="100%" fill="url(#g)"/>
      <rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="#EA43D0" stroke-width="3" stroke-dasharray="14 8"/>
      <path d="M${w*.28} ${h*.37}Q${w*.5} ${h*.29} ${w*.72} ${h*.37}Q${w*.68} ${h*.49} ${w*.5} ${h*.45}Q${w*.32} ${h*.49} ${w*.28} ${h*.37}Z" fill="none" stroke="#73EFEB" stroke-width="3"/>
      <g font-family="Impact,Arial Narrow,sans-serif" text-anchor="middle" letter-spacing="3">
        <text x="50%" y="56%" fill="#EA43D0" font-size="${fs}">REPLACE ME</text>
        <text x="50%" y="63%" fill="#F5F0FF" font-size="${Math.round(fs * .62)}">${label}</text>
        <text x="50%" y="70%" fill="#86F060" font-size="${Math.round(fs * .5)}">assets/${slot}.jpg</text>
      </g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function resolveSlot(slot) {
    if (resolved.has(slot)) return resolved.get(slot);
    const p = new Promise(done => {
      let i = 0;
      const tryNext = () => {
        if (i >= EXTS.length) return done({ url: placeholderSVG(slot), real: false });
        const url = `assets/${slot}.${EXTS[i++]}`;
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

  /* ---------- 2. TINY WEB-AUDIO RAVE SYNTH (muted until toggled) ---------- */
  let actx = null, soundOn = true; // on by default; browsers only start audio after the first press anyway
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
    } catch {}
  }
  function setSound(on, quiet = false) {
    soundOn = on;
    $$('[data-sound]').forEach(b => {
      b.textContent = on ? '♪ SOUND ON' : '♪ SOUND OFF';
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (on && !quiet) { beep(220, .09, 'triangle', .08); setTimeout(() => beep(440, .14, 'triangle', .08), 80); }
  }
  $$('[data-sound]').forEach(b => b.addEventListener('click', () => setSound(!soundOn)));
  setSound(true, true);

  /* ---------- 3. TOAST + TEXT SCRAMBLE ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  const GLYPHS = '▲◆✦✕#%@&?!*01';
  function scramble(el, text) {
    if (text) { el.dataset.orig = text; el.textContent = text; }
    if (reduced || el.dataset.scrambling) return;
    el.dataset.orig = el.dataset.orig || el.textContent;
    el.dataset.scrambling = '1';
    let step = 0;
    const id = setInterval(() => {
      const orig = el.dataset.orig; // re-read: the word can change mid-scramble
      el.textContent = [...orig].map((c, i) => (c === ' ' || i < step) ? c : pick(GLYPHS)).join('');
      if (++step > orig.length) { clearInterval(id); el.textContent = orig; delete el.dataset.scrambling; }
    }, 26);
  }
  $$('[data-scramble]').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));

  /* ---------- 4. MASK CURSOR + GLOBAL CLICK GLITCH ---------- */
  const fx = $('#fx');
  const COLORS = ['#EA43D0', '#9933FF', '#86F060', '#4F99FF', '#73EFEB', '#F4FA3C'];
  const WHISPERS = ['NOBODY SAW THAT', 'WHO ARE YOU?', 'NO FACES', 'MASK ON', 'ANONYMOUS', 'KEEP DANCING', 'MAY 01', 'NOT YOUR NAME'];

  if (finePointer && !reduced) {
    const cur = $('#cursor');
    cur.innerHTML = `<svg viewBox="0 0 200 100"><path fill-rule="evenodd" d="M4 30C28 0 78 4 100 26C122 4 172 0 196 30C192 70 152 96 116 80C108 76 104 70 100 70C96 70 92 76 84 80C48 96 8 70 4 30ZM38 46a22 13 0 1 0 44 0a22 13 0 1 0-44 0ZM118 46a22 13 0 1 0 44 0a22 13 0 1 0-44 0Z"/></svg>`;
    document.body.classList.add('has-cursor');
    let lastTrail = 0;
    addEventListener('pointermove', e => {
      cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      if (e.timeStamp - lastTrail > 48) {
        lastTrail = e.timeStamp;
        const p = document.createElement('i');
        p.className = 'px';
        p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:6px;height:6px;background:${pick(COLORS)};--tx:${rand(-14,14)}px;--ty:${rand(-14,14)}px`;
        fx.appendChild(p);
        setTimeout(() => p.remove(), 620);
      }
    }, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
    document.addEventListener('pointerover', e => {
      cur.classList.toggle('big', !!e.target.closest('a,button,label,.teaser,.set,.mcard,.note'));
    });
  }

  document.addEventListener('click', e => {
    if (reduced || document.body.classList.contains('unmasked')) return;
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2;
    beep(rand(150, 520), 0.055, 'square', 0.035, rand(-120, 180));
    const hit = e.target.closest('button,a,.teaser,.set,.mcard,.note,.tile');
    if (hit && !hit.classList.contains('gate-btn')) {
      hit.classList.remove('glitch-hit'); void hit.offsetWidth;
      hit.classList.add('glitch-hit');
      setTimeout(() => hit.classList.remove('glitch-hit'), 360);
    }
    for (let i = 0; i < 11; i++) {
      const p = document.createElement('i'), a = rand(0, Math.PI * 2), d = rand(26, 115), s = rand(4, 11);
      p.className = 'px';
      p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${pick(COLORS)};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px`;
      fx.appendChild(p); setTimeout(() => p.remove(), 620);
    }
    for (let i = 0; i < 2; i++) {
      const b = document.createElement('i');
      b.className = 'gbar';
      b.style.cssText = `left:${rand(0, 75)}vw;top:${y + rand(-90, 90)}px;width:${rand(90, 300)}px;height:${rand(3, 14)}px;background:${pick(COLORS)}`;
      fx.appendChild(b); setTimeout(() => b.remove(), 300);
    }
    if (Math.random() < 0.34) {
      const w = document.createElement('span');
      w.className = 'whisper';
      w.textContent = pick(WHISPERS);
      w.style.cssText = `left:${x}px;top:${y}px`;
      fx.appendChild(w); setTimeout(() => w.remove(), 1100);
    }
  });

  // set by the home page's hero; other pages keep these no-ops
  let glitchVtoD = () => {}, vChar = null;
  let maskCode = '';
  const newCode = () => '#' + String(Math.floor(100 + Math.random() * 8999)).padStart(4, '0');
  const store = (kind, key, val) => { try { const s = window[kind]; if (val === undefined) return s.getItem(key); s.setItem(key, val); } catch { return null; } };
  addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });

  /* ---------- 5. ENTRY GATE (press & hold to put mask on) ---------- */
  // once per tab: coming back from another page, or reloading, skips the gate
  const gate = $('#gate');
  if (gate && store('sessionStorage', 'mqr-masked')) {
    gate.remove();
    document.body.classList.remove('locked');
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
  } else if (gate) {
  const gateBtn = $('#gateBtn'), gateHint = $('#gateHint');
  const bars = $('#gateBars');
  for (let i = 0; i < 12; i++) bars.appendChild(document.createElement('i'));

  const HOLD_SECONDS = 0.75;
  let prog = 0, holding = false, gateDone = false, lastT = 0;
  function openGate() {
    if (gateDone) return;
    gateDone = true;
    gate.classList.add('open');
    document.body.classList.remove('locked');
    store('sessionStorage', 'mqr-masked', '1');
    beep(130, .25, 'sawtooth', .09, 260);
    setTimeout(() => gate.remove(), 750);
    setTimeout(glitchVtoD, 650);
  }
  function gateTick(t) {
    if (gateDone) return;
    const dt = lastT ? (t - lastT) / 1000 : 0; lastT = t;
    prog = Math.max(0, Math.min(1, prog + (holding ? dt / HOLD_SECONDS : -dt * 1.6)));
    gate.style.setProperty('--p', prog.toFixed(3));
    if (holding && !reduced) {
      const s = prog * 10;
      gate.style.setProperty('--jx', rand(-s, s) + 'px');
      gate.style.setProperty('--jy', rand(-s, s) + 'px');
      if (Math.random() < 0.35) beep(90 + prog * 420, .05, 'sawtooth', .03);
    } else {
      gate.style.setProperty('--jx', '0px'); gate.style.setProperty('--jy', '0px');
    }
    if (prog >= 1) return openGate();
    requestAnimationFrame(gateTick);
  }
  requestAnimationFrame(gateTick);

  const gateLabel = $('.gate-label', gateBtn), GATE_LABEL = gateLabel.textContent;
  let holdStart = 0, nudgeT;
  // a quick tap/click: shake the button and say what to do instead of silently draining
  function nudgeGate() {
    gateBtn.classList.remove('nudge'); void gateBtn.offsetWidth;
    gateBtn.classList.add('nudge');
    gateLabel.textContent = 'HOLD IT';
    gateHint.textContent = "DON'T JUST TAP — PRESS AND HOLD.";
    beep(150, .12, 'square', .05, -60);
    clearTimeout(nudgeT);
    nudgeT = setTimeout(() => { gateLabel.textContent = GATE_LABEL; gateBtn.classList.remove('nudge'); }, 900);
  }
  const startHold = e => {
    if (e) e.preventDefault();
    if (holding || gateDone) return; // key auto-repeat fires keydown again and again
    holding = true;
    holdStart = performance.now();
    clearTimeout(nudgeT);
    gateLabel.textContent = GATE_LABEL;
    gateBtn.classList.remove('nudge');
    gateHint.textContent = 'KEEP HOLDING...';
  };
  const stopHold = () => {
    if (!holding || gateDone) return;
    holding = false;
    if (performance.now() - holdStart < 300) nudgeGate();
    else if (prog > 0.08 && prog < 1) gateHint.textContent = 'TOO SOON — YOUR FACE IS STILL SHOWING.';
  };
  const isHoldKey = e => e.code === 'Space' || e.key === 'Enter';
  gateBtn.addEventListener('pointerdown', startHold);
  addEventListener('pointerup', stopHold);
  addEventListener('pointercancel', stopHold);
  addEventListener('keydown', e => {
    if (isHoldKey(e) && !gateDone && document.activeElement?.tagName !== 'INPUT') startHold(e);
  });
  addEventListener('keyup', e => { if (isHoldKey(e) && !gateDone) stopHold(); });
  }

  /* ---------- 6. MENU ---------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) $$('a', menu).forEach(scramble);
  }
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $('#menuClose').addEventListener('click', () => setMenu(false));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 7. HERO: living letters + mask lens on poster ---------- */
  const heroTitle = $('#heroTitle');
  if (heroTitle) {
  $$('.w', heroTitle).forEach(w => {
    const txt = w.textContent;
    w.innerHTML = [...txt].map(c => `<span class="ch" data-c="${c}">${c}</span>`).join('');
  });
  const chars = $$('.ch', heroTitle);
  vChar = chars.find(c => c.dataset.c === 'V');
  const otherChars = chars.filter(c => c !== vChar);

  glitchVtoD = function () {
    if (!vChar || reduced || document.hidden || document.body.classList.contains('unmasked') || vChar.dataset.vGlitching) return;
    vChar.dataset.vGlitching = '1';
    vChar.textContent = pick(GLYPHS);
    vChar.classList.add('v-glitch');
    setTimeout(() => {
      if (!document.body.classList.contains('unmasked')) vChar.textContent = 'D';
    }, 75);
    setTimeout(() => {
      if (!document.body.classList.contains('unmasked')) vChar.textContent = pick(GLYPHS);
    }, 820);
    setTimeout(() => {
      vChar.textContent = 'V';
      vChar.classList.remove('v-glitch');
      delete vChar.dataset.vGlitching;
    }, 900);
  };

  chars.forEach(ch => ch.addEventListener('click', () => {
    if (ch === vChar) return glitchVtoD();
    ch.classList.add('flip');
    setTimeout(() => ch.classList.remove('flip'), 550);
  }));
  if (vChar) vChar.addEventListener('pointerenter', glitchVtoD);

  if (!reduced) {
    setInterval(glitchVtoD, 2300);
    setInterval(() => {
      if (document.hidden || document.body.classList.contains('unmasked') || !otherChars.length) return;
      const c = pick(otherChars);
      c.textContent = pick(GLYPHS);
      setTimeout(() => { c.textContent = c.dataset.c; }, 140);
    }, 2600);
  }

  if (finePointer && !reduced) {
    heroTitle.addEventListener('pointermove', e => {
      chars.forEach(ch => {
        const r = ch.getBoundingClientRect();
        const dx = (r.left + r.width / 2) - e.clientX, dy = (r.top + r.height / 2) - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 170) {
          const f = (1 - dist / 170) * 26;
          ch.style.transform = `translate(${(dx / dist) * f}px,${(dy / dist) * f}px) rotate(${(dx / dist) * 14}deg)`;
        } else ch.style.transform = '';
      });
    });
    heroTitle.addEventListener('pointerleave', () => chars.forEach(c => c.style.transform = ''));
  }

  const poster = $('#poster'), lens = $('.poster-lens', poster);
  poster.addEventListener('pointermove', e => {
    const r = poster.getBoundingClientRect();
    lens.style.setProperty('--mx', (e.clientX - r.left - 95) + 'px');
    lens.style.setProperty('--my', (e.clientY - r.top - 47) + 'px');
  });
  poster.addEventListener('pointerleave', () => {
    lens.style.setProperty('--mx', '-400px');
  });
  }

  /* ---------- 8. MARQUEES + SCROLL VELOCITY SKEW ---------- */
  $$('.marquee').forEach(m => {
    const track = $('.marquee-track', m);
    const unit = track.innerHTML;
    track.innerHTML = unit.repeat(6);
    let x = 0;
    const dir = Number(m.dataset.dir || -1);
    const step = () => {
      if (!reduced && !document.body.classList.contains('unmasked')) {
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

  const syncTopbar = () => document.body.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', syncTopbar, { passive: true });
  syncTopbar();

  let lastY = scrollY, skewT;
  addEventListener('scroll', () => {
    if (reduced) return;
    const v = Math.max(-3.5, Math.min(3.5, (scrollY - lastY) * 0.09));
    lastY = scrollY;
    document.documentElement.style.setProperty('--skew', v.toFixed(2) + 'deg');
    clearTimeout(skewT);
    skewT = setTimeout(() => document.documentElement.style.setProperty('--skew', '0deg'), 130);
  }, { passive: true });

  /* ---------- 9. RULES: touch colored words to mutate ---------- */
  $$('[data-swap]').forEach(el => {
    const list = el.dataset.swap.split('|');
    let idx = 0;
    el.addEventListener('click', () => {
      idx = (idx + 1) % list.length;
      scramble(el, list[idx]);
    });
  });

  /* ---------- 10. GUESS WHO (3 headliner teasers) ---------- */
  const TEASERS = [
    { slot: 'teaser-ladygaga', name: 'LADY GAGA', stage: 'EDM STAGE @ JANDI, 00:15 — 01:45', c: 'var(--pink)', clue: 'Sixteen Grammys. Born for the theatrics of a mask.', r: '-2deg' },
    { slot: 'teaser-anyma',    name: 'ANYMA',     stage: 'TECHNO STAGE @ MAUM, 00:00 — 01:30', c: 'var(--mint)', clue: 'Melodic techno built for giant screens and human-machine silhouettes.', r: '1.5deg' },
    { slot: 'teaser-peggygou', name: 'PEGGY GOU', stage: 'HOUSE STAGE @ HANOK, 00:30 — 02:00', c: 'var(--green)', clue: 'Seoul-born, Berlin-forged house selector.', r: '-1.5deg' }
  ];
  const teaserBox = $('#teasers');
  if (teaserBox) {
  teaserBox.innerHTML = TEASERS.map((t, i) => `
    <article class="teaser wild" style="--r:${t.r};--c:${t.c}" tabindex="0" role="button" aria-expanded="false" data-i="${i}">
      <div class="teaser-img"><img data-slot="${t.slot}" alt="Masked artist teaser"><span class="band" aria-hidden="true"></span></div>
      <div class="teaser-body">
        <span class="info teaser-tag">${t.stage}</span>
        <h3 class="teaser-name">????</h3>
        <p class="teaser-clue">${t.clue}</p>
        <span class="info teaser-cta">TAP TO TEAR THE MASK OFF →</span>
      </div>
    </article>`).join('');
  hydrateSlots(teaserBox);
  $$('.teaser', teaserBox).forEach(card => {
    const toggle = () => {
      const open = card.classList.toggle('open');
      const t = TEASERS[card.dataset.i];
      const nm = $('.teaser-name', card);
      nm.textContent = open ? t.name : '????';
      if (open) scramble(nm);
      $('.teaser-cta', card).textContent = open ? 'UNMASKED ✦ TAP TO HIDE AGAIN' : 'TAP TO TEAR THE MASK OFF →';
      card.setAttribute('aria-expanded', String(open));
      beep(open ? 520 : 190, .1, 'triangle', .07);
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
  }

  /* ---------- 11. TIMETABLE (20:00 — 02:00, 360 min = 540px -> 1.5px/min) ---------- */
  // final line-up from the programme booklet. s/e = minutes after 20:00
  const SETS = [
    { stage: 'techno', s: 0,   e: 90,  time: '20:00 — 21:30', name: 'BORIS BREJCHA',      note: 'High-tech minimal' },
    { stage: 'techno', s: 120, e: 210, time: '22:00 — 23:30', name: 'CHARLOTTE DE WITTE', note: 'Acid / peak-time' },
    { stage: 'techno', s: 240, e: 330, time: '00:00 — 01:30', name: 'ANYMA',              note: 'Headliner, Live AV' },
    { stage: 'edm',    s: 15,  e: 105, time: '20:15 — 21:45', name: 'MARTIN GARRIX',      note: 'Mainstage anthems' },
    { stage: 'edm',    s: 135, e: 225, time: '22:15 — 23:45', name: 'DAVID GUETTA',       note: 'Peak-time anthems' },
    { stage: 'edm',    s: 255, e: 345, time: '00:15 — 01:45', name: 'LADY GAGA ★',        note: 'Headliner, Special live set' },
    { stage: 'house',  s: 30,  e: 120, time: '20:30 — 22:00', name: 'FRED AGAIN..',       note: 'Emotional club live' },
    { stage: 'house',  s: 150, e: 240, time: '22:30 — 00:00', name: 'CHARLI XCX ★',       note: 'Special live set' },
    { stage: 'house',  s: 270, e: 360, time: '00:30 — 02:00', name: 'PEGGY GOU',          note: 'Headliner, Closing set' }
  ];
  const STAGES = [
    { id: 'techno', label: 'TECHNO @ MAUM', color: 'var(--mint)' },
    { id: 'edm',    label: 'EDM @ JANDI',    color: 'var(--pink)' },
    { id: 'house',  label: 'HOUSE @ HANOK',  color: 'var(--green)' }
  ];
  const ttBody = $('#ttBody');
  if (ttBody) {
  const hoursHTML = ['20:00','21:00','22:00','23:00','00:00','01:00','02:00']
    .map((h, i) => `<span style="top:${i * 90}px">${h}</span>`).join('');
  const colsHTML = STAGES.map(st => {
    const items = SETS.filter(x => x.stage === st.id).map(x => `
      <div class="set" tabindex="0" data-s="${x.s}" data-e="${x.e}" style="--top:${x.s * 1.5}px;--h:${(x.e - x.s) * 1.5}px;--c:${st.color}">
        <span class="info set-time">${x.time}</span>
        <strong class="set-name">${x.name}<span class="maskbar" aria-hidden="true"></span></strong>
        <span class="set-note">${x.note}</span>
      </div>`).join('');
    return `<div class="tt-col" data-stage="${st.id}">${items}</div>`;
  }).join('');
  ttBody.innerHTML = `
    <div class="tt-head"><div>TIME</div>${STAGES.map(s => `<div class="st-${s.id}">${s.label}</div>`).join('')}</div>
    <div class="tt-grid" id="ttGrid"><div class="tt-hours">${hoursHTML}</div>${colsHTML}<div class="tt-needle" id="ttNeedle"><span>20:00</span></div></div>`;

  const ttGrid = $('#ttGrid'), needle = $('#ttNeedle'), allSets = $$('.set', ttBody);
  ttGrid.addEventListener('pointermove', e => {
    const r = ttGrid.getBoundingClientRect();
    const y = Math.max(0, Math.min(540, e.clientY - r.top));
    const mins = Math.round(y / 1.5);
    const hh = String((20 + Math.floor(mins / 60)) % 24).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    needle.style.opacity = '1';
    needle.style.top = y + 'px';
    $('span', needle).textContent = `${hh}:${mm}`;
    allSets.forEach(s => s.classList.toggle('now', mins >= +s.dataset.s && mins <= +s.dataset.e));
  });
  ttGrid.addEventListener('pointerleave', () => {
    needle.style.opacity = '0';
    allSets.forEach(s => s.classList.remove('now'));
  });

  $$('#stagePills .pill').forEach(p => p.addEventListener('click', () => {
    $$('#stagePills .pill').forEach(x => x.classList.remove('on'));
    p.classList.add('on');
    const st = p.dataset.stage;
    $$('.tt-col', ttBody).forEach(c => c.classList.toggle('dim', st !== 'all' && c.dataset.stage !== st));
  }));
  $('#namesBtn').addEventListener('click', e => {
    const on = ttBody.classList.toggle('unmasked');
    e.currentTarget.textContent = on ? 'MASK ALL' : 'UNMASK ALL';
    e.currentTarget.setAttribute('aria-pressed', String(on));
  });
  }

  /* ---------- 12. TICKETS (bugs fixed + 3D tilt + redaction + stamp) ---------- */
  const tixForm = $('#tixForm'), ticketLive = $('#ticketLive');
  if (tixForm) {
  const PASS_PRICE = 89000; // one night only (May 01), one pass type
  let qty = 1;
  function setCode(c) {
    maskCode = c;
    $('#maskNum').textContent = c;
    $('#tMask').textContent = c;
  }
  setCode(newCode());
  $('#reroll').addEventListener('click', () => { setCode(newCode()); glitchTicket(); });

  function glitchTicket() {
    ticketLive.classList.remove('glitch-hit'); void ticketLive.offsetWidth;
    ticketLive.classList.add('glitch-hit');
  }
  function redact(name) {
    const clean = name.trim();
    if (!clean) return '██████';
    return clean.split(/\s+/).map(w => w[0].toUpperCase() + '█'.repeat(Math.max(2, w.length - 1))).join(' ');
  }
  function syncTiles() {
    $$('.tile input', tixForm).forEach(i => i.closest('.tile').classList.toggle('on', i.checked));
  }
  function updateTicket() {
    syncTiles();
    const delivery = $('input[name="delivery"]:checked', tixForm).value;
    const mailed = delivery === 'MAILED PAPER TICKET';
    $('#addrField').hidden = !mailed;
    $('#gAddr').required = mailed;
    $('#gAddr').disabled = !mailed;

    const total = PASS_PRICE * qty;
    $('#qtyOut').textContent = qty;
    $('#total').textContent = won(total);
    $('#tDelivery').textContent = delivery;
    $('#tQty').textContent = qty;
    $('#tTotal').textContent = won(total);
    $('#tGuest').textContent = redact($('#gName').value);
    glitchTicket();
  }
  tixForm.addEventListener('input', updateTicket);
  tixForm.addEventListener('change', updateTicket);
  $('#qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); updateTicket(); });
  $('#qtyPlus').addEventListener('click', () => { qty = Math.min(8, qty + 1); updateTicket(); });
  updateTicket();

  if (finePointer && !reduced) {
    ticketLive.addEventListener('pointermove', e => {
      const r = ticketLive.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - .5) * -14;
      const ry = ((e.clientX - r.left) / r.width - .5) * 18;
      ticketLive.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    ticketLive.addEventListener('pointerleave', () => { ticketLive.style.transform = ''; });
  }

  tixForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!tixForm.reportValidity()) return;
    const stamp = $('#stamp');
    $('#stampSub').textContent = `WELCOME, MASK ${maskCode}`;
    stamp.hidden = false;
    beep(110, .28, 'sawtooth', .11, -40);
    setTimeout(() => { stamp.hidden = true; }, 1550);
    $('#doneMsg').textContent = `RESERVED FOR MASK ${maskCode}, READY TO VIEW OR PRINT`;
    $('#tixDone').hidden = false;
  });

  function openTicketModal(autoPrint = false) {
    openOverlay('#ticketView');
    if (autoPrint) setTimeout(() => window.print(), 250);
  }
  $('#openTicket').addEventListener('click', () => openTicketModal(false));
  $('#printTicket').addEventListener('click', () => openTicketModal(true));
  $('#tvPrint').addEventListener('click', () => window.print());
  resolveSlot('ticket-final').then(({ url, real }) => {
    const a = $('#tvDownload');
    a.href = url;
    a.download = 'MASQUERAVE-2027-TICKET.' + (real ? url.split('.').pop() : 'svg');
  });
  }

  /* ---------- 13. MAP MAGNIFIER + DRAGGABLE STICKY NOTES ---------- */
  const mapWrap = $('#mapWrap'), zoom = $('#mapZoom');
  if (mapWrap) {
  resolveSlot('map').then(({ url }) => { zoom.style.backgroundImage = `url("${url}")`; });
  mapWrap.addEventListener('pointermove', e => {
    const r = mapWrap.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const scale = 2.4;
    zoom.style.left = x + 'px';
    zoom.style.top = y + 'px';
    zoom.style.backgroundSize = `${r.width * scale}px ${r.height * scale}px`;
    zoom.style.backgroundPosition = `${-(x * scale - 85)}px ${-(y * scale - 85)}px`;
  });
  }

  let zTop = 5;
  function makeDraggable(el, onEnd) {
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      el.setPointerCapture(e.pointerId);
      el.style.zIndex = ++zTop;
      el.classList.add('dragging');
      sx = e.clientX; sy = e.clientY;
      ox = Number(el.dataset.dx || 0); oy = Number(el.dataset.dy || 0);
      moved = false;
    });
    el.addEventListener('pointermove', e => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = ox + e.clientX - sx, dy = oy + e.clientY - sy;
      if (Math.hypot(dx - ox, dy - oy) > 4) moved = true;
      el.dataset.dx = dx; el.dataset.dy = dy;
      el.style.translate = `${dx}px ${dy}px`; // separate from transform/rotate, so the tilt is untouched
    });
    const end = e => {
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.classList.remove('dragging');
      if (moved && onEnd) onEnd();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', e => {
      // touch turned into a page scroll: undo the few px the card moved
      if (el.classList.contains('dragging')) {
        el.dataset.dx = ox; el.dataset.dy = oy;
        el.style.translate = `${ox}px ${oy}px`;
      }
      moved = false;
      end(e);
    });
  }
  $$('#wall .note').forEach(n => makeDraggable(n));

  /* ---------- 14. MASK GALLERY (chaos wall, live leaderboard, voting, upload) ---------- */
  const SEED_MASKS = [
    { id: '#0237', cat: 'MOST CREATIVE',  votes: 64, slot: 'mask-01', r: '-3deg',  ox: '-4px', oy: '6px' },
    { id: '#0412', cat: 'BEST ALTER EGO', votes: 58, slot: 'mask-02', r: '2.5deg', ox: '5px',  oy: '-6px' },
    { id: '#0019', cat: 'BEST HANDMADE',  votes: 51, slot: 'mask-03', r: '-1.5deg',ox: '-3px', oy: '10px' },
    { id: '#0666', cat: 'BEST ALTER EGO', votes: 47, slot: 'mask-04', r: '3.5deg', ox: '4px',  oy: '2px' },
    { id: '#1104', cat: 'MOST CREATIVE',  votes: 43, slot: 'mask-05', r: '-2.5deg',ox: '2px',  oy: '-8px' },
    { id: '#0808', cat: 'BEST HANDMADE',  votes: 39, slot: 'mask-06', r: '1.5deg', ox: '-6px', oy: '4px' },
    { id: '#0371', cat: 'MOST CREATIVE',  votes: 33, slot: 'mask-07', r: '-3.5deg',ox: '6px',  oy: '8px' },
    { id: '#0950', cat: 'BEST HANDMADE',  votes: 29, slot: 'mask-08', r: '2deg',   ox: '-2px', oy: '-4px' }
  ];
  const board = $('#board'), leaders = $('#leaders');
  if (board) {
  let masks = SEED_MASKS.map((m, i) => ({ ...m, order: i, voted: false }));
  let galCat = 'ALL', galSort = 'votes';

  function renderLeaders() {
    const cats = ['MOST CREATIVE', 'BEST HANDMADE', 'BEST ALTER EGO'];
    leaders.innerHTML = cats.map(c => {
      const top = [...masks].filter(m => m.cat === c).sort((a, b) => b.votes - a.votes)[0];
      return `<div class="leader"><div><small class="info">${c} LEADER</small><strong>${top ? top.id : '—'}</strong></div><span>♥ ${top ? top.votes : 0}</span></div>`;
    }).join('');
  }

  function renderGallery() {
    renderLeaders();
    let list = masks.filter(m => galCat === 'ALL' || m.cat === galCat);
    if (galSort === 'votes') list.sort((a, b) => b.votes - a.votes);
    else if (galSort === 'new') list.sort((a, b) => b.order - a.order);
    else list.sort(() => Math.random() - 0.5);

    board.innerHTML = list.map(m => `
      <article class="mcard" style="--r:${m.r};--ox:${m.ox};--oy:${m.oy}" data-id="${m.id}">
        <img ${m.src ? `src="${m.src}"` : `data-slot="${m.slot}"`} alt="Mask ${m.id}">
        <div class="mcard-top"><strong class="mcard-id">${m.id}</strong><span class="info mcard-cat">${m.cat}</span></div>
        <div class="mcard-foot">
          <button type="button" class="vote ${m.voted ? 'on' : ''}" aria-pressed="${m.voted}">${m.voted ? '♥ VOTED' : '♡ VOTE'}</button>
          <span class="mcard-votes">${m.votes}</span>
        </div>
      </article>`).join('');
    hydrateSlots(board);
    $$('.mcard', board).forEach(card => {
      makeDraggable(card);
      $('.vote', card).addEventListener('click', e => {
        const m = masks.find(x => x.id === card.dataset.id);
        m.voted = !m.voted;
        m.votes += m.voted ? 1 : -1;
        beep(m.voted ? 660 : 240, .07, 'triangle', .06);
        // update in place so dragged cards and the shuffle order stay put
        const btn = e.currentTarget;
        btn.classList.toggle('on', m.voted);
        btn.setAttribute('aria-pressed', String(m.voted));
        btn.textContent = m.voted ? '♥ VOTED' : '♡ VOTE';
        $('.mcard-votes', card).textContent = m.votes;
        renderLeaders();
      });
    });
  }
  renderGallery();

  $$('#catPills .pill').forEach(p => p.addEventListener('click', () => {
    $$('#catPills .pill').forEach(x => x.classList.remove('on'));
    p.classList.add('on'); galCat = p.dataset.cat; renderGallery();
  }));
  $('#sortSel').addEventListener('change', e => { galSort = e.target.value; renderGallery(); });
  $('#chaosBtn').addEventListener('click', e => {
    const chaos = board.classList.toggle('chaos');
    $$('.mcard', board).forEach(c => { c.style.translate = ''; delete c.dataset.dx; delete c.dataset.dy; });
    e.currentTarget.textContent = chaos ? 'TIDY UP' : 'SCATTER AGAIN';
    toast(chaos ? 'BACK TO CHAOS.' : 'SO NEAT. ARE YOU SURE YOU ARE AT A RAVE?');
  });

  // Upload modal
  let uploadDataURL = '';
  $('#uploadBtn').addEventListener('click', () => openOverlay('#uploadOverlay'));
  $('#upFile').addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      uploadDataURL = rd.result;
      const pv = $('#upPreview');
      pv.src = uploadDataURL; pv.hidden = false;
    };
    rd.readAsDataURL(f);
  });
  $('#uploadForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!uploadDataURL) return;
    const id = newCode();
    masks.push({ id, cat: $('#upCat').value, votes: 1, src: uploadDataURL, order: masks.length, voted: true, r: `${rand(-4, 4).toFixed(1)}deg`, ox: '0px', oy: '0px' });
    uploadDataURL = ''; $('#upPreview').hidden = true; e.target.reset();
    closeOverlays();
    galSort = 'new'; $('#sortSel').value = 'new';
    renderGallery();
    toast(`POSTED ANONYMOUSLY AS ${id}`);
  });
  }

  /* ---------- 15. MERCH + BAG ---------- */
  const MERCH = [
    { id: 'bag',      slot: 'merch-satin-bag',  name: 'SATIN DRAWSTRING BAG', price: 22000, where: 'online', desc: 'Black satin crossbody pouch with mask emblem. Hands-free for dancing.', r: '-1.5deg' },
    { id: 'tote',     slot: 'merch-tote',       name: 'MASQUERAVE TOTE',      price: 25000, where: 'online', desc: 'Heavy black canvas tote with holographic mask print.', r: '1.5deg' },
    { id: 'case',     slot: 'merch-mask-case',  name: 'MASK CASE',            price: 18000, where: 'online', desc: 'Hard shell case so your mask survives the ferry and the crowd.', r: '-1deg' },
    { id: 'stickers', slot: 'merch-stickers',   name: 'TATTOO STICKERS',      price: 8000,  where: 'onsite', desc: 'Temporary glitch tattoos + logo stickers. Apply in the ferry queue.', r: '2deg' },
    { id: 'bands',    slot: 'merch-wristbands', name: 'GLOW WRISTBANDS (×4)', price: 12000, where: 'onsite', desc: 'Pink, yellow, blue and green glow bands printed with NO FACES, NO NAMES.', r: '-2deg' }
  ];
  let merchFilter = 'all';
  const bag = new Map((() => { try { return JSON.parse(store('localStorage', 'mqr-bag')) || []; } catch { return []; } })()
    .filter(([id]) => MERCH.some(m => m.id === id)));
  const shelf = $('#shelf');
  if (shelf) {

  function renderMerch() {
    const list = MERCH.filter(m => merchFilter === 'all' || m.where === merchFilter);
    shelf.innerHTML = list.map(m => `
      <article class="item wild" style="--r:${m.r}">
        <div class="item-img">
          <img data-slot="${m.slot}" alt="${m.name}">
          <span class="info item-badge ${m.where}">${m.where === 'online' ? 'ONLINE PRE-ORDER' : 'ONSITE ONLY'}</span>
        </div>
        <div class="item-body">
          <h3>${m.name}</h3>
          <p>${m.desc}</p>
          <div class="item-foot">
            <span class="item-price">${won(m.price)}</span>
            ${m.where === 'online'
              ? `<button type="button" class="btn btn-pink btn-sm" data-add="${m.id}">ADD TO BAG</button>`
              : `<span class="info" style="font-size:12px;color:var(--yellow)">AT THE BOOTH</span>`}
          </div>
        </div>
      </article>`).join('');
    hydrateSlots(shelf);
    $$('[data-add]', shelf).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.add;
      bag.set(id, (bag.get(id) || 0) + 1);
      renderBag();
      beep(520, .07, 'triangle', .06);
      toast('ADDED TO BAG');
    }));
  }
  renderMerch();

  $$('#merchPills .pill').forEach(p => p.addEventListener('click', () => {
    $$('#merchPills .pill').forEach(x => x.classList.remove('on'));
    p.classList.add('on'); merchFilter = p.dataset.where; renderMerch();
  }));
  }

  function renderBag() {
    let count = 0, total = 0;
    const rows = [];
    bag.forEach((q, id) => {
      const m = MERCH.find(x => x.id === id);
      count += q; total += m.price * q;
      rows.push(`<div class="bag-row"><div><b>${m.name}</b><small>${won(m.price * q)}</small></div>
        <div class="bag-q"><button type="button" data-d="-1" data-id="${id}">−</button><span>${q}</span><button type="button" data-d="1" data-id="${id}">+</button></div></div>`);
    });
    $('#bagCount').textContent = count;
    $('#bagItems').innerHTML = rows.length ? rows.join('') : '<p class="demo-note">Your bag is empty. Pre-order items appear here.</p>';
    $('#bagTotal').textContent = won(total);
    $$('.bag-q button').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id, nq = (bag.get(id) || 0) + Number(b.dataset.d);
      nq <= 0 ? bag.delete(id) : bag.set(id, nq);
      renderBag();
    }));
    store('localStorage', 'mqr-bag', JSON.stringify([...bag]));
  }
  renderBag();
  $('#bagBtn').addEventListener('click', () => { $('#bagMsg').hidden = true; openOverlay('#bagOverlay'); });
  $('#checkout').addEventListener('click', () => {
    if (!bag.size) return toast('YOUR BAG IS EMPTY');
    const msg = $('#bagMsg');
    msg.textContent = `PRE-ORDER RESERVED UNDER MASK ${maskCode || newCode()}. PICK UP AT THE MERCH BOOTH WITH YOUR MASK NUMBER.`;
    msg.hidden = false;
    bag.clear(); renderBag();
  });

  /* ---------- 16. OVERLAYS + IDLE TAUNT + "TAKE OFF YOUR MASK" ---------- */
  function openOverlay(sel) { $(sel).hidden = false; }
  function closeOverlays() { $$('.overlay').forEach(o => { o.hidden = true; }); }
  $$('[data-close]').forEach(b => b.addEventListener('click', closeOverlays));
  $$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOverlays(); }));

  let idleTimer;
  function bumpIdle() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    if (!reduced && !document.body.classList.contains('unmasked')) {
      idleTimer = setTimeout(() => document.body.classList.add('idle'), 15000);
    }
  }
  ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, bumpIdle, { passive: true }));
  bumpIdle();

  const unmaskedBar = $('#unmaskedBar');
  $('#unmaskBtn').addEventListener('click', () => {
    document.body.classList.add('unmasked');
    document.body.classList.remove('idle');
    if (vChar) {
      vChar.textContent = 'V';
      vChar.classList.remove('v-glitch');
      delete vChar.dataset.vGlitching;
    }
    unmaskedBar.hidden = false;
  });
  $('#remaskBtn').addEventListener('click', () => {
    document.body.classList.remove('unmasked');
    unmaskedBar.hidden = true;
    bumpIdle();
  });

  hydrateSlots();
})();
