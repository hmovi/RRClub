// Vercel serverless function: snow and surf report for the R&R home page.
//
// Weather, wind, snow and rain: MET Norway Locationforecast 2.0 (CC BY 4.0), at each
// mountain's top lift (altitude-corrected temperatures).
// Waves, swell and water temperature: Open-Meteo Marine API (CC BY 4.0), because MET Norway's
// ocean forecast only covers Northwestern Europe.
//
// The response is cached on Vercel's CDN for 4 hours, so the upstream APIs are called at most
// a few times a day no matter how many people visit (MET Norway asks for exactly this).

const UA = 'RestlessRecklessClub/1.0 (+https://www.restlessreckless.com; team@restlessreckless.com)';
const CACHE_SECONDS = 4 * 60 * 60;

const SNOW = [
  { id: 'whistler', name: 'Whistler Blackcomb', region: 'BC', country: 'Canada', lat: 50.059, lon: -122.956, alt: 2180, tz: 'America/Vancouver', home: true },
  { id: 'niseko', name: 'Niseko', region: 'Hokkaido', country: 'Japan', lat: 42.873, lon: 140.656, alt: 1200, tz: 'Asia/Tokyo' },
  { id: 'hakuba', name: 'Hakuba', region: 'Nagano', country: 'Japan', lat: 36.701, lon: 137.808, alt: 1830, tz: 'Asia/Tokyo' },
  { id: 'val-thorens', name: 'Val Thorens', region: 'Savoie', country: 'France', lat: 45.29, lon: 6.58, alt: 3200, tz: 'Europe/Paris' },
  { id: 'st-anton', name: 'St. Anton', region: 'Tyrol', country: 'Austria', lat: 47.1555, lon: 10.2135, alt: 2650, tz: 'Europe/Vienna' },
];

// offshore = compass direction the wind blows FROM when it is offshore at that beach
const SURF = [
  { id: 'tofino', name: 'Tofino', region: 'BC', country: 'Canada', lat: 49.096, lon: -125.884, sea: [49.07, -125.93], tz: 'America/Vancouver', offshore: 45 },
  { id: 'hiriketiya', name: 'Hiriketiya', region: 'Southern Province', country: 'Sri Lanka', lat: 5.966, lon: 80.705, sea: [5.93, 80.71], tz: 'Asia/Colombo', offshore: 340 },
];

const getJSON = async (url, fetchImpl) => {
  const r = await fetchImpl(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};

const dayKey = (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const weekday = (d, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(d).toUpperCase();
const sevenDays = (now, tz) => {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + i * 864e5);
    out.push({ key: dayKey(d, tz), label: i === 0 ? 'NOW' : weekday(d, tz) });
  }
  return out;
};

// Snow-to-liquid ratio by temperature at the top (cm of snow per mm of precipitation)
const snowCm = (mm, t) => {
  if (t > 1.5) return 0;
  const ratio = t <= -8 ? 15 : t <= -3 ? 12 : t <= 0.5 ? 10 : 6;
  return (mm * ratio) / 10;
};

const iconFor = (sym = '') => {
  const night = sym.endsWith('_night');
  if (/snow/.test(sym)) return 'snow';
  if (/sleet/.test(sym)) return 'sleet';
  if (/rain|thunder/.test(sym)) return 'rain';
  if (/fog/.test(sym)) return 'fog';
  if (/^cloudy/.test(sym)) return 'cloud';
  if (/fair|partlycloudy/.test(sym)) return night ? 'night-cloud' : 'sun-cloud';
  if (/clearsky/.test(sym)) return night ? 'night' : 'sun';
  return 'cloud';
};

const compass = (deg) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((deg % 360) + 360) % 360) / 45) % 8];
const r1 = (n) => Math.round(n * 10) / 10;

// Walk MET's timeseries into non-overlapping blocks (hourly first, then 6-hourly)
const blocks = (ts) => {
  const out = [];
  let covered = 0;
  for (let i = 0; i < ts.length; i++) {
    const e = ts[i];
    const t = Date.parse(e.time);
    if (t < covered) continue;
    const temp = e.data.instant.details.air_temperature;
    if (e.data.next_1_hours) {
      out.push({ t, hours: 1, mm: e.data.next_1_hours.details?.precipitation_amount || 0, temp });
      covered = t + 36e5;
    } else if (e.data.next_6_hours) {
      const nxt = ts.find((x) => Date.parse(x.time) >= t + 6 * 36e5);
      const t2 = nxt ? nxt.data.instant.details.air_temperature : temp;
      out.push({ t, hours: 6, mm: e.data.next_6_hours.details?.precipitation_amount || 0, temp: (temp + t2) / 2 });
      covered = t + 6 * 36e5;
    }
  }
  return out;
};

const nowFromMet = (ts) => {
  const e = ts[0];
  const d = e.data.instant.details;
  const sym = e.data.next_1_hours?.summary?.symbol_code || e.data.next_6_hours?.summary?.symbol_code || '';
  return { icon: iconFor(sym), symbol: sym, temp: Math.round(d.air_temperature), wind: Math.round((d.wind_speed || 0) * 3.6), windFrom: d.wind_from_direction };
};

