/* Bharatgarh Fort: interactions.
   Every section has its own motion idea; all content works without JS or GSAP. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '919417411938';
  let lenis = null;

  const whenLoaded = new Promise(res => {
    if (document.readyState === 'complete') res(); else addEventListener('load', res);
    setTimeout(res, 3000);
  });
  whenLoaded.then(() => root.classList.add('is-loaded'));

  /* ---------- nav ---------- */
  const nav = $('#nav'), actionbar = $('.actionbar');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 40);
    if (y > 900 && y > lastY + 3 && !document.body.classList.contains('menu-open')) nav.classList.add('is-hidden');
    else if (y < lastY - 3 || y < 900) nav.classList.remove('is-hidden');
    actionbar.classList.toggle('is-shown', y > innerHeight * .9);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('.nav-burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });

  const links = $$('.nav-links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  /* ---------- reveal, counters, score bars ---------- */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
      el.style.transitionDelay = Math.min(Math.max(sibs.indexOf(el), 0), 5) * 90 + 'ms';
      el.classList.add('is-in');
      revObs.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal]').forEach(el => revObs.observe(el));

  const countObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count;
      countObs.unobserve(el);
      if (reduce) return;
      const start = end > 1000 ? end - 240 : 0, t0 = performance.now(), dur = 1800;
      const tick = t => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  const scores = $('.scores');
  new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { scores.classList.add('is-in'); o.disconnect(); } }, { threshold: .3 }).observe(scores);

  /* ---------- room card sliders (buttons + swipe) ---------- */
  $$('[data-room-card]').forEach(card => {
    const imgs = $$('.slides img', card), no = $('.slide-no', card);
    let i = 0;
    const go = d => {
      imgs[i].classList.remove('is-on');
      i = (i + d + imgs.length) % imgs.length;
      imgs[i].classList.add('is-on');
      no.textContent = `${i + 1} / ${imgs.length}`;
    };
    $('.prev', card).addEventListener('click', () => go(-1));
    $('.next', card).addEventListener('click', () => go(1));
    const media = $('.card-media', card);
    let sx = null;
    media.addEventListener('pointerdown', e => { if (!e.target.closest('button')) sx = e.clientX; });
    media.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null; });
    media.style.touchAction = 'pan-y';
  });

  /* ---------- gallery wall ---------- */
  const PHOTOS = [
    ['own-fort', 'The fort on its hilltop', 'views', 900, 675],
    ['deori-entrance', 'The Deori entrance', 'spaces', 900, 1350],
    ['heritage-suite', 'Heritage Suite', 'rooms', 900, 600],
    ['sunset', 'Sunset over the fish ponds', 'views', 900, 600],
    ['staircase', 'The winding staircase', 'spaces', 900, 1350],
    ['own-deluxe', 'Deluxe Room', 'rooms', 900, 557],
    ['fort-lawn', 'The fort lawn', 'views', 900, 601],
    ['sitting-area-2', 'The arched hall', 'spaces', 900, 600],
    ['bastion-suite', 'Bastion Suite', 'rooms', 900, 600],
    ['heritage-terrace-2', 'Evening on the terrace', 'views', 900, 600],
    ['sitting-room', 'The Sitting Room', 'spaces', 900, 1350],
    ['bath-2', 'A guest bathroom', 'rooms', 900, 612],
    ['exterior-2', 'The canal and railway bridge', 'views', 900, 600],
    ['dining-room', 'The Dining Room', 'spaces', 900, 600],
    ['bastion-suite-2', 'Bastion Suite sitting corner', 'rooms', 900, 600],
    ['bastion-view', 'View from the Bastion Suite', 'views', 900, 600],
    ['mgmt-b', 'Lunch is served', 'spaces', 900, 594],
    ['antique-victorian', 'Antique Victorian dresser', 'rooms', 900, 600],
    ['heritage-terrace', 'Heritage Suite terrace', 'views', 900, 600],
    ['courtyard', 'Courtyard doors', 'spaces', 900, 600],
    ['deluxe-room', 'Deluxe Room bed', 'rooms', 900, 597],
    ['exterior-3', 'Dawn over the forest', 'views', 900, 600],
    ['sitting-area', 'The sitting area', 'spaces', 900, 600],
    ['mgmt-a', 'Bathroom detail', 'rooms', 900, 600],
    ['own-lawn', 'Palms and the gazebo', 'views', 900, 563],
    ['grounds', 'The grounds from the ramparts', 'views', 900, 600],
  ];
  const wall = $('#wall');
  PHOTOS.forEach(([f, cap, cat, w, h], i) => {
    const fig = document.createElement('figure');
    fig.dataset.cat = cat; fig.dataset.i = i;
    fig.innerHTML = `<button type="button" aria-label="Open photo: ${cap}"><img src="assets/opt/${f}-900.webp" alt="${cap}" loading="lazy" width="${w}" height="${h}"><figcaption>${cap}</figcaption></button>`;
    wall.appendChild(fig);
  });
  let visible = PHOTOS.map((_, i) => i);
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.filter;
    visible = [];
    $$('figure', wall).forEach(fig => {
      const show = f === 'all' || fig.dataset.cat === f;
      fig.classList.toggle('is-out', !show);
      if (show) visible.push(+fig.dataset.i);
    });
    window.ScrollTrigger && ScrollTrigger.refresh();
  }));
  wall.addEventListener('click', e => { const fig = e.target.closest('figure'); if (fig) openLightbox(visible.indexOf(+fig.dataset.i)); });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let cur = 0;
  const show = k => {
    cur = (k + visible.length) % visible.length;
    const [f, cap] = PHOTOS[visible[cur]];
    lbImg.src = `assets/opt/${f}-1800.webp`; lbImg.alt = cap; lbCap.textContent = cap;
  };
  function openLightbox(k) { show(k); lb.showModal(); lenis?.stop(); }
  lb.addEventListener('close', () => lenis?.start());
  $('.lb-close', lb).onclick = () => lb.close();
  $('.lb-prev', lb).onclick = () => show(cur - 1);
  $('.lb-next', lb).onclick = () => show(cur + 1);
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  let tsx = null;
  lb.addEventListener('touchstart', e => { tsx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tsx == null) return; const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); tsx = null; });

  /* ---------- map facade ---------- */
  $('#mapLoad').addEventListener('click', function () {
    const f = document.createElement('iframe');
    f.title = 'Map showing Bharatgarh Fort'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=Bharatgarh+Fort,+Rupnagar,+Punjab&z=13&output=embed';
    this.replaceWith(f);
  });

  /* ---------- booking → WhatsApp ---------- */
  const form = $('#bookForm'), err = $('#formError');
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const iso = d => d.toISOString().slice(0, 10);
  form.in.min = iso(today);
  form.in.addEventListener('change', () => {
    const d = new Date(form.in.value); d.setDate(d.getDate() + 1);
    form.out.min = iso(d);
    if (!form.out.value || form.out.value <= form.in.value) form.out.value = iso(d);
  });
  $$('[data-room]').forEach(a => a.addEventListener('click', () => { form.room.value = a.dataset.room; }));
  form.addEventListener('submit', e => {
    e.preventDefault(); err.textContent = '';
    if (!form.name.value.trim()) { err.textContent = 'Please tell us your name.'; form.name.focus(); return; }
    if (!form.in.value || !form.out.value) { err.textContent = 'Please choose your check-in and check-out dates.'; return; }
    if (form.out.value <= form.in.value) { err.textContent = 'Check-out must be after check-in.'; return; }
    const fmt = v => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const msg = ['Hello Bharatgarh Fort, I would like to book a stay.', `Name: ${form.name.value.trim()}`, `Dates: ${fmt(form.in.value)} to ${fmt(form.out.value)}`, `Room: ${form.room.value}`, `Guests: ${form.guests.value}`, form.note.value.trim() ? `Note: ${form.note.value.trim()}` : ''].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
  $('#year').textContent = new Date().getFullYear();

  /* =====================================================
     Motion layer
     ===================================================== */
  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger || reduce) { root.classList.add('is-loaded'); return; }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    root.classList.add('has-gsap');
    const mobile = () => innerWidth <= 820;

    if (window.Lenis) {
      lenis = window.lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }

    /* 0 · intro: the year counts up, then the page rises */
    const heroPin = $('.hero-pin');
    gsap.set(heroPin, { '--hm': '300vh' });
    gsap.set('.hero-media img', { scale: 1.25 });
    gsap.set(['.hero-copy .label', '.hero-title', '.hero-foot'], { opacity: 0, y: 40 });
    const yearEl = $('.loader-count'), yr = { v: 1700 };
    gsap.to(yr, { v: 1783, duration: 1.6, ease: 'power2.out', onUpdate: () => { yearEl.textContent = Math.round(yr.v); } });
    whenLoaded.then(() => {
      gsap.timeline({ delay: .4, onComplete: () => { $('.loader').style.display = 'none'; lenis?.start(); } })
        .to('.loader > *', { opacity: 0, y: -20, duration: .5, stagger: .05, ease: 'power2.in' })
        .to('.loader', { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '-=.1')
        .to('.hero-media img', { scale: 1, duration: 2.4, ease: 'power3.out' }, '-=.8')
        .to(['.hero-copy .label', '.hero-title', '.hero-foot'], { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: 'power3.out' }, '-=2.1');
    });

    /* 1 · hero: the full-screen fort draws back into an arch window */
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=120%', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } })
      .to(heroPin, { '--hm': () => (mobile() ? '56vh' : '74vh'), ease: 'power2.inOut', duration: 1 }, 0)
      .to('.hero-copy', { opacity: 0, y: -60, duration: .35, ease: 'power1.in' }, 0)
      .to('.hero-foot', { opacity: 0, duration: .2 }, 0)
      .to('.hero-shade', { opacity: .25, duration: .8 }, 0)
      .to('.hero-arch', { opacity: 1, duration: .25 }, .75)
      .fromTo('.hero-side-l', { opacity: 0, x: () => (mobile() ? 0 : -40), y: () => (mobile() ? -20 : 0) }, { opacity: 1, x: 0, y: 0, duration: .3 }, .7)
      .fromTo('.hero-side-r', { opacity: 0, x: () => (mobile() ? 0 : 40), y: () => (mobile() ? 20 : 0) }, { opacity: 1, x: 0, y: 0, duration: .3 }, .75);

    /* 2 · statement: words light up as you read */
    const st = $('.statement');
    st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', st), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 78%', end: 'bottom 42%', scrub: true } });

    /* 3 · step inside: vertical scroll walks you sideways through the house */
    const inside = $('.inside'), track = $('.inside-track');
    inside.classList.add('is-live');
    const panels = $$('.panel', track), counter = $('.inside-count b'), bar = $('.inside-bar i');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const hTween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.inside-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => {
          bar.style.transform = `scaleX(${self.progress})`;
          const n = Math.min(panels.length, Math.max(1, Math.ceil(self.progress * panels.length + .01)));
          counter.textContent = String(n).padStart(2, '0');
        }
      }
    });
    panels.forEach(p => {
      gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from($('figcaption', p), { opacity: 0, y: 24, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 75%' } });
    });

    /* 4 · rooms: each card settles back as the next one slides over it (desktop) */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 821px)', () => {
      const cards = $$('.card');
      cards.slice(0, -1).forEach((card, i) => {
        gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
          scale: .93, filter: 'brightness(.9)', ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 15%', scrub: true }
        });
      });
    });
    mm.add('(max-width: 820px)', () => {
      $$('.card').forEach(card => gsap.from(card, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%' } }));
    });

    /* 5 · details: photos drift at different speeds */
    $$('.collage img').forEach(img => {
      gsap.fromTo(img, { yPercent: -(+img.dataset.speed) }, { yPercent: +img.dataset.speed, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* 5b · grounds: a small window opens to the whole estate */
    gsap.fromTo('.grounds-media', { clipPath: () => (mobile() ? 'inset(14% 10% 14% 10%)' : 'inset(16% 24% 16% 24%)') }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: '.grounds-stage', start: 'top 90%', end: 'top 5%', scrub: true, invalidateOnRefresh: true }
    });
    gsap.fromTo('.grounds-media img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.grounds-stage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.grounds-copy > *', { opacity: 0, y: 40, stagger: .12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.grounds-stage', start: 'top 20%' } });

    /* 6 · a day here: the clock turns and the light changes from dawn to night */
    const day = $('.day'), timeEl = $('.day-time'), partEl = $('.day-part');
    $$('.moment').forEach(m => {
      ScrollTrigger.create({
        trigger: m, start: 'top 60%', end: 'bottom 60%',
        onToggle: self => {
          if (!self.isActive) return;
          if (timeEl.textContent !== m.dataset.time) {
            gsap.fromTo([timeEl, partEl], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .05 });
            timeEl.textContent = m.dataset.time; partEl.textContent = m.dataset.part;
          }
          gsap.to(day, { '--day-bg': m.dataset.bg, '--day-fg': m.dataset.fg, duration: 1.2, ease: 'power2.out', overwrite: true });
        }
      });
      gsap.from($('img', m), { clipPath: 'inset(12% 8% 12% 8%)', scale: 1.08, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: m, start: 'top 85%' } });
    });

    /* 7 · legacy: five chapters; each image wipes in, sepia giving way to colour */
    const legacy = $('.legacy');
    legacy.classList.add('is-live');
    const eras = $$('.era'), shots = $$('.ly-shot'), num = $('.ly-num');
    const railBtns = $$('.legacy-rail button'), railFill = $('.rail-line i');
    const years = eras.map(e => +e.dataset.year);
    years[years.length - 1] = new Date().getFullYear();
    const yv = { v: years[0] };
    const setRail = k => railBtns.forEach((b, i) => b.classList.toggle('is-on', i === k));
    setRail(0);
    shots.forEach((sh, i) => { sh.style.zIndex = i + 1; });
    const ltl = gsap.timeline({ defaults: { ease: 'none' } });
    ltl.to({}, { duration: .5 }); // linger on chapter I
    for (let i = 1; i < eras.length; i++) {
      ltl.addLabel('ch' + i)
        .to(yv, { v: years[i], duration: 1, ease: 'power1.inOut', onUpdate: () => { num.textContent = Math.round(yv.v); } }, 'ch' + i)
        .to(eras[i - 1], { opacity: 0, y: -28, duration: .35 }, 'ch' + i)
        .fromTo($('img', shots[i]), { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: 'power2.inOut' }, 'ch' + i)
        .to($('img', shots[i - 1]), { scale: 1.06, duration: 1 }, 'ch' + i)
        .to($('figcaption', shots[i - 1]), { opacity: 0, duration: .3 }, 'ch' + i)
        .fromTo($('figcaption', shots[i]), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 }, 'ch' + i + '+=.7')
        .fromTo(eras[i], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .45, ease: 'power2.out' }, 'ch' + i + '+=.55')
        .to({}, { duration: .5 });
    }
    const lst = ScrollTrigger.create({
      animation: ltl, trigger: '.legacy-pin', start: 'top top', end: () => '+=' + innerHeight * 4.2, pin: true, scrub: 1, anticipatePin: 1,
      onUpdate: self => {
        railFill.style.transform = `scaleX(${self.progress})`;
        const t = self.progress * ltl.duration();
        let k = 0;
        for (let i = 1; i < eras.length; i++) if (t >= ltl.labels['ch' + i] + .6) k = i;
        setRail(k);
      }
    });
    railBtns.forEach((b, i) => b.addEventListener('click', () => {
      const t = i === 0 ? 0 : ltl.labels['ch' + i] + 1.2;
      const y = lst.start + (t / ltl.duration()) * (lst.end - lst.start);
      lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
    }));

    /* footer wordmark rises */
    gsap.from('.wordmark', { yPercent: 60, opacity: 0, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.footer', start: 'top 75%' } });

    /* headings: line slides up (made last, so pinned sections are measured first) */
    $$('[data-split]').forEach(h => {
      h.innerHTML = `<span class="split-line"><span>${h.innerHTML}</span></span>`;
      gsap.from($('.split-line > span', h), { yPercent: 110, duration: 1.3, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });

    whenLoaded.then(() => ScrollTrigger.refresh());
  }

  if (window.gsap) initMotion(); else addEventListener('load', initMotion);
})();
