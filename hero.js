/* MASQUERAVE 2027 — hero. Title, date and face share one canvas, so a tear runs through all of them.
   Night theme only; the real <h1> stays in the page for layout, screen readers and search. */
(() => {
  const $ = s => document.querySelector(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-aspect-ratio:3/2)');
  const PINK = '#EA43D0', GREEN = '#86F060', MINT = '#73EFEB', WHITE = '#F5F0FF';

  /* ---------- hero: calm until touched, then title and face tear together ---------- */
  const hero = $('.hero'), h1 = $('#heroTitle'), dateEl = $('.hero-date'), mk = () => document.createElement('canvas');
  const cv = mk(), cx = cv.getContext('2d'); $('.hero-bg').append(cv);
  const face = new Image(), paper = new Image(), wear = new Image();   // paper = the title printed on crumpled paper
  const base = mk(), bits = mk(), ink = {}, TW = 2170;               // base = face + title at rest, ink = the title alone in each colour
  let D = 1, W = 0, H = 0, box = null, ready = false, force = 0, cxp = 0, cyp = 0, over = false, timer = 0, last = null;

  const EM = 420, PAD = 24;                  // how title-paper.webp was drawn: 420px letters, 24px margin
  const paintTitle = colour => {
    const c = mk(); c.width = W; c.height = H; const g = c.getContext('2d'), o = hero.getBoundingClientRect(), r = h1.getBoundingClientRect();
    g.scale(D, D); g.fillStyle = WHITE; g.textBaseline = 'alphabetic';
    if (!narrow.matches) {                   // the date line breaks with the title (on phones it sits in its own black box)
      const ds = getComputedStyle(dateEl), r = dateEl.getBoundingClientRect(); g.font = `${ds.fontWeight} ${ds.fontSize} ${ds.fontFamily}`; g.letterSpacing = ds.letterSpacing;
      const s = dateEl.textContent.toUpperCase(), m = g.measureText(s);
      g.fillText(s, r.left - o.left, r.top - o.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
    }
    g.globalCompositeOperation = 'destination-out'; g.drawImage(wear, r.left - o.left, dateEl.getBoundingClientRect().top - o.top, 900, 150); g.globalCompositeOperation = 'source-over';
    const k = r.width / TW; g.drawImage(paper, r.left - o.left - PAD * k, r.top - o.top - PAD * k, paper.width * k, paper.height * k);
    if (colour !== WHITE) { g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, W, H); }
    return c;
  };
  const row = (g, src, y, h, dx) => g.drawImage(src, 0, y, W, h, dx, y, W, h);

  function layout() {
    D = Math.min(2, devicePixelRatio || 1); W = Math.round(hero.clientWidth * D); H = Math.round(hero.clientHeight * D);
    for (const c of [cv, base]) { c.width = W; c.height = H; }
    for (const k of [WHITE, PINK, GREEN, MINT]) ink[k] = paintTitle(k);
    const r = h1.getBoundingClientRect(), o = hero.getBoundingClientRect();
    const top = narrow.matches ? r.top : dateEl.getBoundingClientRect().top - 8;
    box = { x: (r.left - o.left) * D, y: (top - o.top) * D, w: r.width * D, h: (r.bottom - top) * D };
    ready = true;
    const b = base.getContext('2d'), n = narrow.matches, fh = H * (n ? .72 : 1.25), fw = fh * face.width / face.height;
    b.drawImage(face, n ? Math.min(W - fw * .9, (W - fw) / 2 + fw * .02) : W - fw * .95, n ? H * .265 : H * .05, fw, fh);
    b.drawImage(ink[WHITE], 0, 0); draw();   // at rest everything is clean
  }

  function draw() {
    cx.clearRect(0, 0, W, H); cx.drawImage(base, 0, 0);
    if (force < 1) return;
    const f = force * D, reach = (60 + force * .5) * D;
    for (let i = 0; i < 12; i++) {                      // rows ripped sideways, right across title and face
      const h = Math.round(R(2, 20) * D), y = Math.round(Math.max(0, Math.min(H - h, cyp + R(-reach, reach)))), dx = R(-f, f);
      cx.clearRect(0, y, W, h); row(cx, base, y, h, dx);
      if (Math.random() < .55) { cx.globalCompositeOperation = 'destination-over'; row(cx, ink[pick([PINK, GREEN, MINT])], y, h, dx + R(-16, 16) * D); cx.globalCompositeOperation = 'source-over'; }
      if (Math.random() < .4) cx.drawImage(base, Math.max(0, Math.min(W - 3, cxp + R(-160, 160) * D)), y, 2, h, cxp + R(-220, 60) * D, y, R(60, 260) * D, h); // smeared pixels
    }
    if (over) {                                        // noise eats the letters around the cursor
      const s = Math.round(320 * D), x0 = Math.round(cxp - s / 2), y0 = Math.round(cyp - s / 2); bits.width = bits.height = s; const g = bits.getContext('2d');
      for (let i = 0; i < 900; i++) {
        const a = R(0, 6.283), d = Math.sqrt(Math.random()) * s * .46;
        g.fillStyle = Math.random() < .5 ? '#000' : pick([PINK, GREEN, GREEN, MINT]);
        g.fillRect(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d * .8, R(2, 22) * D, R(1, 4) * D);
      }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(ink[WHITE], -x0, -y0); cx.drawImage(bits, x0, y0);
    }
  }
  const tick = () => {
    draw(); force *= .84; if (over) force = Math.max(force, 14);
    timer = force > 1 ? setTimeout(tick, 48) : (force = 0, draw(), 0);
  };
  const kick = (x, y, f) => {
    if (still || !ready || document.body.classList.contains('unmasked')) return;
    cxp = x * D; cyp = y * D; force = Math.min(120, Math.max(force, f)); if (!timer) tick();
  };
  hero.addEventListener('pointermove', e => {
    const o = hero.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top;
    over = !!box && x * D > box.x - 20 * D && x * D < box.x + box.w + 20 * D && y * D > box.y && y * D < box.y + box.h;
    kick(x, y, last ? Math.hypot(x - last[0], y - last[1]) * 2 : 12); last = [x, y];
  });
  hero.addEventListener('pointerleave', () => { over = false; last = null; });
  hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') over = false; });
  let sy = scrollY; addEventListener('scroll', () => { if (matchMedia('(pointer: coarse)').matches && box) kick(hero.clientWidth / 2, (box.y + box.h * .5) / D, Math.abs(scrollY - sy) * 1.5); sy = scrollY; }, { passive: true });

  face.src = 'assets/hero/face.webp';
  paper.src = 'assets/hero/title-paper.webp'; wear.src = 'assets/hero/wear.webp';
  Promise.all([face.decode(), paper.decode(), wear.decode(), document.fonts.ready]).then(() => {
    layout(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(layout, 120); });
  });
})();
