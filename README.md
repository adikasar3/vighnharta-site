# Vignaharta website (vignaharta.org)

Plain static site: HTML, CSS and a little JavaScript. No build step.

## Open it
Double-click `index.html`, or run a local server: `python3 -m http.server 8000` then visit http://localhost:8000

## Files
- `index.html` home with the planet menu
- `astrology.html`, `numerology.html`, `vastu.html`, `reiki.html` service pages
- `gems.html` crystal shelf (filter buttons)
- `about.html`, `contact.html` (booking form)
- `css/styles.css` all styling (colours and sizes are variables at the top)
- `js/main.js` mobile menu, shelf filter, booking form

## To do before launch
- Replace every `[BRACKETED]` placeholder (prices, durations, email, WhatsApp, practitioner name, testimonials, photo).
- Contact form: set `FORM_ENDPOINT` in `js/main.js`. Empty = demo mode (shows thank-you, sends nothing). On Cloudflare use a Pages Function at `/api/contact` or a form service.
- Add a portrait photo and real product photos (the crystals are drawn SVGs).
- Header and footer are repeated in each HTML file: change all pages when editing them.

## Cloudflare
Cloudflare Pages: connect the repo (or drag-upload this folder), no build command, output directory `/`. Add the vignaharta.org custom domain.

## Languages
The English / हिन्दी / मराठी buttons are in the top bar. Translations live in `js/i18n.js` (English text -> [Hindi, Marathi]). Edit them there. Any new text you add to a page must also be added there, or it stays English. The choice is remembered, and `?lang=hi` or `?lang=mr` on a URL opens a page in that language.

## Before launch
- Fill in every `[BRACKETED]` placeholder, including the new ones on `privacy.html` and `terms.html` (have those two reviewed by someone qualified).
- WhatsApp: set `WHATSAPP_NUMBER` at the top of the WhatsApp section in `js/main.js` (digits with country code). Until set, the WhatsApp buttons stay hidden.
- Booking form: set `FORM_ENDPOINT` in `js/main.js`.
- If you add analytics or ad cookies later, update `privacy.html` and add a consent banner.
- Not included yet: a social-share image (`og:image`).
