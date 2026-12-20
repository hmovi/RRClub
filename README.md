# The Restless & Reckless Adventure Club

Website for the R&R Adventure Club: ski, snowboard and surf trips for 2027/28, custom trips, and weekend daily adventures in Vancouver and London. A Soliton Power company.

Plain HTML/CSS/JS on Vercel with no build step. `cleanUrls` is on, so `/who-we-are` serves `who-we-are.html`.

## Pages
| URL | File |
|---|---|
| `/` | `index.html` |
| `/calendar` | `calendar.html` |
| `/daily-adventures` | `daily-adventures.html` |
| `/daily-adventures/{what-to-expect,london,vancouver-hiking,vancouver-biking}` | `daily-adventures/*.html` |
| `/custom-daily-adventures` | `custom-daily-adventures.html` |
| `/adventures` (27/28 trips) | `adventures.html` |
| `/adventures/{tofino-2027,whistler-2028,sri-lanka-surf-2028,hokkaido,canada,hakuba,france,austria,switzerland}` | `adventures/*.html` |
| `/custom-travel-adventures` | `custom-travel-adventures.html` |
| `/what-to-expect` (trips) | `what-to-expect.html` |
| `/who-we-are` | `who-we-are.html` |
| `/contact` | `contact.html` |
| `/privacy`, `/cookies` | `privacy.html`, `cookies.html` |

Redirects for removed pages live in `vercel.json`.

## Editing
- **Text:** edit the HTML file for the page. Styles are in `styles.css`.
- **Photos:** our own photos are in `assets/img/` as WebP.
- **Calendar:** edit `assets/data/events.json`, then run `python3 scripts/build_calendar.py` to rebuild `calendar.ics` and `assets/ics/`.
- **Live snow and surf:** `api/conditions.js` (MET Norway and Open-Meteo, cached 4 hours), shown by `wx.js`.
- **Forms:** `api/newsletter.js`, `api/contact-us.js` (contact page) and `api/contact.js` (trip notify forms).
- **SEO and AI:** `sitemap.xml`, `robots.txt` and `llms.txt`. Update them when pages change.