const metUrl = (p) =>
  `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat.toFixed(4)}&lon=${p.lon.toFixed(4)}${p.alt ? `&altitude=${p.alt}` : ''}`;

async function snowSpot(p, fetchImpl, now) {
  const met = await getJSON(metUrl(p), fetchImpl);
  const ts = met.properties.timeseries;
  const days = sevenDays(now, p.tz).map((d) => ({ ...d, snow: 0, rain: 0 }));
  const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
  const bl = blocks(ts).filter((b) => b.t + b.hours * 36e5 > now.getTime());
  for (const b of bl) {
    const i = idx[dayKey(new Date(b.t), p.tz)];
    if (i === undefined) continue;
    b.cm = snowCm(b.mm, b.temp);
    days[i].snow += b.cm;
    if (b.temp > 1.5) days[i].rain += b.mm;
  }
  // biggest 72-hour snowfall window
  let storm = 0;
  for (let a = 0; a < bl.length; a++) {
    let sum = 0;
    for (let z = a; z < bl.length && bl[z].t < bl[a].t + 72 * 36e5; z++) sum += bl[z].cm || 0;
    storm = Math.max(storm, sum);
  }
  const rainDay = days.find((d) => d.rain >= 2);
  return {
    ...pick(p),
    alt: p.alt,
    home: !!p.home,
    now: nowFromMet(ts),
    total: Math.round(days.reduce((s, d) => s + d.snow, 0)),
    storm72: Math.round(storm),
    rainAtTop: rainDay ? rainDay.label : null,
    days: days.map((d) => ({ label: d.label, snow: Math.round(d.snow) })),
  };
}

async function surfSpot(p, fetchImpl, now) {
  const [lat, lon] = p.sea;
  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}` +
    '&current=wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,sea_surface_temperature' +
    '&daily=wave_height_max,swell_wave_period_max&timezone=auto&forecast_days=7';
  const [met, sea] = await Promise.all([getJSON(metUrl(p), fetchImpl), getJSON(marineUrl, fetchImpl)]);
  const ts = met.properties.timeseries;
  const nowW = nowFromMet(ts);
  const diff = Math.abs((((nowW.windFrom - p.offshore) % 360) + 540) % 360 - 180);
  const windType = nowW.wind < 6 ? 'Glassy' : diff <= 45 ? 'Offshore' : diff >= 135 ? 'Onshore' : 'Cross-shore';
  const c = sea.current || {};
  const waves = (sea.daily?.wave_height_max || []).slice(0, 7);
  const labels = sevenDays(now, p.tz);
  const days = waves.map((h, i) => ({ label: labels[i]?.label || weekday(new Date(sea.daily.time[i] + 'T12:00:00Z'), 'UTC'), wave: h == null ? null : r1(h) }));
  const h = c.wave_height ?? waves[0] ?? 0;
  const per = c.swell_wave_period ?? c.wave_period ?? 0;
  const rating = h < 0.4 ? 'Flat' : h < 0.9 ? 'Small' : h < 1.8 ? (per >= 10 ? 'Good' : 'Fun') : h < 3 ? (per >= 10 ? 'Pumping' : 'Solid') : 'Big';
  const best = days.reduce((b, d) => (d.wave != null && (!b || d.wave > b.wave) ? d : b), null);
  return {
    ...pick(p),
    now: { ...nowW, windDir: compass(nowW.windFrom), windType },
    wave: r1(h),
    waveFt: Math.round(h * 3.281),
    rating,
    swell: { height: r1(c.swell_wave_height ?? h), period: Math.round(per), dir: compass(c.swell_wave_direction ?? c.wave_direction ?? 0) },
    water: c.sea_surface_temperature != null ? Math.round(c.sea_surface_temperature) : null,
    best: best ? { label: best.label, wave: best.wave } : null,
    days,
  };
}

const pick = (p) => ({ id: p.id, name: p.name, region: p.region, country: p.country });

export async function buildReport(fetchImpl = fetch, now = new Date()) {
  const settle = async (list, fn) =>
    (await Promise.allSettled(list.map((p) => fn(p, fetchImpl, now)))).map((r, i) => (r.status === 'fulfilled' ? r.value : (console.error(list[i].id, r.reason?.message), null))).filter(Boolean);
  const [snow, surf] = await Promise.all([settle(SNOW, snowSpot), settle(SURF, surfSpot)]);
  snow.sort((a, b) => b.total - a.total || b.storm72 - a.storm72);
  return { updated: now.toISOString(), refreshHours: CACHE_SECONDS / 3600, snow, surf };
}

export default async function handler(req, res) {
  try {
    const report = await buildReport();
    if (!report.snow.length && !report.surf.length) throw new Error('No forecasts available');
    res.setHeader('Cache-Control', `public, max-age=600, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=3600`);
    res.status(200).json(report);
  } catch (e) {
    console.error(e);
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.status(502).json({ error: 'Forecast unavailable' });
  }
}
