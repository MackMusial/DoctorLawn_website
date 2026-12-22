// How It Works: a mower drives down a strip of turf as the visitor scrolls, and each
// step lights up as it goes by. Two turf textures are painted once (uncut and cut);
// a frame is just two image copies, the mower, and whatever clippings are in the air.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const PAD = 26;                       // room around the turf for flying clippings

export function createMower({ wrap, steps, still }) {
  const turf = document.createElement('div');
  turf.className = 'turf';
  turf.setAttribute('aria-hidden', 'true');
  const canvas = turf.appendChild(document.createElement('canvas'));
  wrap.prepend(turf);
  wrap.classList.add('has-turf');
  const ctx = canvas.getContext('2d');
  const vertical = matchMedia('(max-width: 960px)');

  let long, short, len = 0, band = 0, dpr = 1, marks = [];
  let target = still ? 1 : 0, pos = target, bits = [], raf = 0, last = 0, visible = false;

  // Turf is always painted lying down (length along x); phones just rotate the context.
  function paint(cut) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(len * dpr); c.height = Math.ceil(band * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.fillStyle = cut ? '#4c8a1b' : '#4a5a22';
    g.fillRect(0, 0, len, band);
    let s = cut ? 11 : 29;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const tones = cut ? ['#5c9f22', '#6fb62a', '#437a18', '#82c83a', '#54941f'] : ['#5f6f2a', '#7d8238', '#3d4d1c', '#94904a', '#56702a', '#a39c55'];
    g.lineCap = 'round';
    const n = len * band / (cut ? 13 : 19);
    tones.forEach((tone, k) => {
      g.strokeStyle = tone; g.lineWidth = cut ? 1.1 : 1.35; g.beginPath();
      for (let i = k; i < n; i += tones.length) {
        const x = rnd() * len, y = rnd() * band;
        const a = cut ? (rnd() - 0.5) * 0.5 : rnd() * TAU, l = cut ? 3 + rnd() * 3 : 6 + rnd() * 9;
        g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      }
      g.stroke();
    });
    if (!cut) for (let i = 0; i < len / 34; i++) {          // dandelions, until the mower gets there
      const x = rnd() * len, y = 8 + rnd() * (band - 16), r = 2.4 + rnd() * 1.8;
      g.fillStyle = '#c99a12'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.fillStyle = '#f2cf3a'; g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.fill();
    }
    return c;
  }

  function layout() {
    const box = turf.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round((box.width + PAD * 2) * dpr);
    canvas.height = Math.round((box.height + PAD * 2) * dpr);
    const l = vertical.matches ? box.height : box.width, b = vertical.matches ? box.width : box.height;
    if (Math.abs(l - len) > 1 || Math.abs(b - band) > 1) { len = l; band = b; long = paint(false); short = paint(true); }
    marks = steps.map(li => {
      const r = li.getBoundingClientRect();
      return vertical.matches ? (r.top + 24 - box.top) / box.height : (r.left + 24 - box.left) / box.width;
    });
    draw();
  }

  // Seen from above, facing right, centred on the cutting deck.
  function mower(g, s) {
    g.save(); g.scale(s, s);
    const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    g.fillStyle = 'rgba(10, 20, 4, 0.28)'; g.beginPath(); g.roundRect(-64, -34, 92, 76, 14); g.fill();
    box(-56, -40, 26, 13, 4, '#0c0c0c'); box(-56, 27, 26, 13, 4, '#0c0c0c');         // drive wheels
    box(26, -29, 13, 8, 3, '#0c0c0c'); box(26, 21, 13, 8, 3, '#0c0c0c');             // casters
    box(-15, -42, 38, 84, 9, '#78BE20'); box(-11, -38, 30, 76, 6, '#8fd433');        // deck
    box(-62, -21, 74, 42, 10, '#141414'); box(-60, -15, 20, 30, 5, '#2a2a2a');       // body, engine
    box(-34, -12, 24, 24, 7, '#78BE20'); box(-37, -13, 7, 26, 4, '#4d7a15');         // seat
    g.strokeStyle = '#d9ddd2'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath();  // levers
    g.moveTo(-4, -14); g.lineTo(6, -8); g.moveTo(-4, 14); g.lineTo(6, 8); g.stroke();
    g.restore();
  }

  function draw() {
    if (!long) return;
    const g = ctx, x = pos * len, s = band / 96;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (vertical.matches) g.setTransform(0, dpr, -dpr, 0, (PAD + band) * dpr, PAD * dpr);
    else g.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    g.save(); g.beginPath(); g.rect(0, 0, x, band); g.clip(); g.drawImage(short, 0, 0, len, band); g.restore();
    g.save(); g.beginPath(); g.rect(x, 0, len - x + 1, band); g.clip(); g.drawImage(long, 0, 0, len, band); g.restore();
    for (const b of bits) {
      g.globalAlpha = clamp(b.life * 2.2, 0, 1); g.fillStyle = b.tone;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillRect(-3.4, -0.9, 6.8, 1.8); g.restore();
    }
    g.globalAlpha = 1;
    if (x > 1) { g.save(); g.translate(Math.min(x, len - 46 * s), band / 2 + Math.sin(x * 0.09) * 0.7); mower(g, s); g.restore(); }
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
    if (moved > 0.4 && bits.length < 150) for (let i = 0; i < Math.min(5, moved * 0.5); i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      bits.push({
        x: pos * len - 4, y: band / 2 + side * band * 0.4, a: Math.random() * TAU, spin: (Math.random() - 0.5) * 16,
        vx: -Math.sign(step) * (30 + Math.random() * 110), vy: side * (20 + Math.random() * 90), life: 0.5 + Math.random() * 0.4,
        tone: ['#78BE20', '#5c9f22', '#94904a', '#4d7a15'][Math.random() * 4 | 0],
      });
    }
    bits = bits.filter(b => (b.life -= dt) > 0);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.94; b.vy *= 0.94; b.a += b.spin * dt; }
    draw();
    raf = Math.abs(target - pos) > 0.0004 || bits.length ? requestAnimationFrame(tick) : 0;
  }

  // Paint the textures only once the section is close.
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { layout(); if (!still) read(); }
  }, { rootMargin: '400px 0px' }).observe(wrap);
  new ResizeObserver(() => { if (visible) layout(); }).observe(wrap);
  if (!still) addEventListener('scroll', () => { if (visible) read(); }, { passive: true });
}
