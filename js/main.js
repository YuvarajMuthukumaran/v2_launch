/* Tulasi Healthcare app launch, v2: menu, word-by-word headlines, reveals, loops that rest off screen, scroll depth, the hero tilt, videos that play only while seen, and the rise of the 3D hands. */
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

  // Headlines arrive word by word. The heading keeps its full text as its name.
  if (motion) {
    $$('.h1[data-words], [data-rv] .h2, [data-rv] .h3, [data-rv].h2').forEach(h => {
      const label = h.textContent.replace(/\s+/g, ' ').trim();
      let i = 0;
      const frag = document.createDocumentFragment();
      Array.from(h.childNodes).forEach(n => {
        if (n.nodeType !== 3) { frag.appendChild(n); return; }
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.setAttribute('aria-hidden', 'true');
          const inner = document.createElement('span');
          inner.style.setProperty('--i', i++);
          inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
      });
      h.textContent = '';
      h.appendChild(frag);
      h.setAttribute('aria-label', label);
    });
    $$('[data-st]').forEach(l => Array.from(l.children).forEach((c, i) => c.style.setProperty('--i', i)));
    $$('.hero-index li').forEach((c, i) => c.style.setProperty('--i', i));
    let k = 0;
    $$('.perms .on').forEach(li => li.style.setProperty('--i', k++));
  }

  // The journal line types itself once its card is seen
  const typeLine = card => {
    const t = card.querySelector('[data-type]');
    if (!t || t.dataset.done) return;
    t.dataset.done = '1';
    const text = t.dataset.type;
    t.textContent = '';
    let n = 0;
    const tick = () => { t.textContent = text.slice(0, ++n); if (n < text.length) setTimeout(tick, 48 + Math.random() * 60); };
    setTimeout(tick, 900);
  };

  // Reveals
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.classList.contains('t-journal')) typeLine(e.target);
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-rv], [data-st]').forEach(el => io.observe(el));

    // Loops run only while on screen
    const lio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('play', e.isIntersecting)), { threshold: 0 });
    $$('[data-loop]').forEach(el => lio.observe(el));
  } else {
    $$('[data-rv], [data-st]').forEach(el => el.classList.add('in'));
  }

  // Scroll depth: the hero copy lifts away, the hero phone trails, and section phones drift against the scroll
  if (motion && !root.classList.contains('lite')) {
    const hero = document.querySelector('.hero');
    const copy = document.querySelector('.hero-copy');
    const vis = document.querySelector('.hero-visual');
    const drifters = $$('.split-media .phone, .assess-media .phone, .sos-media .phone');
    const small = window.matchMedia('(max-width: 900px)');
    let queued = false;
    const frame = () => {
      queued = false;
      const vh = window.innerHeight;
      const y = window.scrollY;
      if (hero && y < hero.offsetHeight) {
        const f = small.matches ? .5 : 1;
        copy.style.translate = '0 ' + (y * .22 * f).toFixed(1) + 'px';
        copy.style.opacity = Math.max(0, 1 - y / (vh * .9)).toFixed(3);
        vis.style.translate = '0 ' + (y * .1 * f).toFixed(1) + 'px';
      }
      const k = small.matches ? .05 : .09;
      drifters.forEach(p => {
        const r = p.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        p.style.translate = '0 ' + (((r.top + r.height / 2) - vh / 2) * -k).toFixed(1) + 'px';
      });
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();

    // The hero phone leans toward the cursor, on devices with a mouse
    const phone = document.querySelector('.hv .phone');
    if (phone && hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
      const loop = () => {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        phone.style.setProperty('--rx', cy.toFixed(2) + 'deg');
        phone.style.setProperty('--ry', cx.toFixed(2) + 'deg');
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > .01) requestAnimationFrame(loop); else run = false;
      };
      const go = () => { if (!run) { run = true; requestAnimationFrame(loop); } };
      hero.addEventListener('pointermove', e => {
        const r = phone.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2))) * 7;
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2))) * -5;
        go();
      });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
    }
  }

  // Recordings play only while on screen, and never with reduced motion
  if (motion && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    }), { threshold: .35 });
    $$('video[data-play]').forEach(v => vio.observe(v));
  }

  // The 3D hands: fetched only after the page has loaded and the main thread is free, and only on devices with a
  // graphics chip. Software GL (no GPU) keeps the flat SVG hands, which it can draw without stalling the page.
  const handsEls = $$('[data-hands]');
  const flatHands = () => handsEls.forEach(el => { el.classList.add('no-gl'); el.dispatchEvent(new Event('hands:ready')); });
  const hardwareGL = () => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return false;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    } catch (e) { return false; }
  };
  const loadHands = () => {
    const meta = document.querySelector('meta[name="tulasi-hands"]');
    if (!handsEls.length || !meta) return;
    if (!hardwareGL()) return flatHands();
    const s = document.createElement('script');
    s.type = 'module';
    s.src = meta.getAttribute('data-src');
    s.onerror = flatHands;
    document.head.appendChild(s);
  };
  const whenIdle = cb => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 1200 }) : setTimeout(cb, 200));
  if (document.readyState === 'complete') whenIdle(loadHands);
  else window.addEventListener('load', () => whenIdle(loadHands), { once: true });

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
    // hands.js loads after the page, so each rise waits for its scene to be ready as well as seen
    const ready = el => new Promise(done => {
      if (el.classList.contains('gl-on') || el.classList.contains('no-gl')) return done();
      el.addEventListener('hands:ready', done, { once: true });
      setTimeout(done, 8000);
    });
    handsEls.forEach(el => {
      el.__h = { rise: 0 };
      const hero = !!el.closest('.hero');
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        ready(el).then(() => rise(el, hero ? 120 : 150, hero ? 2600 : 1800));
      }, { threshold: .2 });
      io.observe(el);
    });
  }
})();
