/* Tulasi Healthcare app launch, v2: menu, reveals, videos that play only while seen, and the rise of the 3D hands. */
(() => {
  // Add the store URLs here once the app is public. Until then the badges point to the download section.
  const STORE_LINKS = { 'app-store': '', 'google-play': '' };
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  window.__tulasi = true;
  if ((navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 4) root.classList.add('lite');

  document.querySelectorAll('[data-store]').forEach(a => {
    const url = STORE_LINKS[a.dataset.store];
    if (url) { a.href = url; a.rel = 'noopener'; }
  });

  // Menu
  const toggle = document.querySelector('.nav-toggle');
  const sheet = document.getElementById('sheet');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.hidden = !open;
  };
  if (toggle && sheet) {
    toggle.addEventListener('click', () => setMenu(sheet.hidden));
    sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); toggle.focus(); } });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  // Reveals
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-rv]').forEach(el => io.observe(el));
  } else {
    $$('[data-rv]').forEach(el => el.classList.add('in'));
  }

  // Recordings play only while on screen, and never with reduced motion
  if (motion && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    }), { threshold: .35 });
    $$('video[data-play]').forEach(v => vio.observe(v));
  }

  // The hands rise once, when first seen. Without motion they rest fully cupped (hands.js default).
  if (motion) {
    const ease = t => 1 - Math.pow(1 - t, 3);
    const rise = (el, delay, dur) => {
      const st = el.__h || (el.__h = { rise: 0 });
      const t0 = performance.now() + delay;
      const step = now => {
        const t = Math.min(Math.max((now - t0) / dur, 0), 1);
        st.rise = ease(t);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    $$('[data-hands]').forEach(el => {
      el.__h = { rise: 0 };
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        rise(el, el.closest('.hero') ? 300 : 150, el.closest('.hero') ? 2600 : 1800);
      }, { threshold: .2 });
      io.observe(el);
    });
  }
})();
