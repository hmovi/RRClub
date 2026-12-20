# The Restless & Reckless Adventure Club

Website for R&R Adventure Club — international ski & snowboard trips, 2027/2028. A Soliton Power company.

Plain HTML/CSS/JS, deployed on Vercel (no build step). `cleanUrls` is on, so `/who-we-are` serves `who-we-are.html`.

## Pages
| URL | File |
|---|---|
| `/` | `index.html` |
| `/who-we-are` | `who-we-are.html` |
| `/what-to-expect` | `what-to-expect.html` |
| `/adventures` | `adventures.html` |
| `/adventures/{canada,hokkaido,hakuba,france,austria,switzerland}` | `adventures/*.html` |
| `/symphony57` | `symphony57.html` (intentionally empty for now) |
| `/contact` | `contact.html` |

## Editing
- **Text:** edit the HTML file for the page. Styles live in `styles.css` (Soliton Power colours are the CSS variables at the top).
- **Photos:** our own photos are in `assets/img/` as WebP (`name.webp` full size, `name-sm.webp` small). Destination previews use stock photos until our own trip photos replace them.
- **Videos:** `assets/video/*.mp4` (muted, looping, H.264) with a `.jpg` poster each. Videos lazy-load and only play while on screen.

## HubSpot forms
- Newsletter signup → `api/newsletter.js` → HubSpot form "R&R Newsletter Sign-up"
- Contact us (`/contact`, `/custom-travel-adventures`, `/custom-daily-adventures`) → `api/contact-us.js` → HubSpot form "R&R Contact Us"

## Notify forms
The destination "notify me" forms post to `api/contact.js` (a Vercel function) which emails you through [Resend](https://resend.com). In Vercel → Settings → Environment Variables add:
- `RESEND_API_KEY`
- `CONTACT_TO` – inbox for enquiries
- `CONTACT_FROM` – sender on a domain verified in Resend, e.g. `R&R Club <trips@yourdomain.com>`

Until those are set, the forms show a friendly fallback with the email address.

## Analytics
Vercel Web Analytics and Speed Insights scripts are included — turn them on in the Vercel project (Analytics tab).

## Before launch
- Instagram and YouTube are linked in the footer (channels launch 2027). Add TikTok and the contact page links if wanted.
- Canonical tags, `sitemap.xml` and `robots.txt` use `https://www.restlessreckless.com`.
- Google Tag Manager container `GTM-WR6L3QTS` is in the `<head>` and `<body>` of every page.
