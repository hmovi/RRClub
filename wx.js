// Snow & surf report: renders /api/conditions into the home page (#conditions).
(() => {
  const roots = [...document.querySelectorAll('[data-wx-root]')];
  const ticker = document.querySelector('[data-wx-ticker]');
  if (!roots.length && !ticker) return;

  const cloud = (x = 0, y = 0, fill = '#cfd8de') =>
    `<path transform="translate(${x} ${y})" fill="${fill}" d="M19 46h28a10 10 0 0 0 1-20 14 14 0 0 0-27-4 9 9 0 0 0-2 24z"/>`;
  const sun = (cx, cy, r, rays = true) =>
    `<g class="i-sun">${rays ? `<g class="i-rays" style="transform-origin:${cx}px ${cy}px" stroke="#e8a93a" stroke-width="3" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315]
      .map((a) => { const t = (a * Math.PI) / 180; return `<line x1="${cx + Math.cos(t) * (r + 5)}" y1="${cy + Math.sin(t) * (r + 5)}" x2="${cx + Math.cos(t) * (r + 10)}" y2="${cy + Math.sin(t) * (r + 10)}"/>`; }).join('')}</g>` : ''}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2b84b"/></g>`;
  const moon = (cx, cy, r) =>
    `<g class="i-moon"><path fill="#e7dfc3" d="M${cx + r * 0.3} ${cy - r}a${r} ${r} 0 1 0 ${r * 0.7} ${r * 1.55}A${r * 0.8} ${r * 0.8} 0 0 1 ${cx + r * 0.3} ${cy - r}z"/></g>`;
  const stars = `<g fill="#e7dfc3"><circle class="i-star" cx="50" cy="14" r="1.8"/><circle class="i-star s2" cx="56" cy="26" r="1.3"/><circle class="i-star s3" cx="42" cy="8" r="1.1"/></g>`;
  const drops = (n = 3) => Array.from({ length: n }, (_, i) => `<line class="i-drop d${i}" x1="${24 + i * 9}" y1="48" x2="${22 + i * 9}" y2="54" stroke="#6f98b8" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  const flakes = (n = 3, x0 = 24) =>
    Array.from({ length: n }, (_, i) => { const x = x0 + i * 9; return `<g class="i-flake f${i}" style="transform-origin:${x}px 52px"><path d="M${x} 48v8M${x - 4} 52h8M${x - 3} 49l6 6M${x + 3} 49l-6 6" stroke="#8fb3cc" stroke-width="1.8" stroke-linecap="round"/></g>`; }).join('');

  const ICONS = {
    sun: () => sun(32, 32, 11),
    night: () => moon(30, 32, 14) + stars,
    'sun-cloud': () => sun(24, 22, 9) + `<g class="i-drift">${cloud(4, 4)}</g>`,
    'night-cloud': () => moon(22, 22, 10) + stars + `<g class="i-drift">${cloud(4, 6, '#b8c3cb')}</g>`,
    cloud: () => `<g class="i-drift">${cloud(-6, -2, '#b9c4cc')}</g><g class="i-drift r">${cloud(4, 4)}</g>`,
    rain: () => `<g class="i-drift">${cloud(0, -6, '#aeb9c2')}</g>${drops()}`,
    sleet: () => `<g class="i-drift">${cloud(0, -6, '#aeb9c2')}</g>${drops(2)}${flakes(1, 44)}`,
    snow: () => `<g class="i-drift">${cloud(0, -6, '#c3cdd4')}</g>${flakes()}`,
    fog: () => `<g stroke="#b3bec6" stroke-width="3.2" stroke-linecap="round"><line class="i-fog" x1="12" y1="26" x2="46" y2="26"/><line class="i-fog r" x1="18" y1="34" x2="52" y2="34"/><line class="i-fog" x1="10" y1="42" x2="44" y2="42"/></g>`,
    waves: () =>
      `<defs><clipPath id="wvc"><rect x="6" y="12" width="52" height="42" rx="10"/></clipPath></defs><g clip-path="url(#wvc)"><path class="i-wave" fill="#8fc7d9" d="M-58 34c8 0 8-6 16-6s8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6V60H-58z"/><path class="i-wave b" fill="#4f93ad" d="M-58 42c8 0 8-6 16-6s8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6 8-6 16-6 8 6 16 6V60H-58z"/></g>`,
  };
  const icon = (k, label) => `<svg class="wx-ico" viewBox="0 0 64 64" role="img" aria-label="${label}">${(ICONS[k] || ICONS.cloud)()}</svg>`;
  const LABEL = { sun: 'Sunny', night: 'Clear night', 'sun-cloud': 'Partly cloudy', 'night-cloud': 'Partly cloudy night', cloud: 'Cloudy', rain: 'Rain', sleet: 'Sleet', snow: 'Snowing', fog: 'Fog', waves: 'Waves' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const title = (s) => s.charAt(0) + s.slice(1).toLowerCase();

  const bars = (days, key, max, fmt) =>
    `<div class="wx-bars" role="img" aria-label="${days.map((d) => `${title(d.label)} ${d[key] ?? 0}`).join(', ')}">${days
      .map((d, i) => {
        const v = d[key] ?? 0;
        const h = v > 0 ? Math.max(6, Math.round((v / max) * 100)) : 0;
        return `<div class="wx-bar${i === 0 ? ' now' : ''}"><span class="v">${v > 0 ? fmt(v) : ''}</span><span class="b" style="--h:${h}%"></span><span class="d">${d.label}</span></div>`;
      })
      .join('')}</div>`;

  const snowCard = (s, i, rank = String(i + 1).padStart(2, '0'), home = s.home) => `<article class="wx-card${home ? ' home' : ''}">
      <header><span class="wx-rank">${rank}</span><div class="wx-name"><h3>${esc(s.name)}</h3><p>${esc(s.region)} · ${esc(s.country)}</p></div>${icon(s.now.icon, LABEL[s.now.icon] || '')}</header>
      <p class="wx-big"><b>${s.total}</b><span>cm</span><small>next 7 days</small></p>
      <div class="wx-badges">${s.storm72 >= 10 ? `<span class="wx-badge">Storm ${s.storm72} cm / 72h</span>` : ''}${s.rainAtTop ? `<span class="wx-badge line">Rain at top ${title(s.rainAtTop)}</span>` : ''}${s.storm72 < 10 && !s.rainAtTop ? `<span class="wx-badge soft">${s.total ? 'Light snow' : 'Dry spell'}</span>` : ''}</div>
      ${bars(s.days, 'snow', Math.max(12, ...s.days.map((d) => d.snow)), (v) => v)}
      <p class="wx-foot">${s.now.temp}°C at ${s.alt.toLocaleString('en-CA')} m · wind ${s.now.wind} km/h</p>
    </article>`;

  const surfCard = (s, i, rank = 'Surf') => `<article class="wx-card surf">
      <header><span class="wx-rank">${rank}</span><div class="wx-name"><h3>${esc(s.name)}</h3><p>${esc(s.region)} · ${esc(s.country)}</p></div>${icon('waves', 'Waves')}</header>
      <p class="wx-big"><b>${s.wave}</b><span>m</span><small>waves now · ${s.waveFt} ft</small></p>
      <div class="wx-badges"><span class="wx-badge">${esc(s.rating)} · ${s.swell.height} m @ ${s.swell.period}s ${s.swell.dir}</span><span class="wx-badge line">${esc(s.now.windType)} · ${s.now.wind} km/h ${s.now.windDir}</span></div>
      ${bars(s.days, 'wave', Math.max(2.5, ...s.days.map((d) => d.wave || 0)), (v) => v.toFixed(1))}
      <p class="wx-foot"><span class="wx-mini">${icon(s.now.icon, LABEL[s.now.icon] || '')}</span>${s.now.temp}°C air${s.water != null ? ` · ${s.water}°C water` : ''}${s.best ? ` · best ${s.best.label === 'NOW' ? 'today' : title(s.best.label)} ${s.best.wave} m` : ''}</p>
    </article>`;

  const skeleton = (n) => Array.from({ length: n }, () => '<article class="wx-card skel" aria-hidden="true"></article>').join('');
  const SKEL = { snow: 5, surf: 2, spot: 1 };
  roots.forEach((r) => { r.querySelector('[data-wx="cards"]').innerHTML = skeleton(SKEL[r.dataset.mode] || 1); });

  const runTicker = (d) => {
    if (!ticker) return;
    const items = [
      ...d.snow.map((s) => ({ ico: icon(s.now.icon, LABEL[s.now.icon] || ''), name: `${s.name} · Snow`, info: `${s.total} cm next 7 days · ${s.now.temp}°C` })),
      ...d.surf.map((s) => ({ ico: icon('waves', 'Waves'), name: `${s.name} · Surf`, info: `${s.wave} m waves · ${s.rating}${s.water != null ? ` · ${s.water}°C water` : ''}` })),
    ];
    if (!items.length) return;
    // alternate snow and surf so both show up often
    const sn = items.filter((x) => x.name.endsWith('Snow')), sf = items.filter((x) => x.name.endsWith('Surf'));
    const order = []; for (let i = 0; i < Math.max(sn.length, sf.length * 2); i++) { if (sn[i]) order.push(sn[i]); if (i % 2 === 0 && sf[i / 2]) order.push(sf[i / 2]); }
    const slot = ticker.querySelector('[data-wx="slot"]');
    const show = (it) => { slot.innerHTML = `${it.ico}<span class="wx-tick-txt"><b>${esc(it.name)}</b><span>${esc(it.info)}</span></span>`; };
    let i = 0; show(order[0]); ticker.hidden = false;
    if (order.length < 2) return;
    let paused = false;
    ticker.addEventListener('mouseenter', () => { paused = true; });
    ticker.addEventListener('mouseleave', () => { paused = false; });
    setInterval(() => {
      if (paused || document.hidden) return;
      i = (i + 1) % order.length;
      slot.classList.add('out');
      setTimeout(() => { show(order[i]); slot.classList.remove('out'); }, 350);
    }, 4000);
  };


  const render = (r, d) => {
    const el = r.querySelector('[data-wx="cards"]');
    const mode = r.dataset.mode;
    let html = '';
    if (mode === 'snow') html = d.snow.map((s, i) => snowCard(s, i)).join('');
    else if (mode === 'surf') html = d.surf.map((s, i) => surfCard(s, i)).join('');
    else {
      const id = r.dataset.spot;
      const sn = d.snow.find((x) => x.id === id);
      const sf = d.surf.find((x) => x.id === id);
      html = sn ? snowCard(sn, 0, 'Live', false) : sf ? surfCard(sf, 0, 'Live') : '';
    }
    if (!html) { r.hidden = true; return; }
    el.innerHTML = html;
    const upd = r.querySelector('[data-wx="updated"]');
    if (upd) upd.textContent = `Forecast updated ${new Date(d.updated).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · refreshes every ${d.refreshHours} hours`;
  };

  fetch('/api/conditions')
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((d) => { roots.forEach((r) => render(r, d)); runTicker(d); })
    .catch(() => roots.forEach((r) => { r.hidden = true; }));
})();
