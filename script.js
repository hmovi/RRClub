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
  const vids = [...document.querySelectorAll('video')];
  const kick = v => {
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
    const vo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) kick(e.target); }));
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
  const EMAIL = document.body.dataset.email || 'hello@solitonpower.com';
  document.querySelectorAll('form[data-ajax]').forEach(form => {
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if (data.company) return; // honeypot
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true;
      status.className = 'form-status'; status.textContent = 'Sending…';
      try {
        const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, page: location.pathname }) });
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

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
