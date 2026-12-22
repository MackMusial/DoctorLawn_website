// DoctorLawn: progressive enhancement only. Every piece of content is in the HTML
// and works without this file; this adds the mobile menu, scroll-spy, the service
// stripes and the gallery's "See More Results" toggle. Motion lives in js/motion.js.

(() => {
  const root = document.documentElement;

  // ── Mobile menu (disclosure) ──────────────────────────
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  const compact = window.matchMedia('(max-width: 1080px)');

  if (toggle && menu) {
    const links = [...menu.querySelectorAll('a')];
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    const setOpen = (open, { returnFocus = true } = {}) => {
      if (open === isOpen()) return;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', open);
      root.classList.toggle('menu-open', open);
      if (open) links[0]?.focus({ preventScroll: true });
      else if (returnFocus) toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener('click', () => setOpen(!isOpen()));
    links.forEach(a => a.addEventListener('click', () => setOpen(false, { returnFocus: false })));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) setOpen(false);
    });
    document.addEventListener('click', e => {
      if (isOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false, { returnFocus: false });
    });
    // Tabbing out of the open menu closes it.
    menu.addEventListener('focusout', e => {
      if (isOpen() && e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== toggle) {
        setOpen(false, { returnFocus: false });
      }
    });
    // Growing past the breakpoint leaves no hidden-open state behind.
    compact.addEventListener('change', e => { if (!e.matches) setOpen(false, { returnFocus: false }); });
  }

  // ── Header: transparent over the hero, solid once the page scrolls ──
  // An observer on a sentinel, not a scroll listener: no per-frame layout reads.
  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.nav-sentinel');
  if (header && sentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-solid', !entry.isIntersecting);
    }, { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` }).observe(sentinel);
    root.classList.add('nav-ready');
  }

  // ── Scroll-spy: mark the section in view ──────────────
  const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  // One green underline that glides between links instead of blinking from one to the next.
  const glide = document.createElement('li');
  glide.className = 'nav-glide';
  glide.setAttribute('role', 'presentation');
  menu?.append(glide);
  const moveGlide = () => {
    const a = navAnchors.find(n => n.classList.contains('active'));
    const show = a && !a.classList.contains('nav-cta');
    glide.classList.toggle('is-on', Boolean(show));
    if (show) glide.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
  };
  root.classList.add('has-glide');
  addEventListener('resize', moveGlide);
  (document.fonts?.ready ?? Promise.resolve()).then(moveGlide);
  const byId = new Map(navAnchors.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const current = byId.get(entry.target.id);
      if (!current) return;
      navAnchors.forEach(a => {
        const on = a === current;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      moveGlide();
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  document.querySelectorAll('section[id]').forEach(s => spy.observe(s));

  // ── Services: five stripes, one open at a time ────────
  // Without this, services are a plain grid with everything showing.
  const services = document.querySelector('.service-grid');
  if (services) {
    const items = [...services.querySelectorAll('.service')].map((li, i) => {
      const heading = li.querySelector('h3'), body = li.querySelector('.service-body');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'service-toggle';
      button.textContent = heading.textContent;
      body.id = `service-${i + 1}`;
      button.setAttribute('aria-controls', body.id);
      heading.replaceChildren(button);
      return { li, button };
    });
    const stacked = window.matchMedia('(max-width: 760px)');
    const set = (item, open) => {
      item.li.classList.toggle('is-open', open);
      item.button.setAttribute('aria-expanded', String(open));
    };
    const only = item => items.forEach(it => set(it, it === item));
    services.classList.add('is-stripes');
    // Closed stripes are clipped, and lazy loading counts clipped photos as off screen.
    // Fetch all five a little before the section arrives instead.
    const photos = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      photos.disconnect();
      services.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    }, { rootMargin: '1200px 0px' });
    photos.observe(services);
    only(items[0]);
    items.forEach(item => {
      // Stacked on phones, stripes open and close on their own so nothing jumps under the thumb.
      item.button.addEventListener('click', () => (stacked.matches ? set(item, !item.li.classList.contains('is-open')) : only(item)));
      // With a mouse, resting on a stripe opens it; passing over doesn't.
      let rest;
      item.li.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && !stacked.matches) rest = setTimeout(() => only(item), 110);
      });
      item.li.addEventListener('pointerleave', () => clearTimeout(rest));
    });
    stacked.addEventListener('change', e => { if (!e.matches) only(items.find(it => it.li.classList.contains('is-open')) ?? items[0]); });
  }

  // ── Gallery: "See More Results" ───────────────────────
  const grid = document.getElementById('gallery-grid');
  const more = document.getElementById('gallery-toggle');
  if (grid && more) {
    more.addEventListener('click', () => {
      const open = grid.classList.toggle('is-expanded');
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show Fewer Results' : 'See More Results';
      if (open) grid.dispatchEvent(new CustomEvent('gallery:expand', { bubbles: true }));
      else more.scrollIntoView({ block: 'nearest' });
    });
  }
})();
