// How It Works: someone pushes a fertilizer spreader down a strip of thin, weedy lawn as the
// visitor scrolls. The grass fills in green behind it and each step lights up as it goes by.
// It feeds the lawn and never cuts it: DoctorLawn doesn't mow. Two turf textures are painted
// once (dry and fed); a frame is a few image copies, the spreader, and the granules in the air.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const TILE = 360;                     // length of the repeating patch of blades
const PAD = 26;                       // room around the turf, so nothing clips at its edge

export function createSpreader({ wrap, steps, still }) {
  const turf = document.createElement('div');
  turf.className = 'turf';
  turf.setAttribute('aria-hidden', 'true');
  const canvas = turf.appendChild(document.createElement('canvas'));
  wrap.prepend(turf);
  wrap.classList.add('has-turf');
  const ctx = canvas.getContext('2d');
  const vertical = matchMedia('(max-width: 960px)');

  let dry, fed, len = 0, band = 0, dpr = 1, marks = [];
  let target = still ? 1 : 0, pos = target, bits = [], raf = 0, last = 0, visible = false, job = 0;

  // Turf is always painted lying down (length along x); phones just rotate the context.
  // One tile of blades repeats along the strip: painting every blade stalls the first scroll.
  function paint(green) {
    const w = Math.ceil(TILE * dpr), h = Math.ceil(band * dpr);
    const tile = Object.assign(document.createElement('canvas'), { width: w, height: h });
    let g = tile.getContext('2d');
    g.scale(dpr, dpr);
    g.fillStyle = green ? '#356912' : '#75683a';               // soil shows through the thin lawn
    g.fillRect(0, 0, TILE + 1, band + 1);
    let s = green ? 11 : 29;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const tones = green ? ['#3f7a16', '#4d8f1c', '#5ea524', '#6fb62a', '#82c83a'] : ['#8d7f45', '#a3944f', '#6f7434', '#b5a55f', '#7f8a3c'];
    g.lineCap = 'round'; g.lineWidth = green ? 1.7 : 1.25;
    const n = TILE * band / (green ? 9 : 30);
    for (let from = 0; from < n; from += 100) {                // small mixed batches, so tones overlap evenly
      g.strokeStyle = tones[from / 100 % tones.length]; g.beginPath();
      for (let i = from; i < Math.min(n, from + 100); i++) {
        const x = rnd() * TILE, y = rnd() * band, a = rnd() * TAU, l = green ? 6 + rnd() * 7 : 4 + rnd() * 7;
        const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
        g.moveTo(x, y); g.lineTo(x + dx, y + dy);
        const wrap = x + dx > TILE - 2 ? -TILE : x + dx < 2 ? TILE : 0;    // carry blades across the seam
        if (wrap) { g.moveTo(x + wrap, y); g.lineTo(x + wrap + dx, y + dy); }
      }
      g.stroke();
    }
    const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(len * dpr), height: h });
    g = c.getContext('2d');
    for (let x = 0; x < c.width; x += w) g.drawImage(tile, x, 0);
    g.scale(dpr, dpr);
    if (!green) for (let i = 0; i < len / 34; i++) {           // dandelions, never repeating
      const x = rnd() * len, y = 8 + rnd() * (band - 16), r = 2.4 + rnd() * 1.8;
      g.fillStyle = '#c99a12'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.fillStyle = '#f2cf3a'; g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.fill();
    }
    return c;
  }

  // createImageBitmap makes the browser do the drawing now, while the strip is still off screen,
  // not on the frame it first appears. Until then any earlier turf stays up, stretched to fit.
  async function repaint() {
    const id = ++job, next = [];
    for (const green of [false, true]) {
      await new Promise(requestAnimationFrame);
      if (id !== job) return;
      next.push(await createImageBitmap(paint(green)));
    }
    if (id !== job) return;
    [dry, fed] = next;
    draw();
  }

  function layout() {
    const box = turf.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round((box.width + PAD * 2) * dpr);
    canvas.height = Math.round((box.height + PAD * 2) * dpr);
    const l = vertical.matches ? box.height : box.width, b = vertical.matches ? box.width : box.height;
    if (Math.abs(l - len) > 1 || Math.abs(b - band) > 1) { len = l; band = b; repaint(); }
    marks = steps.map(li => {
      const r = li.getBoundingClientRect();
      return vertical.matches ? (r.top + 24 - box.top) / box.height : (r.left + 24 - box.left) / box.width;
    });
    draw();
  }

  // Seen from above, facing right, centred on the axle: hopper, handle, and whoever is pushing.
  function spreader(g, s, x) {
    const stride = Math.sin(x / s * 0.075);
    const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    const line = (w, tone, ...p) => { g.strokeStyle = tone; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    g.save(); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
    g.fillStyle = 'rgba(10, 20, 4, 0.3)';                                             // shadow
    g.beginPath(); g.roundRect(-20, -26, 50, 64, 14); g.ellipse(-82, 6, 18, 28, 0, 0, TAU); g.fill();
    box(-90 + stride * 15, -16, 24, 11, 5, '#3a2a1a'); box(-90 - stride * 15, 5, 24, 11, 5, '#3a2a1a');   // boots
    line(5, '#0c0c0c', 0, -34, 0, 34);                                                // axle
    for (const y of [-41, 29]) {                                                      // wheels, tread turning
      box(-17, y, 34, 12, 5, '#0c0c0c');
      for (let t = ((x / s) % 8 + 8) % 8 - 14; t < 14; t += 8) line(1.6, '#3d3d3d', -t, y + 2.5, -t, y + 9.5);
    }
    line(4, '#d9ddd2', -18, -11, -54, -17); line(4, '#d9ddd2', -18, 11, -54, 17);     // handle
    line(6, '#0c0c0c', -54, -21, -54, 21);
    box(-23, -25, 48, 50, 13, '#141414'); box(-20, -22, 42, 44, 10, '#78BE20'); box(-15, -17, 32, 34, 7, '#cfc296');   // hopper, full
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#f3ebcf' : '#a8985f'; g.beginPath(); g.arc(-11 + (i * 7.3) % 25, -13 + (i * 11.9) % 27, 1.7, 0, TAU); g.fill(); }
    line(9, '#262626', -80, -20, -68, -23, -56, -16); line(9, '#262626', -80, 20, -68, 23, -56, 16);   // sleeves
    g.fillStyle = '#e8eae3'; for (const y of [-15, 15]) { g.beginPath(); g.arc(-54, y, 5, 0, TAU); g.fill(); }   // gloves
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(-82, 0, 12, 25, 0, 0, TAU); g.fill();   // shoulders
    g.fillStyle = '#4d7a15'; g.beginPath(); g.ellipse(-69, 0, 9, 9.5, 0, 0, TAU); g.fill();   // cap, brim first
    g.fillStyle = '#8fd433'; g.beginPath(); g.arc(-79, 0, 12, 0, TAU); g.fill();
    g.fillStyle = '#4d7a15'; g.beginPath(); g.arc(-79, 0, 2, 0, TAU); g.fill();
    g.restore();
  }

  function draw() {
    if (!dry) return;
    const g = ctx, x = pos * len, s = band / 96, k = fed.width / len;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (vertical.matches) g.setTransform(0, dpr, -dpr, 0, (PAD + band) * dpr, PAD * dpr);
    else g.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    g.drawImage(dry, 0, 0, len, band);
    // Fed grass comes in gradually behind the spreader; the fade closes up as it reaches the end.
    const fade = Math.min(x, 190 * s, (len - x) * 1.5), solid = x - fade, n = 24;
    const strip = (from, to) => { if (to - from > 0.1) g.drawImage(fed, from * k, 0, (to - from) * k, fed.height, from, 0, to - from, band); };
    strip(0, solid);
    for (let i = 0; i < n && fade > 1; i++) { const t = 1 - (i + 0.5) / n; g.globalAlpha = t * t * (3 - 2 * t); strip(solid + fade * i / n, solid + fade * (i + 1) / n); }
    for (const b of bits) {
      const t = 1 - (1 - clamp(b.age / 0.4, 0, 1)) ** 3;     // flung out, then settles and dissolves
      if (b.x + b.dx * t > len - 3) continue;                  // none past the end of the strip
      g.globalAlpha = clamp((b.life - b.age) * 2.5, 0, 1); g.fillStyle = b.tone;
      g.beginPath(); g.arc(b.x + b.dx * t, b.y + b.dy * t, b.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    if (x > 1) { g.save(); g.translate(Math.min(x, len - 30 * s), band / 2); spreader(g, s, x); g.restore(); }
    steps.forEach((li, i) => li.classList.toggle('is-done', pos >= marks[i] - 0.004));
  }

  function read() {
    const b = turf.getBoundingClientRect(), vh = innerHeight;
    target = vertical.matches ? (vh * 0.62 - b.top) / b.height : (vh * 0.86 - b.top) / (vh * 0.62);
    target = clamp(target, 0, 1);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const step = (target - pos) * (1 - Math.exp(-dt * 7));
    pos += step;
    const moved = Math.abs(step) * len;
    if (step > 0 && moved > 0.4 && pos < 0.995) for (let i = 0; i < Math.min(7, moved) && bits.length < 220; i++) {
      // A wide fan thrown ahead, plus the spreader's own speed, so fast scrolling can't outrun it.
      const s = band / 96, side = Math.random() * 2 - 1, reach = Math.sqrt(1 - side * side) * (20 + Math.random() * 70) * s;
      const carry = Math.min(step / dt * len * 0.3, 260 * s);
      bits.push({
        x: pos * len + 10 * s, y: band / 2, dx: reach + 12 * s + carry, dy: side * (band / 2 - 4), age: 0, life: 0.8 + Math.random() * 0.7,
        r: (1.3 + Math.random() * 0.9) * Math.max(s, 0.75), tone: ['#fff8df', '#f3ebcf', '#e2d6a8'][Math.random() * 3 | 0],
      });
    }
    bits = bits.filter(b => (b.age += dt) < b.life);
    draw();
    raf = Math.abs(target - pos) > 0.0004 || bits.length ? requestAnimationFrame(tick) : 0;
  }

  // Start painting a little before the section arrives.
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { layout(); if (!still) read(); }
  }, { rootMargin: '1400px 0px' }).observe(wrap);
  new ResizeObserver(() => { if (visible) layout(); }).observe(wrap);
  if (!still) addEventListener('scroll', () => { if (visible) read(); }, { passive: true });
}
