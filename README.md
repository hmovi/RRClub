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
- **Photos:** our own photos are in `assets/img/` as WebP (`name.webp` full size, `name-sm.webp` small). Destination previews hotlink Unsplash images (allowed by the Unsplash licence) with a credit link.
- **Videos:** `assets/video/*.mp4` (muted, looping, H.264) with a `.jpg` poster each. Videos lazy-load and only play while on screen.

## Contact & notify forms
Forms post to `api/contact.js` (a Vercel function) which emails you through [Resend](https://resend.com). In Vercel → Settings → Environment Variables add:
- `RESEND_API_KEY`
- `CONTACT_TO` – inbox for enquiries
- `CONTACT_FROM` – sender on a domain verified in Resend, e.g. `R&R Club <trips@yourdomain.com>`

Until those are set, the forms show a friendly fallback with the email address.

## Analytics
Vercel Web Analytics and Speed Insights are properly configured using the official script tag approach for static HTML sites. The `@vercel/analytics` package is also installed for future framework migration options. Turn analytics on in the Vercel project dashboard (Analytics tab).

**Current implementation:** Script tags in `<head>` of all HTML files following the [official Vercel documentation](https://vercel.com/docs/analytics/quickstart) for vanilla HTML sites.

## Before launch
- Swap `hello@solitonpower.com` for the club email if it gets its own.
- Add Instagram / TikTok / YouTube links to the footer and contact page.
- If a custom domain is added, replace `https://rrclub.vercel.app` in canonical tags, `sitemap.xml` and `robots.txt`.
