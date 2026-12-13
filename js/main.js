/* Tulasi Healthcare app launch, v2: motion and interaction.
   Plain JavaScript on top of GSAP, ScrollTrigger and Lenis. Everything degrades to a readable static page. */
(() => {
  'use strict';

  /* Store links: add the live App Store and Google Play URLs here when the listings are public. */
  const STORE_LINKS = { 'app-store': '', 'google-play': '' };

  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const mq = q => window.matchMedia(q).matches;

  const reduce = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !reduce && !!gsap && !!ST;

  window.__tulasi = true;
  root.classList.remove('no-js');
  root.classList.add('js');
  root.classList.toggle('motion', motion);
  if ((navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 4) root.classList.add('lite');

  /* ---------- Store links ---------- */
  $$('a[data-store]').forEach(a => {
    const url = STORE_LINKS[a.dataset.store];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- Devices: give every phone real thickness ---------- */
  const EDGES = root.classList.contains('lite') ? 4 : 7;
  $$('[data-dev]').forEach(dev => {
    const frag = d.createDocumentFragment();
    const back = d.createElement('div');
    back.className = 'dev-back';
    frag.appendChild(back);
    for (let i = 0; i < EDGES; i++) {
      const e = d.createElement('span');
      e.className = 'dev-edge';
      e.style.setProperty('--z', (i / (EDGES - 1) - .5).toFixed(3));
      frag.appendChild(e);
    }
    dev.insertBefore(frag, dev.firstChild);
  });

  /* ---------- Video helpers ---------- */
  const play = v => {
    if (!v || v.tagName !== 'VIDEO') return;
    if (v.preload === 'none') { v.preload = 'auto'; }
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const pause = v => { if (v && v.tagName === 'VIDEO' && !v.paused) v.pause(); };
  const warm = v => { if (v && v.tagName === 'VIDEO' && v.preload === 'none') { v.preload = 'auto'; v.load(); } };

  // Recordings outside the film play only while they are on screen.
  const autoVids = $$('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => (en.isIntersecting ? play(en.target) : pause(en.target)));
    }, { threshold: .35 });
    autoVids.forEach(v => io.observe(v));
  }

  /* ---------- Navigation ---------- */
  const nav = $('#nav');
  const body = d.body;
  const toggle = $('.nav-toggle');
  const sheet = $('#sheet');
  let lenis = null;

  const setNav = theme => { if (body.dataset.nav !== theme) body.dataset.nav = theme; };
  const onScrollNav = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  const closeSheet = () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    sheet.hidden = true;
    root.style.overflow = '';
    if (lenis) lenis.start();
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    if (!open) return closeSheet();
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    sheet.hidden = false;
    root.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    if (motion) gsap.from($$('a', sheet), { y: 40, opacity: 0, duration: .9, stagger: .05, ease: 'expo.out' });
    const first = $('a', sheet);
    if (first) first.focus();
  });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { closeSheet(); toggle.focus(); } });
  window.addEventListener('resize', () => { if (!sheet.hidden && window.innerWidth > 980) closeSheet(); });

  // Theme of the nav follows the section under it; the current section is marked in the links.
  if ('IntersectionObserver' in window) {
    const themed = $$('section[data-theme]').concat(motion ? [] : $$('.ch[data-theme]'));
    const tio = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setNav(en.target.dataset.theme); });
    }, { rootMargin: '-36px 0px -96% 0px' });
    themed.forEach(s => tio.observe(s));
    const jio = new IntersectionObserver(([en]) => { if (en.isIntersecting && !motion) setNav('dark'); }, { rootMargin: '-36px 0px -96% 0px' });
    jio.observe($('.journey'));

    const links = $$('.nav-links a');
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = en.target.id === 'top' ? 'begin' : en.target.id;
        links.forEach(a => a.removeAttribute('aria-current'));
        if (map.has(id)) map.get(id).setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    ['top', 'learn', 'consult', 'care', 'privacy', 'download'].forEach(id => { const el = d.getElementById(id); if (el) cio.observe(el); });
  }

  /* ---------- Buttons: light that follows the pointer, and a small magnetic pull ---------- */
  if (fine) {
    $$('.btn, .store').forEach(b => {
      const xTo = motion ? gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }) : null;
      const yTo = motion ? gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' }) : null;
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', `${e.clientX - r.left}px`);
        b.style.setProperty('--my', `${e.clientY - r.top}px`);
        if (xTo) { xTo((e.clientX - r.left - r.width / 2) * .18); yTo((e.clientY - r.top - r.height / 2) * .28); }
      });
      b.addEventListener('pointerleave', () => { if (xTo) { xTo(0); yTo(0); } });
    });
  }

  /* ---------- FAQ: soften the open ---------- */
  $$('details').forEach(det => det.addEventListener('toggle', () => {
    if (det.open && motion) gsap.from($('div', det), { height: 0, opacity: 0, duration: .6, ease: 'expo.out', clearProps: 'height,opacity' });
  }));

  if (!motion) {
    // Plain mode: make sure the first recording still plays where motion is allowed by the browser.
    if (!reduce) play($('.dev-hero video.on'));
    return;
  }

  /* =====================================================================
     Motion
     ===================================================================== */
  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  gsap.config({ force3D: true });
  const EXPO = 'expo.out';

  if (fine && window.Lenis) {
    lenis = new window.Lenis({ lerp: .11, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    root.classList.add('lenis');
  }

  // Hidden lines start below their mask. Hand them to GSAP in percent so every reveal can animate them.
  gsap.set($$('.stage .ln > span, [data-split] .ln > span, .fin-copy .ln > span, .consult-copy .ln > span'), { y: 0, yPercent: 105 });

  const stage = $('[data-stage]');
  const vw = v => window.innerWidth * v / 100;
  const vh = v => stage.clientHeight * v / 100;

  /* ---------- Anchor links land on the right moment of each film ---------- */
  const anchors = {};
  const scrollToY = y => {
    if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    if (!sheet.hidden) closeSheet();
    const target = d.getElementById(id);
    if (!target && !anchors[id]) return;
    e.preventDefault();
    let y;
    if (anchors[id]) y = anchors[id]();
    else y = target.getBoundingClientRect().top + window.scrollY - (id === 'main' ? 0 : 0);
    scrollToY(Math.max(0, y));
    if (target && id !== 'top') { target.setAttribute('tabindex', '-1'); setTimeout(() => target.focus({ preventScroll: true }), 900); }
  });


  // Stroke drawing through a plain number, written straight to the style. Robust with pathLength on every shape.
  const dash = (els, from, to, vars) => {
    els = [].concat(els);
    const o = { v: from };
    const set = () => els.forEach(e => { e.style.strokeDasharray = '1 2'; e.style.strokeDashoffset = (o.v * 1.02).toFixed(4); });
    set();
    return gsap.to(o, Object.assign({ v: to, onUpdate: set }, vars));
  };

  /* ---------- Shared pieces of the film ---------- */
  const rigMove = $('.rig-move');
  const rigTilt = $('.rig-tilt');
  const rigFade = $('.rig-fade');
  const shadow = $('.rig-shadow');
  const heroDev = $('.dev-hero');
  const heroFront = $('.dev-front', heroDev);
  const halo = $('.halo-in');
  const hands = $('.halo .hands');
  const glow = $('.halo .glow');
  // js/hands.js reads el.__h.rise each frame: 0 is open and low, 1 is cupped round the phone
  const rise = el => el.__h || (el.__h = { rise: 0 });
  $$('[data-hands]').forEach(rise);
  const dial = $('.dial');
  const needle = $('.dial-needle');
  const clock = $('.clock');
  const clockArc = $('.clock-arc');
  const sun = $('.clock-sun');
  const moon = $('.clock-moon');
  const box = $('.box');
  const boxRun = $('.box-run');
  const boxDot = $('.box-dot');
  const boxLabels = $$('.box-l');
  const typed = $('.typed');
  const rail = $('.rail');
  const railItems = $$('li', rail);
  const heroCopy = $('.hero-copy');
  const cue = $('.scroll-cue');
  const screens = $$('.scr', heroDev);
  const chapters = $$('.ch');
  const bg = k => $(`.bg-${k}`, stage);

  // Clock ticks
  const ticks = $('.clock-ticks');
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const r1 = i % 6 === 0 ? 236 : 246, r2 = 256;
    const l = d.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 300 + Math.cos(a) * r1); l.setAttribute('y1', 300 + Math.sin(a) * r1);
    l.setAttribute('x2', 300 + Math.cos(a) * r2); l.setAttribute('y2', 300 + Math.sin(a) * r2);
    ticks.appendChild(l);
  }
  moon.setAttribute('transform', 'translate(300 30)');
  const placeSun = deg => {
    const a = deg * Math.PI / 180;
    sun.setAttribute('transform', `translate(${(300 + 270 * Math.cos(a)).toFixed(1)} ${(300 + 270 * Math.sin(a)).toFixed(1)})`);
  };
  placeSun(-90);

  const placeDot = p => {
    const W = box.clientWidth, i0 = W * 10 / 500, L = W * 480 / 500;
    const q = Math.min(Math.max(p, 0), .9999) * 4, side = Math.floor(q), f = q - side;
    let x, y;
    if (side === 0) { x = i0 + f * L; y = i0; }
    else if (side === 1) { x = i0 + L; y = i0 + f * L; }
    else if (side === 2) { x = i0 + L - f * L; y = i0 + L; }
    else { x = i0; y = i0 + L - f * L; }
    boxDot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    boxLabels.forEach((el, i) => el.classList.toggle('on', p > .002 && p < .999 && i === side));
  };
  placeDot(0);

  // Scenes: which screen, which copy, which theme
  const SCENES = [
    { k: 'hero', screen: 'mood', theme: 'dark', at: 0 },
    { k: 'mood', screen: 'mood', theme: 'dark', at: .95 },
    { k: 'journal', screen: 'journal', theme: 'light', at: 3.45 },
    { k: 'sleep', screen: 'sleep', theme: 'dark', at: 5.95 },
    { k: 'breath', screen: 'breath', theme: 'dark', at: 8.45 },
  ];
  let scene = -1;
  let stageInView = true;
  const setScene = i => {
    if (i === scene) return;
    scene = i;
    const s = SCENES[i];
    screens.forEach(el => {
      const on = el.dataset.k === s.screen;
      el.classList.toggle('on', on);
      if (on && stageInView) play(el); else pause(el);
    });
    const next = SCENES[i + 1];
    if (next) warm(screens.find(el => el.dataset.k === next.screen));
    chapters.forEach(c => c.classList.toggle('is-live', c.dataset.scene === s.k));
    railItems.forEach(li => li.classList.toggle('on', li.dataset.r === s.k));
    stage.classList.toggle('is-light', s.theme === 'light');
    if (window.scrollY < stage.parentElement.offsetHeight) setNav(s.theme);
  };

  // Pause the film's recording when it leaves the screen
  new IntersectionObserver(([en]) => {
    stageInView = en.isIntersecting;
    const cur = SCENES[Math.max(scene, 0)];
    const el = screens.find(s => s.dataset.k === cur.screen);
    if (stageInView) play(el); else screens.forEach(pause);
  }).observe($('.journey'));
  d.addEventListener('visibilitychange', () => { if (d.hidden) $$('video').forEach(pause); else if (stageInView && scene >= 0) play(screens.find(s => s.dataset.k === SCENES[scene].screen)); });

  // Phone pose helpers
  const H = () => heroDev.offsetHeight;
  const posePhone = (tl, pose, at, dur, ease = 'power2.inOut') => {
    tl.to(rigMove, { x: pose.x, y: pose.y, rotationX: pose.rx, rotationY: pose.ry, rotationZ: pose.rz || 0, scale: pose.s, duration: dur, ease }, at);
    tl.to(halo, { x: pose.x, y: pose.y, scale: pose.s, duration: dur, ease }, at);
  };
  const syncShadow = () => {
    const x = gsap.getProperty(rigMove, 'x'), y = gsap.getProperty(rigMove, 'y'), s = gsap.getProperty(rigMove, 'scale');
    const rx = gsap.getProperty(rigMove, 'rotationX'), ry = gsap.getProperty(rigMove, 'rotationY');
    shadow.style.transform = `translate3d(${x}px, ${y + H() * .5 * s + 18}px, 0) scale(${s * (1 - Math.abs(ry) / 160)}, ${s})`;
    heroFront.style.setProperty('--gx', `${(62 + ry * 1.6 - rx * .6).toFixed(1)}%`);
  };

  const lineIn = (tl, el, at) => {
    tl.fromTo($$('.ln > span', el), { yPercent: 105 }, { yPercent: 0, duration: .55, stagger: .08, ease: 'power3.out' }, at);
    tl.fromTo($$('.eyebrow, p:not(.eyebrow), .modes', $('.ch-copy', el) || el), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out' }, at + .08);
  };
  const lineOut = (tl, el, at) => {
    tl.to($('.ch-copy', el), { y: -vh(6), opacity: 0, duration: .5, ease: 'power2.in' }, at);
  };

  /* ---------- Intro: the hero, choreographed on load ---------- */
  const intro = () => {
    const tl = gsap.timeline({ defaults: { ease: EXPO } });
    tl.from(rigFade, { opacity: 0, y: vh(12), duration: 2.2 }, .15)
      .from(heroDev, { rotationY: -38, rotationX: 18, z: -260, duration: 2.6 }, .15)
      .fromTo(rise(hands), { rise: 0 }, { rise: 1, duration: 3, ease: 'power3.out' }, .3)
      .fromTo(glow, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: 2.6 }, .5)
      .from($('.eyebrow', heroCopy), { opacity: 0, y: 16, duration: 1.2 }, .25)
      .to($$('h1 .ln > span', heroCopy), { yPercent: 0, duration: 1.5, stagger: .12 }, .35)
      .from($$('.lede, .hero-ctas', heroCopy), { opacity: 0, y: 22, duration: 1.3, stagger: .1 }, .85)
      .from(cue, { opacity: 0, duration: 1.2 }, 1.6);
    play(screens[0]);
  };

  /* ---------- Cursor depth in the hero (desktop) ---------- */
  let tiltX, tiltY, haloX, haloY;
  if (fine) {
    tiltX = gsap.quickTo(rigTilt, 'rotationY', { duration: 1.2, ease: 'power3' });
    tiltY = gsap.quickTo(rigTilt, 'rotationX', { duration: 1.2, ease: 'power3' });
    const handsEl = $('.halo .hands');
    haloX = gsap.quickTo(handsEl, 'x', { duration: 1.6, ease: 'power3' });
    haloY = gsap.quickTo(handsEl, 'y', { duration: 1.6, ease: 'power3' });
    stage.addEventListener('pointermove', e => {
      const nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
      tiltX(nx * 12); tiltY(-ny * 9);
      haloX(-nx * 26); haloY(-ny * 14);
    });
    stage.addEventListener('pointerleave', () => { tiltX(0); tiltY(0); haloX(0); haloY(0); });
  }

  /* ---------- Reveals for the editorial sections ---------- */
  ST.batch('[data-r]', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: .08, ease: EXPO, overwrite: true }),
  });
  $$('[data-split]').forEach(el => {
    gsap.to($$('.ln > span', el), { yPercent: 0, duration: 1.4, stagger: .1, ease: EXPO, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });

  // Assessment scale: the answer settles on one option
  const scale = $('[data-scale]');
  if (scale) {
    const opts = $$('li', scale);
    ST.create({
      trigger: scale, start: 'top 80%', once: true,
      onEnter: () => {
        gsap.fromTo(opts, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9, stagger: .06, ease: EXPO });
        [0, 1].forEach((k, n) => setTimeout(() => opts.forEach((o, i) => o.classList.toggle('on', i === k)), 900 + n * 900));
      },
    });
  }

  // Flat devices turn gently as they pass
  $$('[data-tilt]').forEach(dev => {
    gsap.fromTo(dev, { rotationY: -16, rotationX: 7 }, { rotationY: 12, rotationX: -5, ease: 'none', scrollTrigger: { trigger: dev, start: 'top bottom', end: 'bottom top', scrub: .8 } });
  });

  /* ---------- Caregiver threads ---------- */
  const careGrid = $('[data-care]');
  const threads = $('.threads', careGrid);
  const NS = 'http://www.w3.org/2000/svg';
  let threadTl = null;
  const drawThreads = () => {
    if (!threads || getComputedStyle(threads).display === 'none') return;
    const g = careGrid.getBoundingClientRect();
    const scr = $('.care-dev .dev-screen', careGrid).getBoundingClientRect();
    const trust = $('.trust-ring', careGrid).getBoundingClientRect();
    threads.innerHTML = '';
    threads.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const defs = d.createElementNS(NS, 'defs');
    defs.innerHTML = `<linearGradient id="g-thread" gradientUnits="userSpaceOnUse" x1="${scr.right - g.left}" y1="0" x2="${trust.left - g.left}" y2="0"><stop offset="0" stop-color="#7b62e8"/><stop offset=".6" stop-color="#9a86f2"/><stop offset="1" stop-color="#1f9d63"/></linearGradient>`;
    threads.appendChild(defs);
    const on = [], off = [];
    const tx = trust.left - g.left, ty = trust.top + trust.height / 2 - g.top;
    const tTop = trust.top - g.top, tcx = trust.left + trust.width / 2 - g.left;
    $$('.perms li', careGrid).forEach(li => {
      const r = li.getBoundingClientRect();
      const sx = scr.right - g.left - 4, sy = scr.top - g.top + (+li.dataset.row / 1436) * scr.height;
      const ex = r.left - g.left, ey = r.top - g.top + r.height / 2;
      const dx = ex - sx;
      const p = d.createElementNS(NS, 'path');
      p.setAttribute('d', `M${sx} ${sy}C${sx + dx * .55} ${sy} ${ex - dx * .45} ${ey} ${ex} ${ey}`);
      if (li.classList.contains('on')) {
        const p2 = d.createElementNS(NS, 'path');
        const rx = r.right - g.left;
        const beside = tx > rx;
        const dd = beside
          ? `M${sx} ${sy}C${sx + dx * .55} ${sy} ${ex - dx * .45} ${ey} ${ex} ${ey}M${rx} ${ey}C${rx + (tx - rx) * .6} ${ey} ${tx - (tx - rx) * .5} ${ty} ${tx} ${ty}`
          : `M${sx} ${sy}C${sx + dx * .55} ${sy} ${ex - dx * .45} ${ey} ${ex} ${ey}`;
        p2.setAttribute('d', dd);
        p2.setAttribute('class', 't-on-glow');
        p2.setAttribute('pathLength', '1');
        threads.appendChild(p2);
        p.setAttribute('d', dd);
        p.setAttribute('class', 't-on');
        p.setAttribute('pathLength', '1');
        on.push(p, p2);
      } else {
        p.setAttribute('class', 't-off');
        off.push(p);
      }
      threads.appendChild(p);
    });
    if (threadTl) threadTl.scrollTrigger && threadTl.scrollTrigger.kill(), threadTl && threadTl.kill();
    gsap.set(off, { opacity: 0 });
    threadTl = gsap.timeline({ scrollTrigger: { trigger: careGrid, start: 'top 55%', end: 'bottom 75%', scrub: .9 } })
      .to(off, { opacity: 1, duration: .5, stagger: .05 }, 0)
      .add(dash(on, 1, 0, { duration: 1, ease: 'power2.inOut' }), .15)
      .fromTo($('.trust-ring', careGrid), { scale: .85, opacity: .5 }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' }, .9);
  };
  ST.addEventListener('refresh', () => requestAnimationFrame(drawThreads));
  window.addEventListener('load', () => ST.refresh());

  /* ---------- Responsive films ---------- */
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 821px)', mob: '(max-width: 820px)' }, ctx => {
    const { desk } = ctx.conditions;

    /* ===== Film 1: hero to breathing, one phone ===== */
    const P = desk ? {
      hero: () => ({ x: vw(21), y: vh(3), rx: 7, ry: -24, rz: 3, s: 1 }),
      mood: () => ({ x: vw(19), y: vh(4), rx: 0, ry: -12, rz: 0, s: 1 }),
      journal: () => ({ x: -vw(19), y: -vh(3), rx: 3, ry: 16, rz: -1, s: 1 }),
      sleep: () => ({ x: vw(19), y: vh(3.5), rx: 0, ry: -9, rz: 0, s: .96 }),
      breath: () => ({ x: -vw(19), y: vh(3.5), rx: 0, ry: 10, rz: 0, s: .94 }),
    } : {
      hero: () => ({ x: 0, y: vh(23), rx: 10, ry: -18, rz: 2, s: .74 }),
      mood: () => ({ x: 0, y: -vh(12.5), rx: 0, ry: -8, rz: 0, s: .84 }),
      journal: () => ({ x: 0, y: -vh(12.5), rx: 2, ry: 10, rz: 0, s: .84 }),
      sleep: () => ({ x: 0, y: -vh(12.5), rx: 0, ry: -6, rz: 0, s: .8 }),
      breath: () => ({ x: 0, y: -vh(12.5), rx: 0, ry: 6, rz: 0, s: .74 }),
    };
    chapters.forEach((c, i) => c.classList.toggle('is-right', desk && (i % 2 === 1)));

    const h0 = P.hero();
    gsap.set(rigMove, { x: h0.x, y: h0.y, rotationX: h0.rx, rotationY: h0.ry, rotationZ: h0.rz, scale: h0.s });
    gsap.set(halo, { x: h0.x, y: h0.y, scale: h0.s });
    gsap.set(bg('dawn'), { opacity: 1 });
    syncShadow();

    const proxy = { needle: -90, sun: -90 };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.journey', start: 'top top', end: 'bottom bottom', scrub: desk ? .7 : .5, invalidateOnRefresh: true },
      onUpdate: () => {
          const t = tl.time();
          let i = 0;
          for (let k = SCENES.length - 1; k >= 0; k--) if (t >= SCENES[k].at) { i = k; break; }
          setScene(i);
          syncShadow();
      },
    });
    tl.addLabel('hero', 0);

    // hero to check-in
    tl.to(heroCopy, { y: -vh(10), opacity: 0, duration: .8, ease: 'power2.in' }, .05)
      .to(cue, { opacity: 0, duration: .3 }, 0)
      .to(hands, { opacity: 0, scale: 1.25, y: vh(6), duration: 1, ease: 'power2.in', transformOrigin: '50% 100%' }, .15)
      .to(glow, { opacity: .55, duration: 1 }, .2)
      .to(bg('dawn'), { opacity: 0, duration: 1 }, .2)
      .to(bg('mood'), { opacity: 1, duration: 1 }, .4)
      .fromTo(dial, { opacity: 0, scale: .82 }, { opacity: 1, scale: 1, duration: .8, ease: 'power2.out' }, .7)
      .to(rail, { opacity: 1, duration: .4 }, 1);
    posePhone(tl, P.mood(), 0, 1.4);
    lineIn(tl, chapters[0], .85);
    tl.addLabel('mood', 1.55);
    tl.to(proxy, { needle: 90, duration: 1.3, ease: 'power1.inOut', onUpdate: () => needle.style.setProperty('--needle', `${proxy.needle}deg`) }, 1.4);

    // check-in to journal
    lineOut(tl, chapters[0], 2.9);
    tl.to(dial, { opacity: 0, scale: 1.12, duration: .6, ease: 'power2.in' }, 2.9)
      .to(bg('paper'), { opacity: 1, duration: .8 }, 3.1)
      .to(glow, { opacity: .35, duration: .6 }, 3.1);
    posePhone(tl, P.journal(), 2.95, 1.1);
    lineIn(tl, chapters[1], 3.55);
    if (desk) {
      const span = $('span', typed);
      tl.fromTo(typed, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .3 }, 3.7)
        .fromTo(span, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'steps(26)' }, 3.8)
        .to(typed, { opacity: 0, y: -16, duration: .4 }, 5.3);
    }
    tl.addLabel('journal', 4.4);

    // journal to sleep
    lineOut(tl, chapters[1], 5.35);
    tl.to(bg('paper'), { opacity: 0, duration: .7 }, 5.5)
      .to(bg('sky'), { opacity: 1, duration: .8 }, 5.5)
      .fromTo(clock, { opacity: 0, rotation: -24, scale: .86 }, { opacity: 1, rotation: 0, scale: 1, duration: .9, ease: 'power2.out' }, 5.7)
      .to(glow, { opacity: .25, duration: .6 }, 5.6);
    posePhone(tl, P.sleep(), 5.4, 1.1);
    lineIn(tl, chapters[2], 6.05);
    tl.addLabel('sleep', 6.8);
    tl.add(dash(clockArc, 1, .5, { duration: 1.3, ease: 'power1.inOut' }), 6.55)
      .to(proxy, { sun: 90, duration: 1.3, ease: 'power1.inOut', onUpdate: () => placeSun(proxy.sun) }, 6.55);

    // sleep to breathe
    lineOut(tl, chapters[2], 7.85);
    tl.to(clock, { opacity: 0, scale: 1.1, duration: .6, ease: 'power2.in' }, 7.85)
      .to(bg('sky'), { opacity: 0, duration: .7 }, 8.05)
      .to(bg('breath'), { opacity: 1, duration: .8 }, 8)
      .fromTo(box, { opacity: 0, scale: .8, rotation: 45 }, { opacity: 1, scale: 1, rotation: 0, duration: .9, ease: 'power2.out' }, 8.2)
      .to(glow, { opacity: .3, duration: .5 }, 8.2);
    posePhone(tl, P.breath(), 7.95, 1.1);
    lineIn(tl, chapters[3], 8.55);
    tl.addLabel('breath', 9.2);
    const bp = { p: 0 };
    tl.add(dash(boxRun, 1, 0, { duration: 2, ease: 'none' }), 9.1)
      .to(bp, { p: 1, duration: 2, ease: 'none', onUpdate: () => placeDot(bp.p) }, 9.1)
      .to({}, { duration: .5 }, 11.1);

    anchors.begin = () => tl.scrollTrigger.labelToScroll('mood');
    anchors.top = () => 0;

    /* ===== Film 2: the Find a doctor screen, taken apart ===== */
    const xpRig = $('.xp-rig');
    const xpDev = $('.dev-xp');
    const layers = $$('.xl', xpRig);
    const legend = $$('.legend li');
    const base = $('.xp-base');
    const vid = $('.xp-video');
    const cap = $('.xp-cap span');
    const xpFront = $('.dev-front', xpDev);
    const ISO = desk ? { rx: 52, ry: 0, rz: -30, s: .84 } : { rx: 48, ry: 0, rz: -26, s: .8 };
    const lift = () => xpDev.offsetWidth;
    gsap.set(xpRig, { rotationX: 0, rotationY: desk ? -14 : -8, rotationZ: 0, scale: 1 });
    gsap.set(layers, { opacity: 0, z: 0 });
    let lastLegend = -2;
    const setLegend = i => {
      if (i === lastLegend) return;
      lastLegend = i;
      legend.forEach((li, k) => li.classList.toggle('on', k === i));
      layers.forEach((l, k) => { l.classList.toggle('on', k === i); });
    };
    const LIFT_AT = 1.1, STEP = .36;
    const xtl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.consult', start: 'top top', end: 'bottom bottom', scrub: desk ? .7 : .5, invalidateOnRefresh: true },
      onUpdate: () => {
          const t = xtl.time();
          let i = -1;
          if (t >= LIFT_AT && t < 4.4) i = Math.min(5, Math.floor((t - LIFT_AT) / STEP));
          setLegend(i);
          layers.forEach((l, k) => l.classList.toggle('lift', t >= LIFT_AT + k * STEP && t < 4.6));
          const showVid = t > 5.2;
          vid.classList.toggle('on', showVid);
          base.classList.toggle('on', !showVid);
          if (showVid) play(vid); else pause(vid);
          xpFront.style.setProperty('--gx', `${(62 + gsap.getProperty(xpRig, 'rotationY') * 1.6).toFixed(1)}%`);
      },
    });
    xtl.fromTo($$('.consult-copy .ln > span'), { yPercent: 105 }, { yPercent: 0, duration: .5, stagger: .08, ease: 'power3.out' }, 0)
      .fromTo($$('.consult-copy .eyebrow, .consult-sub, .legend'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out' }, .1)
      .to(xpRig, { rotationX: ISO.rx, rotationY: ISO.ry, rotationZ: ISO.rz, scale: ISO.s, duration: 1, ease: 'power2.inOut' }, .2)
      .to(base, { filter: 'brightness(.28) saturate(.6)', duration: .8 }, .5);
    layers.forEach((l, k) => {
      xtl.fromTo(l, { opacity: 0, z: 0 }, { opacity: 1, z: () => lift() * (.18 + k * .15), duration: .6, ease: 'power2.out' }, LIFT_AT + k * STEP);
    });
    xtl.to({}, { duration: .5 }, 3.6)
      .to(layers, { z: 0, duration: .7, ease: 'power2.inOut' }, 4.2)
      .to(layers, { opacity: 0, duration: .3 }, 4.75)
      .to(base, { filter: 'brightness(1) saturate(1)', duration: .5 }, 4.6)
      .to(xpRig, { rotationX: 0, rotationY: desk ? -10 : 0, rotationZ: 0, scale: desk ? 1.02 : .96, duration: .9, ease: 'power2.inOut' }, 4.3)
      .fromTo(cap, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .4 }, 5.25)
      .to({}, { duration: .7 }, 5.7);
    anchors.consult = () => xtl.scrollTrigger.start + 2;

    /* ===== Film 3: every screen comes home ===== */
    const fin = $('[data-finale]');
    const spin = $('.fin-spin', fin);
    const cards = $$('.card', fin);
    const finHalo = $('.fin-halo-in', fin);
    const fHands = $('.fin-halo .hands', fin);
    const fGlow = $('.fin-halo .glow', fin);
    const fCopy = $('.fin-copy', fin);
    const cw = () => cards[0].offsetWidth;
    const st = { spin: desk ? 20 : 26, spread: desk ? 17 : 24, conv: 0, fx: 0, fy: 0, fs: 1 };
    const END = desk ? { fx: () => vw(22), fy: () => vh(3), fs: 1.15 } : { fx: () => 0, fy: () => vh(21), fs: .8 };
    const render = () => {
      const R = cw() * (desk ? 3.6 : 3.2);
      spin.style.transform = `translate3d(${st.fx}px, ${st.fy}px, 0) translateZ(${R * .92 * (1 - st.conv)}px) rotateY(${st.spin * (1 - st.conv)}deg)`;
      cards.forEach((c, i) => {
        const k = i - 3;
        const a = k * st.spread * (1 - st.conv);
        const r = R * (1 - st.conv);
        const o = k === 0 ? 1 : Math.max(0, 1 - st.conv * 1.25);
        c.style.transform = `rotateY(${a}deg) translateZ(${-r}px) scale(${st.fs})`;
        c.style.opacity = o.toFixed(3);
        c.style.visibility = o < .01 ? 'hidden' : 'visible';
      });
      finHalo.style.transform = `translate3d(${st.fx}px, ${st.fy}px, 0) scale(${st.fs})`;
    };
    render();
    gsap.set($$('.eyebrow, .lede, .stores, .fin-help', fCopy), { opacity: 0, y: 22 });
    const ftl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.finale', start: 'top top', end: 'bottom bottom', scrub: desk ? .7 : .5, invalidateOnRefresh: true, onToggle: self => { if (self.isActive) setNav('dark'); } },
      onUpdate: render,
    });
    ftl.fromTo(st, { spin: desk ? 24 : 30 }, { spin: desk ? -14 : -18, duration: 1.8, ease: 'power1.inOut' }, 0)
      .to(st, { conv: 1, duration: 1.3, ease: 'power3.inOut' }, 1.5)
      .to(st, { fx: END.fx, fy: END.fy, fs: END.fs, duration: 1, ease: 'power3.inOut' }, 2.6)
      .fromTo(rise(fHands), { rise: 0 }, { rise: 1, duration: 1.2, ease: 'power2.out' }, 2.75)
      .to(fHands, { opacity: 1, duration: .5 }, 2.9)
      .to(fGlow, { opacity: 1, duration: .8 }, 3)
      .to($$('.ln > span', fCopy), { yPercent: 0, duration: .6, stagger: .1, ease: 'power3.out' }, 3.1)
      .to($$('.eyebrow, .lede, .stores, .fin-help', fCopy), { opacity: 1, y: 0, duration: .5, stagger: .07, ease: 'power3.out' }, 3.25)
      .to({}, { duration: 1 }, 3.9);
    anchors.download = () => ftl.scrollTrigger.labelToScroll ? ftl.scrollTrigger.start + (ftl.scrollTrigger.end - ftl.scrollTrigger.start) * (3.9 / ftl.duration()) : 0;

    return () => { delete anchors.begin; delete anchors.consult; delete anchors.download; };
  });

  /* ---------- Start ---------- */
  const start = () => {
    intro();
    ST.refresh();
  };
  if (d.fonts && d.fonts.ready) Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(start);
  else start();
})();
