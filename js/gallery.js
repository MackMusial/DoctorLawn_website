// Gallery: a pinned filmstrip on wide screens, and a lightbox that each photo grows into.
// Works with any <figure> in the grid, including a plain <img> added from the template.

const root = document.documentElement;
const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export function createGallery({ still }) {
  const section = document.getElementById('gallery');
  const grid = document.getElementById('gallery-grid');
  if (!section || !grid) return;

  const shots = [...grid.querySelectorAll('.gallery-item')].map(figure => {
    const media = figure.querySelector('picture') ?? figure.querySelector('img');
    const img = figure.querySelector('img');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shot';
    button.setAttribute('aria-haspopup', 'dialog');
    media.replaceWith(button);
    button.append(media);
    return { figure, button, img, caption: figure.querySelector('figcaption')?.textContent ?? '' };
  });

  // ── Filmstrip ───────────────────────────────────────────
  // CSS drives the travel from the section's own view timeline, so it runs off the main
  // thread. This only tells it how far to go. Without scroll timelines, the grid stays.
  const wide = matchMedia('(min-width: 961px) and (min-height: 600px) and (hover: hover)');
  const canPin = !still && CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 100%');
  let travel = 0;
  function measure() {
    const on = canPin && wide.matches;
    section.classList.toggle('is-strip', on);
    if (!on) { section.style.height = ''; return; }
    travel = Math.max(0, grid.scrollWidth - root.clientWidth);
    section.style.setProperty('--travel', `${-travel}px`);
    section.style.height = `${travel + innerHeight}px`;
  }
  measure();
  addEventListener('resize', measure);
  wide.addEventListener('change', measure);
  document.fonts?.ready.then(measure);

  // Tabbing to a photo that is off to the side scrolls the page to where it is on screen.
  grid.addEventListener('focusin', e => {
    if (!section.classList.contains('is-strip') || !e.target.matches(':focus-visible')) return;
    const f = e.target.closest('.gallery-item');
    const x = Math.min(travel, Math.max(0, f.offsetLeft - (root.clientWidth - f.offsetWidth) / 2));
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + x, behavior: 'smooth' });
  });

  // ── Lightbox ────────────────────────────────────────────
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = `
    <figure><div class="lightbox-frame"><img alt=""></div><figcaption aria-live="polite"></figcaption></figure>
    <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">${icon('arrow-right', 'flip')}</button>
    <button type="button" class="lightbox-btn lightbox-next" autofocus aria-label="Next photo">${icon('arrow-right')}</button>
    <button type="button" class="lightbox-btn lightbox-close" aria-label="Close photo">${icon('x')}</button>`;
  document.body.append(box);
  const frame = box.querySelector('.lightbox-frame'), big = box.querySelector('img'), caption = box.querySelector('figcaption');
  let at = 0, busy = false;

  const largest = img => {
    const set = img.closest('picture')?.querySelector('source')?.srcset || img.srcset;
    return set ? set.split(',').map(s => s.trim().split(/\s+/)).sort((a, b) => parseInt(b[1]) - parseInt(a[1]))[0][0] : img.src;
  };
  function show(i) {
    at = (i + shots.length) % shots.length;
    const { img, caption: text } = shots[at];
    big.src = img.currentSrc || img.src;                       // already loaded, so it's instant...
    big.alt = img.alt;
    big.width = img.getAttribute('width'); big.height = img.getAttribute('height');
    frame.style.setProperty('--ratio', big.width / big.height);
    caption.textContent = text;
    const full = new Image(), index = at;
    full.onload = () => { if (at === index && box.open) big.src = full.src; };   // ...then sharpened
    full.src = largest(img);
  }

  // The photo is one element to the eye: name it on both sides and let the browser morph it.
  async function morph(from, to, change, kind) {
    if (still || !document.startViewTransition) return change();
    busy = true;
    root.dataset.vt = kind;
    if (from) from.style.viewTransitionName = 'photo';
    const vt = document.startViewTransition(() => {
      if (from) from.style.viewTransitionName = '';
      change();
      const el = to();
      if (el) el.style.viewTransitionName = 'photo';
    });
    try { await vt.finished; } finally {
      frame.style.viewTransitionName = '';
      shots.forEach(s => { s.button.style.viewTransitionName = ''; });
      delete root.dataset.vt; busy = false;
    }
  }
  const inView = el => { const r = el.getBoundingClientRect(); return r.width && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
  const open = i => { if (!busy) morph(shots[i].button, () => frame, () => { show(i); box.showModal(); root.classList.add('lightbox-open'); }, 'photo'); };
  const close = () => {
    if (busy || !box.open) return;
    const { button } = shots[at];
    morph(frame, () => (inView(button) ? button : null), () => { box.close(); }, 'photo');
  };
  const go = dir => { if (!busy) morph(null, () => null, () => show(at + dir), dir > 0 ? 'next' : 'prev'); };

  shots.forEach((s, i) => s.button.addEventListener('click', () => open(i)));
  box.addEventListener('close', () => { root.classList.remove('lightbox-open'); shots[at].button.focus({ preventScroll: true }); });
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.querySelector('.lightbox-prev').addEventListener('click', () => go(-1));
  box.querySelector('.lightbox-next').addEventListener('click', () => go(1));
  box.querySelector('.lightbox-close').addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'FIGURE') close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  let startX = null;
  frame.addEventListener('pointerdown', e => { startX = e.clientX; });
  box.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX; startX = null;
    if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
  });
}
