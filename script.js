(() => {
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const links = document.querySelector('.nav-links');
  if (btn && links) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open);
      links.classList.toggle('open', open);
      header.classList.toggle('menu-open', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); header.classList.remove('menu-open');
    }));
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  // Videos: every video autoplays (muted + inline). If the browser or phone blocks it
  // (iPhone Low Power Mode, Safari autoplay settings, data saver), the first tap, click,
  // scroll or key press anywhere on the page starts all of them.
  const vids = [...document.querySelectorAll('video:not([data-reel])')];
  const kick = v => {
    if (v.dataset.vis === '0') return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    if (!v.paused) return;
    const p = v.play(); if (p) p.catch(() => {});
  };
  const kickAll = () => vids.forEach(kick);
  vids.forEach(v => {
    v.controls = false;
    ['loadedmetadata', 'canplay', 'pause', 'suspend'].forEach(ev => v.addEventListener(ev, () => { if (!document.hidden) kick(v); }));
  });
  kickAll();
  window.addEventListener('load', kickAll);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kickAll(); });
  const gesture = () => { kickAll(); if (vids.every(v => !v.paused)) ['pointerup', 'touchend', 'click', 'keydown', 'scroll', 'wheel'].forEach(ev => window.removeEventListener(ev, gesture)); };
  ['pointerup', 'touchend', 'click', 'keydown', 'scroll', 'wheel'].forEach(ev => window.addEventListener(ev, gesture, { passive: true }));
  if ('IntersectionObserver' in window) {
    // Play videos while on screen, pause them when off screen (saves battery and data).
    const vo = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      v.dataset.vis = e.isIntersecting ? '1' : '0';
      if (e.isIntersecting) kick(v); else if (!v.paused) v.pause();
    }), { rootMargin: '200px 0px' });
    vids.forEach(v => vo.observe(v));
  }

  // Phone carousel dots (mobile)
  document.querySelectorAll('.phones').forEach(track => {
    const dots = track.parentElement.querySelectorAll('.carousel-dots i');
    if (!dots.length) return;
    track.addEventListener('scroll', () => {
      const items = [...track.children];
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, d = Infinity;
      items.forEach((it, i) => { const c = it.offsetLeft + it.offsetWidth / 2; if (Math.abs(c - mid) < d) { d = Math.abs(c - mid); best = i; } });
      dots.forEach((dot, i) => dot.classList.toggle('on', i === best));
    }, { passive: true });
  });

  // Forms → /api/contact (Vercel function). Falls back to email if it isn't configured yet.
  const EMAIL = document.body.dataset.email || 'team@restlessreckless.com';
  document.querySelectorAll('form[data-ajax]').forEach(form => {
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const fd = new FormData(form);
      const data = {};
      for (const k of new Set(fd.keys())) data[k] = fd.getAll(k).join(', ');
      if (data.company) return; // honeypot
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true;
      status.className = 'form-status'; status.textContent = 'Sending…';
      try {
        const res = await fetch(form.dataset.endpoint || '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, page: location.pathname }) });
        if (!res.ok) throw new Error('send failed');
        form.reset();
        status.classList.add('ok');
        status.textContent = form.dataset.ok || "Thanks! We'll be in touch soon.";
        if (window.va) window.va('event', { name: form.dataset.event || 'enquiry' });
      } catch (e) {
        status.classList.add('err');
        status.innerHTML = `Sorry, that didn't go through. Email us at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
      } finally { submit.disabled = false; }
    });
  });


  // 27/28 Adventures dropdown
  document.querySelectorAll('.dd').forEach(dd => {
    const b = dd.querySelector('.dd-btn');
    const set = open => { dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open); };
    b.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } });
  });

  // Camera-roll slideshow: rotates by itself, pauses on hover/focus or when off screen.
  document.querySelectorAll('[data-slides]').forEach(box => {
    const slides = [...box.querySelectorAll('.slide')];
    if (slides.length < 2) return;
    const cap = box.querySelector('.slide-cap');
    const bar = box.querySelector('.slide-progress i');
    const ms = +box.dataset.interval || 3200;
    if (bar) bar.style.setProperty('--dur', ms + 'ms');
    let i = 0, timer = null, hover = false, seen = false;
    const preload = n => { const img = slides[n % slides.length].querySelector('img'); if (img) img.loading = 'eager'; };
    const show = n => {
      slides[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('on');
      if (cap) cap.textContent = slides[i].dataset.cap || '';
      preload(i + 1);
      if (bar) { bar.classList.remove('run'); void bar.offsetWidth; if (timer) bar.classList.add('run'); }
    };
    const stop = () => { clearInterval(timer); timer = null; if (bar) bar.classList.remove('run'); };
    const start = () => { if (timer || hover || !seen || document.hidden) return; timer = setInterval(() => show(i + 1), ms); if (bar) { bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); } };
    if (cap) cap.textContent = slides[0].dataset.cap || '';
    box.querySelector('[data-next]')?.addEventListener('click', () => { stop(); show(i + 1); start(); });
    box.querySelector('[data-prev]')?.addEventListener('click', () => { stop(); show(i - 1); start(); });
    box.addEventListener('pointerenter', () => { hover = true; stop(); });
    box.addEventListener('pointerleave', () => { hover = false; start(); });
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { stop(); show(i + (dx < 0 ? 1 : -1)); start(); } x0 = null; }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; if (seen) { preload(1); preload(2); start(); } else stop(); }), { threshold: .25 }).observe(box);
    } else { seen = true; start(); }
  });


  // Travel notebook (page-flip photo booklet)
  document.querySelectorAll('[data-notebook]').forEach(nb => {
    const leaves = [...nb.querySelectorAll('.nb-leaf')];
    const count = nb.querySelector('[data-nb-count]');
    const book = nb.querySelector('.nb-book');
    let cur = 0;
    leaves.forEach((l, k) => l.style.setProperty('--z', k));
    const render = () => {
      leaves.forEach((l, k) => l.classList.toggle('flipped', k < cur));
      if (count) count.textContent = 'Page ' + (cur + 1) + ' of ' + leaves.length;
      [cur + 1, cur + 2].forEach(k => leaves[k]?.querySelectorAll('img').forEach(im => { im.loading = 'eager'; }));
    };
    const go = d => { cur = (cur + d + leaves.length) % leaves.length; render(); };
    // wrapping back to page 1 un-flips everything at once
    nb.querySelector('[data-nb-next]')?.addEventListener('click', () => go(1));
    nb.querySelector('[data-nb-prev]')?.addEventListener('click', () => go(-1));
    book.addEventListener('click', () => go(1));
    nb.tabIndex = 0;
    nb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); });
    let x0 = null;
    book.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    book.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
    render();
  });

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
