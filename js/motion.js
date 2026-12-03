// DoctorLawn motion: list reveals and the gallery expand, driven by Motion.
// Loaded as a module after the page has rendered. If this file or the CDN fails,
// nothing is hidden: elements only get their "before" state right before they animate.
// The hero's focal moment is pure CSS (see "Motion" in css/style.css) so it can't wait on a fetch.
import { animate, inView, stagger } from "https://cdn.jsdelivr.net/npm/motion@14.14.0/+esm";

// Tokens, mirrored from :root in css/style.css.
const EASE_OUT = [0.16, 1, 0.3, 1];
const REVEAL_S = 0.5;          // reveal duration
const STEP_S = 0.06;           // list stagger
const STAGGER_CAP_S = 0.36;    // total stagger never exceeds this
const RISE_PX = 16;

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const step = n => stagger(Math.min(STEP_S, STAGGER_CAP_S / Math.max(n - 1, 1)));
const onScreen = el => {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
};

function reveal(items) {
  return animate(items, { opacity: [0, 1], y: [RISE_PX, 0] }, { duration: REVEAL_S, ease: EASE_OUT, delay: step(items.length) });
}

if (!reduce.matches) {
  // Only groups that read as lists get a reveal; sections themselves stay still.
  const lists = [
    '.check-list > li',
    '.service-grid > .service',
    '.steps > li',
    '.gallery-grid > .gallery-item:not(.is-extra)',
    '.quote-grid > .quote',
  ];

  for (const selector of lists) {
    const items = [...document.querySelectorAll(selector)];
    if (!items.length) continue;
    const group = items[0].parentElement;
    const box = group.getBoundingClientRect();
    if (onScreen(group) || box.bottom <= 0) continue;   // visible or already scrolled past: leave it be
    // ~25% visible, but never more than half a screen's worth, so tall groups on phones still trigger.
    const amount = Math.min(0.25, (window.innerHeight * 0.5) / Math.max(box.height, 1));
    animate(items, { opacity: 0, y: RISE_PX }, { duration: 0 });
    inView(group, () => { reveal(items); }, { amount }); // fires once
  }

  // "See More Results": the newly shown photos arrive as a list.
  document.addEventListener('gallery:expand', e => {
    const extras = [...e.target.querySelectorAll('.is-extra')];
    if (extras.length) reveal(extras);
  });
}

document.documentElement.dataset.motion = 'ready';
