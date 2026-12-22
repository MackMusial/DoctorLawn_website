// DoctorLawn motion. No library: view transitions, scroll timelines, the Web Animations
// API and one WebGL canvas. Everything here is an extra. If this file never runs, or the
// visitor prefers reduced motion, the page is complete and nothing stays hidden.
import { mowFrames } from './mow.js';
import { createGallery } from './gallery.js';
import { createSpreader } from './spreader.js';

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';           // --ease-out in style.css
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ── The lawn: after first paint, never in its way ─────────
const noLawn = () => root.classList.add('no-gl');       // shows the still picture instead
if (navigator.connection?.saveData) noLawn();
else requestAnimationFrame(() => setTimeout(() => {
  import('./lawn.js').then(m => m.createLawn({ still })).catch(noLawn);
}));

createGallery({ still });
const stepsWrap = document.querySelector('.steps-wrap');
if (stepsWrap) createSpreader({ wrap: stepsWrap, steps: $$('.steps > li', stepsWrap), still });

if (!still) {
  root.classList.add('motion');

  // Runs once per element, and only for elements that start below the screen.
  const onEnter = (els, before, run, amount = 0.25) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); run(e.target);
    }), { threshold: amount, rootMargin: '0px 0px -8% 0px' });
    els.filter(el => el.getBoundingClientRect().top > innerHeight * 0.92).forEach(el => { before(el); io.observe(el); });
  };
  const byClass = (els, amount) => onEnter(els, el => el.classList.add('will-enter'), el => el.classList.add('has-entered'), amount);

  // Lists that draw themselves: rules are cut left to right, icons are drawn by their stroke.
  $$('.check-list, .service-grid, .quote-rows').forEach(list => [...list.children].forEach((li, i) => li.style.setProperty('--i', i)));
  byClass($$('.check-list, .service-grid'), 0.18);
  byClass($$('.quote-rows > *'), 0.3);

  // Photos are mown into view.
  const mowIn = (el, cols, duration = 1100) => {
    el.style.visibility = '';
    el.animate(mowFrames(cols), { duration, fill: 'backwards' });
  };
  const hide = el => { el.style.visibility = 'hidden'; };
  onEnter($$('.owner-photo'), hide, el => mowIn(el, 6, 1300), 0.2);
  onEnter($$('.why-mascot'), hide, el => mowIn(el, 5), 0.2);
  document.addEventListener('gallery:expand', e => $$('.is-extra .shot', e.target).forEach((s, i) => {
    s.animate(mowFrames(4), { duration: 800, delay: i * 90, fill: 'backwards' });
  }));

  // ── Split text ──────────────────────────────────────────
  const words = (p, wrap) => {
    const text = p.textContent;
    const parts = text.trim().split(/\s+/);
    p.replaceChildren(...parts.flatMap((w, i) => (i ? [' ', wrap(w, i)] : [wrap(w, i)])));
    return { count: parts.length, restore: () => { p.textContent = text; } };
  };

  // Jeff's statement inks in as it is read. Unread words already pass contrast.
  if (CSS.supports('animation-timeline: view()')) $$('.owner-quote p').forEach(p => {
    const { count } = words(p, (w, i) => { const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i); return s; });
    p.style.setProperty('--n', count);
    p.classList.add('is-inking');
  });

  // The featured review rises line by line, then goes back to being plain text.
  $$('.quote--featured blockquote p').forEach(p => {
    let split;
    onEnter([p], () => {
      split = words(p, w => {
        const mask = document.createElement('span'), inner = document.createElement('span');
        mask.className = 'word'; inner.textContent = w; mask.append(inner); return mask;
      });
      p.classList.add('is-split');
    }, () => {
      let line = -1, top = null;
      const runs = $$('.word', p).map(m => {
        if (m.offsetTop !== top) { top = m.offsetTop; line++; }
        return m.firstChild.animate([{ transform: 'translateY(112%)' }, { transform: 'none' }], { duration: 900, delay: line * 85, easing: EASE, fill: 'both' }).finished;
      });
      Promise.all(runs).then(() => { split.restore(); p.classList.remove('is-split'); }).catch(() => {});
    }, 0.35);
  });

  // The phone number rolls into place like a counter. The real text is never replaced for
  // assistive tech, and the link returns to plain text when the digits land.
  $$('.phone-big').forEach(link => {
    const text = link.textContent;
    let reels = [];
    onEnter([link], () => {
      const label = document.createElement('span'), dial = document.createElement('span');
      label.className = 'visually-hidden'; label.textContent = text;
      dial.className = 'dial'; dial.setAttribute('aria-hidden', 'true');
      [...text].forEach((ch, i) => {
        const cell = document.createElement('span');
        if (/\d/.test(ch)) {
          const reel = document.createElement('span'), rows = 7 + i;
          for (let k = rows; k >= 0; k--) { const d = document.createElement('span'); d.textContent = (+ch + k * 3) % 10; reel.append(d); }
          cell.className = 'dial-cell'; cell.append(reel); reels.push({ reel, rows, i });
        } else cell.textContent = ch;
        dial.append(cell);
      });
      link.replaceChildren(label, dial);
    }, () => {
      Promise.all(reels.map(({ reel, rows, i }) => reel.animate(
        [{ transform: 'translateY(0)' }, { transform: `translateY(${-rows / (rows + 1) * 100}%)` }],
        { duration: 1100 + i * 90, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)', fill: 'both' }).finished
      )).then(() => { link.textContent = text; }).catch(() => {});
    }, 0.4);
  });

  // ── Mown edges: dark bands arrive as uneven stripes and settle level ──
  if (CSS.supports('animation-timeline: view()')) $$('.why, .gallery, .contact').forEach(band => {
    const edge = document.createElement('div');
    edge.className = 'mown-edge'; edge.setAttribute('aria-hidden', 'true');
    [3, 1.4, 4.2, 2.2, 4.8, 1, 3.6, 2, 4.4, 1.6, 3.2, 1.2].forEach(h => { const s = document.createElement('span'); s.style.height = `${h}rem`; edge.append(s); });
    band.prepend(edge);
  });

  // ── Page wipe: a long jump mows the next section into view ──
  if (document.startViewTransition) document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || link.classList.contains('skip-link')) return;
    if (Math.abs(target.getBoundingClientRect().top) < innerHeight * 1.2) return;   // near enough to just scroll
    e.preventDefault();
    history.pushState(null, '', link.hash);
    root.dataset.vt = 'wipe';
    const vt = document.startViewTransition(() => {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      target.tabIndex = -1; target.focus({ preventScroll: true });
    });
    vt.ready.then(() => root.animate(mowFrames(innerWidth < 700 ? 5 : 9, 0.38), { duration: 950, pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(() => { if (root.dataset.vt === 'wipe') delete root.dataset.vt; });
  });

  // ── The hero sticker leans toward the pointer ─────────────
  const sticker = document.querySelector('.hero-sticker');
  if (sticker && matchMedia('(hover: hover)').matches) {
    const hero = document.querySelector('.hero-stage');
    hero.addEventListener('pointermove', e => {
      const r = sticker.getBoundingClientRect();
      sticker.style.setProperty('--rx', `${Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 420)) * -16}deg`);
      sticker.style.setProperty('--ry', `${Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 620)) * 20}deg`);
    }, { passive: true });
  }
}

root.dataset.motion = 'ready';
