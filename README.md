# Vighnharta website (vighnharta.org)

Plain static site: HTML, CSS and a little JavaScript. No build step, no npm dependencies. The booking form is handled by one Cloudflare Pages Function.

## Run it locally
To run everything, including the booking form:

```
npx wrangler pages dev .
```

Then open http://localhost:8788. This also applies `_headers`, the custom 404 page and the clean URLs (`/astrology` instead of `/astrology.html`), the same way Cloudflare does.

For the email part of the form to work locally, create a `.dev.vars` file (it is gitignored) with the variables listed below. Without them the form shows its error message, which is expected.

Just looking at the pages? `python3 -m http.server 8000` works too, but the form won't send.

## Files
- `index.html` home with the planet menu
- `astrology.html`, `numerology.html`, `vastu.html`, `reiki.html` service pages
- `gems.html` crystal shelf (filter buttons)
- `about.html`, `contact.html` (booking form), `privacy.html`, `terms.html`, `404.html`
- `css/styles.css` all styling (colours and sizes are variables at the top)
- `js/main.js` mobile menu, shelf filter, booking form, sticky header, back-to-top, WhatsApp button
- `js/i18n.js` Hindi and Marathi translations
- `functions/api/contact.js` booking form handler (`POST /api/contact`)
- `img/ganesha.webp` background image
- `favicon.ico`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml`
- `_headers` security and cache headers for Cloudflare Pages

The header and footer are copied into every HTML file (there's no build step). When you change the nav, footer or language switcher, change all 11 pages.

## Booking form
`contact.html` posts JSON to `/api/contact`. The function checks the fields (name and a valid email are required, the service has to be one from the list, every field has a length limit), drops anything that fills in the hidden honeypot field, and emails the booking through [Resend](https://resend.com).

Set these environment variables in the Cloudflare Pages project (Settings > Variables and Secrets), and in `.dev.vars` for local runs:

| Variable | What it is |
|----------|------------|
| `RESEND_API_KEY` | API key from Resend (store it as a secret) |
| `CONTACT_TO` | email address that receives the bookings |
| `CONTACT_FROM` | sender, on a domain verified in Resend, e.g. `Vighnharta <bookings@vighnharta.org>` |

If any of them is missing, the function returns an error and the form tells the visitor something went wrong, so no booking gets silently lost.

Email delivery has not been tested yet, since there is no Resend account or key so far. Send a test booking once the variables are set.

If the service options in the form change, update the `SERVICES` list at the top of `functions/api/contact.js` to match.

## Deploy (Cloudflare Pages)
1. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git, and pick this repo.
2. Build command: leave empty. Build output directory: `/`.
3. Add the environment variables above.
4. Custom domains: add `vighnharta.org`, and `www.vighnharta.org` redirecting to it.

`_headers` already sets `noindex` on the `*.pages.dev` addresses so only vighnharta.org shows up in search.

Images under `/img` are cached for 30 days. If you replace one, give it a new file name.

The pages load `css/styles.css?v=2`, `js/main.js?v=2` and `js/i18n.js?v=2`. Browsers already check for a newer copy of these on every visit, but if a change ever looks stuck, raise the number in every page.

## Languages
The English / हिन्दी / मराठी buttons are in the top bar. Translations live in `js/i18n.js` (English text -> [Hindi, Marathi]), looked up by the exact English text. Any new text you add to a page has to be added there too, or it stays English. The choice is remembered, and `?lang=hi` or `?lang=mr` on a URL opens a page in that language.

## Before launch
- Fill in every `[BRACKETED]` placeholder: prices, durations, email, phone and WhatsApp, Instagram handle, hours, response time, practitioner name and bio, testimonials, and the blanks on `privacy.html` and `terms.html` (have those two reviewed by someone qualified). To list what's left: `grep -rnE "\[[A-Z][^]]*\]" *.html`
- WhatsApp: set `WHATSAPP_NUMBER` at the top of the WhatsApp section in `js/main.js` (digits with country code). Until then the WhatsApp buttons stay hidden.
- Set up Resend and the environment variables above, then send a test booking.
- Add a social share image (1200x630) and `og:image` / `twitter:image` tags on every page.
- Fill in the structured data on the home page once the business details are final.
- If you add analytics or ad cookies later, update `privacy.html` and add a consent banner.
