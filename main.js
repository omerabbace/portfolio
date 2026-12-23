/* Omer Abbasi — portfolio motion.
   Motion language borrowed from the claude-animation-skills kit:
   hairline strokes, one solid white dot, a single accent, GSAP timelines. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- small utilities that don't need GSAP ----------
  $('#year').textContent = new Date().getFullYear();
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' });
  };
  tick(); setInterval(tick, 15000);

  if (!window.gsap || !window.ScrollTrigger) {
    document.documentElement.classList.add('no-anim');
    document.body.classList.remove('loading');
    return;
  }
  const gsap = window.gsap;
  gsap.registerPlugin(ScrollTrigger);
  const hasMP = !!window.MotionPathPlugin;
  if (hasMP) gsap.registerPlugin(MotionPathPlugin);
  document.body.classList.add('loading');

  // ---------- text splitting ----------
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'char';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(s);
    }
    return $$('.char', el);
  }
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return $$('.w', el);
  }
  const heroChars = $$('.hero-title [data-split]').map(splitChars);
  const contactChars = $$('.contact-title [data-split]').map(splitChars);
  $$('[data-split-lines]').forEach(splitChars);

  // ---------- hero stairs (the /minimalistic-graphics motif, one step per milestone) ----------
  const steps = [
    { y: '2021', t: 'BS' },
    { y: '2022', t: 'MDF' },
    { y: '2024', t: 'Communicare' },
    { y: '2025', t: 'Sterling' },
    { y: '2025', t: 'Aiztek' },
    { y: '2026', t: 'Quantum' }
  ];
  const N = steps.length, LX = 40, RX = 600, R = 14;
  const BW = Math.min(70, (RX - LX) / N * 0.74);
  const pitch = (RX - LX - BW) / (N - 1);
  const BX = steps.map((_, k) => LX + BW / 2 + k * pitch);
  const TOP = steps.map((_, k) => 520 - k * (330 / (N - 1)));
  const OX = BX[N - 1], OY = TOP[N - 1] - R;
  const bars = $('#stairBars'), lbls = $('#stairLabels');
  steps.forEach((s, k) => {
    const r = document.createElementNS(NS, 'rect');
    r.id = 'sb' + k;
    r.setAttribute('x', (BX[k] - BW / 2).toFixed(1));
    r.setAttribute('y', 700);
    r.setAttribute('width', BW.toFixed(1));
    r.setAttribute('height', 400);
    r.setAttribute('rx', 2);
    if (k === N - 1) r.classList.add('now');
    bars.appendChild(r);
    const ty = document.createElementNS(NS, 'text');
    ty.setAttribute('x', BX[k]); ty.setAttribute('y', 560); ty.classList.add('y'); ty.textContent = s.y;
    const tt = document.createElementNS(NS, 'text');
    tt.setAttribute('x', BX[k]); tt.setAttribute('y', 576); tt.textContent = s.t;
    lbls.append(ty, tt);
  });
  // clip the bars at the baseline so they "rise" out of a floor
  const clip = document.createElementNS(NS, 'clipPath');
  clip.id = 'floor';
  clip.innerHTML = '<rect x="0" y="0" width="640" height="540"/>';
  $('#stairs defs').appendChild(clip);
  bars.setAttribute('clip-path', 'url(#floor)');
  const floor = document.createElementNS(NS, 'line');
  floor.setAttribute('x1', 20); floor.setAttribute('x2', 620); floor.setAttribute('y1', 540); floor.setAttribute('y2', 540);
  floor.setAttribute('stroke', 'rgba(241,239,234,.25)'); floor.setAttribute('stroke-width', 1);
  floor.id = 'stairFloor';
  $('#stairs').insertBefore(floor, bars);

  for (const id of ['orbitMaskC', 'ringMaskC', 'orbit', 'ring']) {
    const el = document.getElementById(id); el.setAttribute('cx', OX); el.setAttribute('cy', OY);
  }
  $('#orbitMaskC').setAttribute('transform', `rotate(-90 ${OX} ${OY})`);
  const sparks = $('#sparks');
  for (let i = 0; i < 18; i++) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', OX); c.setAttribute('cy', OY); c.setAttribute('r', i % 3 ? 2 : 3); c.setAttribute('opacity', 0);
    sparks.appendChild(c);
  }

  function buildStairs() {
    const tl = gsap.timeline({ paused: true });
    gsap.set('#ball', { x: BX[0], y: TOP[0] - R, transformOrigin: '50% 100%', scale: 0 });
    gsap.set('#pulse', { x: BX[0], y: TOP[0] - R, transformOrigin: '50% 50%' });
    gsap.set('#stairLabels text', { opacity: 0, y: 8 });
    gsap.set('#stairFloor', { attr: { 'stroke-dasharray': 600, 'stroke-dashoffset': 600 } });
    tl.to('#stairFloor', { attr: { 'stroke-dashoffset': 0 }, duration: .6, ease: 'power2.inOut' }, 0);
    tl.to('#sb0', { attr: { y: TOP[0] }, duration: .4, ease: 'power3.out' }, .2);
    tl.to('#stairLabels text:nth-child(-n+2)', { opacity: 1, y: 0, duration: .4, stagger: .05 }, .3);
    tl.to('#ball', { scale: 2.1, duration: .16, ease: 'power2.out' }, .3);
    tl.to('#ball', { scale: 1, duration: .26, ease: 'power3.inOut' }, .46);
    tl.fromTo('#pulse', { opacity: .9, scale: 1 }, { opacity: 0, scale: 3.2, duration: .5, ease: 'power2.out' }, .5);
    const STEP = .42;
    for (let k = 1; k < N; k++) {
      const tb = .72 + STEP * (k - 1), th = tb + .2;
      const y0 = TOP[k - 1] - R, y1 = TOP[k] - R, peak = Math.min(y0, y1) - 70;
      tl.to('#sb' + k, { attr: { y: TOP[k] }, duration: .32, ease: 'power3.out' }, tb);
      tl.to(`#stairLabels text:nth-child(${2 * k + 1}), #stairLabels text:nth-child(${2 * k + 2})`, { opacity: 1, y: 0, duration: .35, stagger: .05 }, tb + .05);
      tl.to('#ball', { scaleY: .78, scaleX: 1.18, duration: .05, ease: 'power1.out' }, th - .05);
      tl.to('#ball', { x: BX[k], duration: .3, ease: 'none' }, th);
      tl.to('#ball', { scaleY: 1.12, scaleX: .9, duration: .1, ease: 'power1.out' }, th);
      tl.to('#ball', { scaleY: 1, scaleX: 1, duration: .1, ease: 'power1.in' }, th + .1);
      tl.to('#ball', { y: peak, duration: .15, ease: 'power2.out' }, th);
      tl.to('#ball', { y: y1, duration: .15, ease: 'power2.in' }, th + .15);
      tl.to('#ball', { scaleY: .74, scaleX: 1.22, duration: .05, ease: 'power1.out' }, th + .3);
      tl.to('#ball', { scaleY: 1, scaleX: 1, duration: .18, ease: 'back.out(3)' }, th + .35);
    }
    const TP = .72 + STEP * (N - 2) + .58;
    tl.call(() => swapCaption('and still climbing.'), null, TP);
    tl.fromTo('#pulse', { x: OX, y: OY, opacity: .9, scale: 1 }, { opacity: 0, scale: 4.2, duration: .6, ease: 'power2.out', immediateRender: false }, TP);
    tl.to('#orbitMaskC', { attr: { 'stroke-dashoffset': 0 }, duration: .55, ease: 'power2.inOut' }, TP + .05);
    tl.to('#ringMaskC', { attr: { 'stroke-dashoffset': 0 }, duration: .6, ease: 'power2.inOut' }, TP + .18);
    tl.to('#stairBars rect:not(.now)', { opacity: .32, duration: .5, ease: 'power2.out' }, TP + .1);
    $$('#sparks circle').forEach((c, i) => {
      const a = i / 18 * Math.PI * 2 + (i % 2) * .12, d = 90 + (i % 4) * 18;
      tl.fromTo(c, { x: 0, y: 0, opacity: 0 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 1, duration: .5, ease: 'power3.out' }, TP + .05);
      tl.to(c, { opacity: i % 3 ? .3 : .75, duration: .5, ease: 'power1.out' }, TP + .55);
    });
    // after the payoff: the orbit keeps turning, the sparks breathe
    tl.call(() => {
      gsap.to('#orbit', { rotation: 360, svgOrigin: `${OX} ${OY}`, duration: 24, ease: 'none', repeat: -1 });
      gsap.to('#sparks', { rotation: -360, svgOrigin: `${OX} ${OY}`, duration: 60, ease: 'none', repeat: -1 });
      gsap.to('#ball', { y: OY - 6, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }, null, TP + 1.1);
    return tl;
  }
  function swapCaption(text) {
    const cap = $('#stairCaption');
    gsap.to(cap, { opacity: 0, y: -8, duration: .25, onComplete: () => { cap.textContent = text; gsap.to(cap, { opacity: 1, y: 0, duration: .35 }); } });
  }
  const stairsTL = buildStairs();

  // ---------- preloader → intro ----------
  function intro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    gsap.set(heroChars.flat(), { yPercent: 115 });
    gsap.set('.reveal-up', { y: 30, opacity: 0 });
    gsap.set('.nav', { y: -30, opacity: 0 });
    gsap.set('.hero-art-caption, .hero-foot', { opacity: 0 });
    tl.to(heroChars[0], { yPercent: 0, duration: 1.2, stagger: .04 }, 0)
      .to(heroChars[1], { yPercent: 0, duration: 1.2, stagger: .04 }, .12)
      .to('.reveal-up', { y: 0, opacity: 1, duration: 1, stagger: .08 }, .4)
      .to('.nav', { y: 0, opacity: 1, duration: 1 }, .5)
      .to('.hero-art-caption, .hero-foot', { opacity: 1, duration: 1 }, .7)
      .add(() => stairsTL.play(), .35);
  }

  if (reduce) {
    document.documentElement.classList.add('reduced');
    $('#loader').remove();
    document.body.classList.remove('loading');
    stairsTL.progress(1);
  } else {
    const counter = { v: 0 };
    const lt = gsap.timeline();
    lt.to('.loader-ring', { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
      .to(counter, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { $('#loadNum').textContent = String(Math.round(counter.v)).padStart(3, '0'); } }, 0)
      .fromTo('.loader-dot', { scale: 0 }, { scale: 1, duration: .5, ease: 'back.out(3)' }, .1)
      .to('.loader-dot', { scale: 40, duration: .7, ease: 'power3.in' }, 1.45)
      .to('.loader-ring, .loader-count', { opacity: 0, duration: .3 }, 1.45)
      .to('#loader', { opacity: 0, duration: .4, ease: 'power1.out' }, 2.0)
      .add(() => { document.body.classList.remove('loading'); intro(); }, 1.95)
      .add(() => $('#loader').remove());
  }

  // ---------- cursor + magnetic ----------
  if (fine && !reduce) {
    const dot = $('#cursor'), ring = $('#cursorRing');
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    gsap.set([dot, ring], { opacity: 0 });
    window.addEventListener('pointermove', (e) => { gsap.set([dot, ring], { opacity: 1 }); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('a, button, [data-tilt], .comp-list li').forEach((el) => {
      el.addEventListener('pointerenter', () => ring.classList.add('hover'));
      el.addEventListener('pointerleave', () => ring.classList.remove('hover'));
    });
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect();
        xTo((e.clientX - b.left - b.width / 2) * .3); yTo((e.clientY - b.top - b.height / 2) * .3);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const b = card.getBoundingClientRect();
        const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
        gsap.to(card, { rotateY: (px - .5) * 8, rotateX: (.5 - py) * 8, transformPerspective: 900, duration: .6, ease: 'power3.out' });
      });
      card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }));
    });
  } else {
    $('#cursor').remove(); $('#cursorRing').remove();
  }

  // ---------- nav + progress ----------
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('scrolled', y > 40);
      nav.classList.toggle('hide', y > lastY && y > 400);
      lastY = y;
      gsap.set('#progress', { scaleX: self.progress });
    }
  });

  if (reduce) return; // everything below is decorative scroll motion

  // hero drifts away as you scroll
  gsap.to('.hero-copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-art', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // marquee speeds and leans with scroll velocity
  const track = $('.marquee-track');
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: (s) => gsap.to(track, { skewX: gsap.utils.clamp(-8, 8, s.getVelocity() / -300), duration: .4, overwrite: true })
  });

  // section titles: chars rise
  $$('.section-title').forEach((t) => {
    gsap.from($$('.char', t), {
      yPercent: 110, rotate: 6, duration: 1, stagger: .03, ease: 'expo.out',
      scrollTrigger: { trigger: t, start: 'top 85%' }
    });
  });
  $$('.section-num').forEach((n) => gsap.from(n, { opacity: 0, x: -20, duration: .8, scrollTrigger: { trigger: n, start: 'top 85%' } }));

  // about: the statement lights up word by word
  const words = splitWords($('#aboutStatement'));
  gsap.to(words, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '#aboutStatement', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  // stats: the /graph motif — line draws, number counts with it
  $$('.stat').forEach((st, i) => {
    const num = $('[data-count]', st), end = +num.dataset.count;
    const path = $('.stat-spark path', st), len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const o = { v: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.stats', start: 'top 80%' }, delay: i * .12 });
    tl.from(st, { y: 40, opacity: 0, duration: .8, ease: 'expo.out' }, 0)
      .to(path, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, .1)
      .to(o, { v: end, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); } }, .1);
  });

  gsap.from('.comp-list li', {
    y: 30, opacity: 0, duration: .7, stagger: .05, ease: 'expo.out',
    scrollTrigger: { trigger: '.comp-list', start: 'top 85%' }
  });

  // experience: the timeline draws as you scroll; each job lights its dot
  const tline = $('.timeline-line line');
  const bgLine = tline.cloneNode(); bgLine.classList.add('bg');
  tline.parentNode.insertBefore(bgLine, tline);
  gsap.fromTo(tline, { attr: { y2: '0%' } }, {
    attr: { y2: '100%' }, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 60%', end: 'bottom 60%', scrub: true }
  });
  $$('.job').forEach((job) => {
    ScrollTrigger.create({ trigger: job, start: 'top 60%', onToggle: (s) => job.classList.toggle('active', s.isActive || s.progress > 0), end: 'max' });
    gsap.from($$('.job-company, .job-role', job), { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: job, start: 'top 75%' } });
    $$('.bullets', job).forEach((ul) => gsap.from($$('li', ul), { x: -20, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: ul, start: 'top 82%' } }));
    $$('.chips', job).forEach((c) => gsap.from($$('span', c), { y: 12, opacity: 0, duration: .5, stagger: .04, scrollTrigger: { trigger: c, start: 'top 90%' } }));
  });

  // Q-Collab flow diagram: wires draw, nodes pop, then packets stream
  const flow = $('.flow');
  const wires = $$('.flow-wires path');
  wires.forEach((w) => { const l = w.getTotalLength(); gsap.set(w, { strokeDasharray: l, strokeDashoffset: l }); });
  const ftl = gsap.timeline({ scrollTrigger: { trigger: flow, start: 'top 75%' }, onComplete: () => flow.classList.add('on') });
  ftl.from('.fnode', { scale: .6, opacity: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: .6, stagger: .08, ease: 'back.out(2)' }, 0)
    .to(wires, { strokeDashoffset: 0, duration: .8, stagger: .06, ease: 'power2.inOut' }, .2)
    .add(() => flow.classList.add('on'), .3);

  // Q-VPN: the /breakdown motif — the stack is pinned and comes apart with scroll
  const layers = $$('.layer');
  const tags = layers.map((l) => $('.tag', l));
  const lines = layers.map((l) => $('.tag-line', l));
  const notes = $$('.note');
  layers.forEach((l, i) => { l.style.zIndex = 20 - i; });
  const mid = (layers.length - 1) / 2;
  const isSmall = () => window.innerWidth < 700;
  gsap.set(layers, { y: (i) => (i - mid) * 10 });
  gsap.set(lines, { scaleX: 0 });
  const btl = gsap.timeline({
    scrollTrigger: {
      trigger: '#qvpn', start: 'top top', end: () => '+=' + window.innerHeight * 2.4,
      pin: '.breakdown-pin', scrub: .8, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 2
    }
  });
  const stackScale = () => (window.innerWidth < 700 ? .55 : window.innerWidth < 1000 ? .78 : 1);
  btl.fromTo('.stack', { rotate: -8, scale: () => stackScale() * .85 }, { rotate: 0, scale: stackScale, duration: 1, ease: 'power2.out' }, 0)
    .to(layers, { y: (i) => (i - mid) * (isSmall() ? 76 : 66), duration: 2, ease: 'power3.inOut' }, .3)
    .to(tags, { opacity: 1, duration: .5, stagger: .18 }, 1.1)
    .to(lines, { scaleX: 1, duration: .5, stagger: .18, ease: 'power2.out' }, 1.1)
    .to('.layer.accent .plate', { boxShadow: '0 0 90px -5px rgba(200,241,105,.55)', duration: .6 }, 2.2);
  notes.forEach((n, i) => {
    const at = 1.2 + i * 1.1;
    btl.fromTo(n, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .4 }, at);
    if (i < notes.length - 1) btl.to(n, { opacity: 0, y: -20, duration: .4 }, at + .9);
  });
  btl.to({}, { duration: .6 });
  // gentle idle float on each plate (independent of scroll)
  layers.forEach((l, i) => gsap.to($('.plate', l), { y: -6, duration: 2.4 + i * .15, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .1 }));

  // education cards
  gsap.from('.card', { y: 80, opacity: 0, duration: 1.1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.edu .cards', start: 'top 85%' } });

  // skills: rows slide in, items stagger
  $$('.skill-row').forEach((row) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } });
    tl.from(row, { borderTopColor: 'rgba(241,239,234,0)', duration: .6 }, 0)
      .from($('.skill-cat', row), { x: -20, opacity: 0, duration: .6, ease: 'power3.out' }, 0)
      .from($$('.skill-items span', row), { y: 30, opacity: 0, duration: .7, stagger: .04, ease: 'expo.out' }, .05);
  });

  // contact
  gsap.set(contactChars.flat(), { yPercent: 115 });
  const ctl = gsap.timeline({ scrollTrigger: { trigger: '.contact', start: 'top 70%' } });
  ctl.to(contactChars[0], { yPercent: 0, duration: 1.1, stagger: .03, ease: 'expo.out' }, 0)
    .to(contactChars[1], { yPercent: 0, duration: 1.1, stagger: .03, ease: 'expo.out' }, .15)
    .from('.contact-mail, .contact-links a', { y: 30, opacity: 0, duration: .8, stagger: .06, ease: 'expo.out' }, .5);

  // =====================================================================
  // v2 — more motion
  // =====================================================================

  // ---------- smooth scrolling (Lenis) wired into ScrollTrigger ----------
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    if (document.body.classList.contains('loading')) lenis.stop();
    const unlock = setInterval(() => { if (!document.body.classList.contains('loading')) { lenis.start(); clearInterval(unlock); } }, 100);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY, behavior: 'smooth' });
  }));

  // ---------- text scramble (hover on nav + links, reveal on section kickers) ----------
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  function scramble(el, finalText) {
    const to = finalText || el.dataset.text || el.textContent;
    el.dataset.text = to;
    let frame = 0;
    const queue = [...to].map((c, i) => ({ c, start: Math.floor(Math.random() * 8), end: Math.floor(Math.random() * 8) + 8 + i * .6 }));
    cancelAnimationFrame(el._raf);
    const step = () => {
      let out = '', done = 0;
      for (const q of queue) {
        if (frame >= q.end) { out += q.c; done++; }
        else if (frame >= q.start && q.c !== ' ') out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        else out += q.c === ' ' ? ' ' : '\u00A0';
      }
      el.textContent = out;
      frame++;
      if (done < queue.length) el._raf = requestAnimationFrame(step);
    };
    step();
  }
  $$('.nav-links a').forEach((a) => {
    const label = a.lastChild; // text node after <i>
    const span = document.createElement('span');
    span.textContent = label.textContent; span.setAttribute('data-scramble', '');
    a.replaceChild(span, label);
    a.addEventListener('pointerenter', () => scramble(span));
  });
  $$('.contact-links a, .nav-cta').forEach((a) => {
    if (a.classList.contains('nav-cta')) return;
    a.addEventListener('pointerenter', () => scramble(a));
  });
  $$('.breakdown-kicker, .comp-label, .projects-meta p:first-child, .contact-kicker').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => {
      if (el.children.length) { $$('*', el).forEach((c) => { if (!c.children.length) scramble(c); }); } else scramble(el);
    } });
  });

  // ---------- hero: interactive dot field ----------
  (function dotField() {
    const cv = $('#heroField'); if (!cv) return;
    const ctx = cv.getContext('2d');
    const hero = $('.hero');
    let W = 0, H = 0, dpr = 1, dots = [], visible = true;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const GAP = 30;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) dots.push({ x, y, ox: x, oy: y });
    }
    resize();
    window.addEventListener('resize', resize);
    hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); mouse.tx = e.clientX - b.left; mouse.ty = e.clientY - b.top; });
    hero.addEventListener('pointerleave', () => { mouse.tx = -9999; mouse.ty = -9999; });
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
    const R = 150;
    gsap.ticker.add((time) => {
      if (!visible) return;
      mouse.x += (mouse.tx - mouse.x) * .15; mouse.y += (mouse.ty - mouse.y) * .15;
      if (mouse.tx < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        const dx = d.ox - mouse.x, dy = d.oy - mouse.y, dist = Math.hypot(dx, dy);
        const wave = Math.sin(time * 1.2 + d.ox * .012 + d.oy * .008) * .5 + .5;
        let px = d.ox, py = d.oy, a = .05 + wave * .07, r = .9;
        if (dist < R) {
          const f = 1 - dist / R, push = f * f * 22;
          px += (dx / (dist || 1)) * push; py += (dy / (dist || 1)) * push;
          a += f * .55; r += f * 1.4;
        }
        d.x += (px - d.x) * .2; d.y += (py - d.y) * .2;
        ctx.fillStyle = dist < R * .55 ? `rgba(200,241,105,${a})` : `rgba(241,239,234,${a})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 6.283); ctx.fill();
      }
    });
  })();

  // ---------- about: typing terminal ----------
  (function terminal() {
    const body = $('#termBody'); if (!body) return;
    const script = [
      ['cmd', 'whoami'],
      ['out', 'omer abbasi — full stack engineer'],
      ['cmd', 'cat focus.txt'],
      ['out', 'backend & distributed systems\nvpn, pki & identity security'],
      ['cmd', 'ls ~/shipped'],
      ['k', 'q-vpn  q-collab  console  asksunnah  communicare'],
      ['cmd', 'echo $STACK'],
      ['out', 'node · typescript · react · postgres · rust · livekit'],
      ['cmd', 'echo $LOCATION'],
      ['d', 'islamabad, pk (utc+5) — open to new roles']
    ];
    let started = false;
    const caret = '<span class="term-caret"></span>';
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    async function run() {
      let html = '';
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      for (const [type, text] of script) {
        if (type === 'cmd') {
          html += '<span class="p">➜</span> <span class="d">~</span> ';
          for (let i = 1; i <= text.length; i++) { body.innerHTML = html + '<span class="c">' + esc(text.slice(0, i)) + '</span>' + caret; await wait(38 + Math.random() * 50); }
          html += '<span class="c">' + esc(text) + '</span>\n';
          await wait(220);
        } else {
          html += `<span class="${type === 'out' ? '' : type}">${esc(text)}</span>\n`;
          body.innerHTML = html + caret;
          await wait(380);
        }
      }
      body.innerHTML = html + '<span class="p">➜</span> <span class="d">~</span> ' + caret;
    }
    ScrollTrigger.create({ trigger: '#terminal', start: 'top 75%', once: true, onEnter: () => { if (!started) { started = true; run(); } } });
    gsap.from('#terminal', { y: 60, opacity: 0, rotateX: 12, transformPerspective: 1000, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#terminal', start: 'top 85%' } });
  })();

  // ---------- Q-VPN: a packet beam travels through the exploded stack ----------
  (function beam() {
    const b = $('#beam'); if (!b) return;
    btl.to(b, { opacity: 1, duration: .4 }, 2.3);
    gsap.fromTo('#beam i', { y: 0 }, { y: 510, duration: 1.8, ease: 'power1.inOut', repeat: -1, repeatDelay: .4 });
  })();

  // ---------- projects: pinned horizontal scroll ----------
  const projLoops = [];
  (function projects() {
    const track = $('#projTrack'); if (!track) return;
    const cards = $$('.pcard', track);
    const real = cards.length - 1; // last is the "more" card
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const idx = $('#projIdx');
    const hs = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '#projects', start: 'top top', end: () => '+=' + dist(),
        pin: '.projects-pin', scrub: .7, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1,
        onUpdate: (s) => {
          gsap.set('#projBar', { scaleX: s.progress });
          const n = Math.min(real, Math.floor(s.progress * real) + 1);
          const t = String(n).padStart(2, '0');
          if (idx.textContent !== t) { idx.textContent = t; gsap.fromTo(idx, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35 }); }
        },
        onToggle: (s) => projLoops.forEach((l) => (s.isActive ? l.play() : l.pause()))
      }
    });
    // cards enter: each one rises & un-skews as it crosses the viewport
    cards.forEach((c) => {
      gsap.fromTo(c, { y: 60, rotate: 3, opacity: .35 }, {
        y: 0, rotate: 0, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: c, containerAnimation: hs, start: 'left 100%', end: 'left 55%', scrub: true }
      });
    });
    gsap.from('.projects-meta > *', { y: 20, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#projects', start: 'top 70%' } });

    // 01 map: a runner travels the route, the match chip pops
    const map = gsap.timeline({ repeat: -1, repeatDelay: .6, paused: true });
    gsap.set('.vis-map .route', { strokeDashoffset: 0 });
    map.to('.vis-map .route', { strokeDashoffset: -110, duration: 3, ease: 'none' }, 0);
    if (hasMP) map.fromTo('.vis-map .runner', { opacity: 1 }, { motionPath: { path: '#mapRoute', align: '#mapRoute', alignOrigin: [.5, .5] }, duration: 2.6, ease: 'power1.inOut' }, 0);
    map.to('#matchChip', { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)' }, 2.6)
       .to('.vis-map .runner', { scale: 2.2, opacity: 0, transformOrigin: '50% 50%', duration: .5 }, 2.6)
       .to('#matchChip', { opacity: 0, y: 10, duration: .3 }, 4.2)
       .set('.vis-map .runner', { scale: 1, opacity: 1 }, 4.5);
    projLoops.push(map);

    // 02 chat: bubbles arrive one by one
    const bubbles = $$('#chatBox .bubble');
    const chat = gsap.timeline({ repeat: -1, repeatDelay: .4, paused: true });
    gsap.set(bubbles, { opacity: 0, y: 14, scale: .96 });
    bubbles.forEach((b, i) => chat.to(b, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2)' }, i * 1.05));
    chat.to('.char-av', { scale: 1.12, duration: .25, yoyo: true, repeat: 1, stagger: .12 }, 1.05)
        .to(bubbles, { opacity: 0, y: -10, duration: .4, stagger: .05 }, bubbles.length * 1.05 + 1.4);
    projLoops.push(chat);

    // 03 link: the long URL collapses into the short one
    const long = $('#urlLong');
    const raw = long.textContent;
    long.innerHTML = [...raw].map((c) => `<span>${c === '&' ? '&amp;' : c}</span>`).join('');
    const lc = $$('span', long);
    const code = $('#urlCode'), clicks = $('#urlClicks');
    let clickN = 0;
    const link = gsap.timeline({ repeat: -1, paused: true, onRepeat: () => {} });
    link.set(lc, { opacity: 1, y: 0 })
      .set('#urlShort', { scale: 0, opacity: 0 })
      .from(lc, { opacity: 0, duration: .02, stagger: .012 }, 0)
      .to(lc, { opacity: 0, y: () => gsap.utils.random(-12, 12), duration: .3, stagger: { each: .006, from: 'random' } }, 1.7)
      .add(() => scramble(code, Math.random().toString(36).slice(2, 7)), 2.2)
      .to('#urlShort', { scale: 1, opacity: 1, duration: .7, ease: 'elastic.out(1,.5)' }, 2.2)
      .add(() => {
        const o = { v: clickN }; clickN += Math.round(gsap.utils.random(40, 160));
        gsap.to(o, { v: clickN, duration: 1.4, ease: 'power2.out', onUpdate: () => { clicks.textContent = Math.round(o.v).toLocaleString(); } });
      }, 2.6)
      .to({}, { duration: 1.6 });
    projLoops.push(link);

    // 04 auction: countdown and incoming bids
    const bidNow = $('#bidNow'), list = $('#bidList'), timer = $('#bidTimer');
    const names = ['retro_kid', 'n64fan', 'pixelpete', 'disc_hoarder', 'savestate', 'mem_card'];
    let price = 42, secs = 30, ni = 0;
    const auction = gsap.timeline({ repeat: -1, paused: true });
    auction.add(() => {
      secs = secs <= 1 ? 30 : secs - 3;
      timer.textContent = '00:' + String(secs).padStart(2, '0');
      const from = price; price += Math.round(gsap.utils.random(3, 14));
      const o = { v: from };
      gsap.to(o, { v: price, duration: .6, ease: 'power2.out', onUpdate: () => { bidNow.textContent = Math.round(o.v); } });
      gsap.fromTo('.bid-now', { color: '#c8f169' }, { color: '#f1efea', duration: 1 });
      const li = document.createElement('li');
      li.innerHTML = `<span>@${names[ni++ % names.length]}</span><b>$${price}</b>`;
      list.prepend(li);
      gsap.from(li, { x: -20, opacity: 0, duration: .4, ease: 'power3.out' });
      while (list.children.length > 3) list.lastChild.remove();
      if (price > 140) price = 42;
    }).to({}, { duration: 1.3 });
    projLoops.push(auction);

    // 01 ask: a question types itself, the sourced answer card lands, the grade is checked
    const askQ = $('#askQ'), askCard = $('#askCard'), askChip = $('#askChip');
    const qs = ['niyyat ke baare mein kya farmaya?', 'what was said about intentions?'];
    let qi = 0;
    const ask = gsap.timeline({ repeat: -1, repeatDelay: .6, paused: true });
    ask.set(askCard, { opacity: 0, y: 16 }).set(askChip, { opacity: 0, y: 10 })
       .add(() => {
         const q = qs[qi++ % qs.length], o = { n: 0 };
         gsap.to(o, { n: q.length, duration: 1.3, ease: 'none', onUpdate: () => { askQ.textContent = q.slice(0, Math.round(o.n)); } });
       }, 0)
       .to(askCard, { opacity: 1, y: 0, duration: .5, ease: 'back.out(1.8)' }, 1.6)
       .fromTo('.ask-ans i', { scaleX: 0 }, { scaleX: 1, duration: .5, stagger: .12, ease: 'power2.out', transformOrigin: '0 50%' }, 1.8)
       .fromTo('#askGrade', { color: '#9a9ea6' }, { color: '#c8f169', duration: .3 }, 2.5)
       .to(askChip, { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)' }, 2.6)
       .to([askCard, askChip], { opacity: 0, y: -10, duration: .4 }, 4.6)
       .add(() => { askQ.textContent = ''; }, 5);
    projLoops.push(ask);
  })();

  // ---------- contact: badge spins faster with scroll velocity; giant name fills ----------
  gsap.to('#giantFill', {
    clipPath: 'inset(0 0% 0 0)', ease: 'none',
    scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'max', scrub: true }
  });
  gsap.from('.contact-badge', { scale: 0, rotate: -180, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.contact', start: 'top 60%' } });

  // ---------- skew the whole page content slightly with scroll velocity ----------
  const skewTargets = $$('.section-title, .job-company, .contact-title');
  const skewTo = gsap.quickTo(skewTargets, 'skewY', { duration: .5, ease: 'power3' });
  ScrollTrigger.create({ onUpdate: (s) => skewTo(gsap.utils.clamp(-4, 4, s.getVelocity() / -500)) });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
