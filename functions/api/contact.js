// booking form handler, runs as a Cloudflare Pages Function at /api/contact
// env vars (set in the Pages project settings, or .dev.vars locally):
//   RESEND_API_KEY  key from resend.com
//   CONTACT_TO      where bookings get sent
//   CONTACT_FROM    sender on a domain verified in Resend, e.g. "Vighnharta <bookings@vighnharta.org>"

// keep in sync with the <select> options in contact.html
const SERVICES = [
  'Numerology reading',
  'Astrology reading',
  'Kundali matching',
  'Vastu consultation',
  'Reiki session',
  'Tarot card reading',
  'Gems and crystals',
  'Not sure yet',
];

const LIMITS = { name: 100, email: 254, phone: 40, service: 60, dob: 20, tob: 20, pob: 120, message: 4000 };
const MAX_BODY = 20000;

// _headers doesn't apply to function responses, so set them here
const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Robots-Tag': 'noindex',
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } });
}

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return request.json();
  // plain form post, for when js is off
  if (type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data')) {
    return Object.fromEntries(await request.formData());
  }
  return null;
}

function validate(data) {
  const clean = {};
  for (const key of Object.keys(LIMITS)) {
    const v = data[key];
    clean[key] = typeof v === 'string' ? v.trim() : '';
  }
  // single line fields shouldn't have line breaks (they end up in the subject line)
  for (const key of ['name', 'email', 'phone', 'service', 'dob', 'tob', 'pob']) {
    clean[key] = clean[key].replace(/[\r\n\t]+/g, ' ');
  }

  const errors = {};
  if (!clean.name) errors.name = 'Please enter your name.';
  if (!clean.email) errors.email = 'Please enter your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) errors.email = 'Please enter a valid email address.';
  if (!SERVICES.includes(clean.service)) errors.service = 'Please choose a service from the list.';
  for (const [key, max] of Object.entries(LIMITS)) {
    if (clean[key].length > max && !errors[key]) errors[key] = `This field can be at most ${max} characters.`;
  }
  return { clean, errors };
}

function emailText(b) {
  return [
    `Name: ${b.name}`,
    `Email: ${b.email}`,
    `Phone / WhatsApp: ${b.phone || '-'}`,
    `Service: ${b.service}`,
    `Date of birth: ${b.dob || '-'}`,
    `Time of birth: ${b.tob || '-'}`,
    `Place of birth: ${b.pob || '-'}`,
    '',
    'Message:',
    b.message || '-',
  ].join('\n');
}

async function sendEmail(env, b) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: b.email,
      subject: `Booking request: ${b.service} from ${b.name}`,
      text: emailText(b),
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}: ${await res.text()}`);
}

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }

  const size = Number(request.headers.get('content-length') || 0);
  if (size > MAX_BODY) return json({ ok: false, error: 'Request is too large.' }, 413);

  let data;
  try {
    data = await readBody(request);
  } catch (_) {
    return json({ ok: false, error: 'Could not read the request.' }, 400);
  }
  if (data === null) return json({ ok: false, error: 'Send the form as JSON or a normal form post.' }, 415);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return json({ ok: false, error: 'Could not read the request.' }, 400);
  }

  // honeypot field, bots fill this in and real people never see it.
  // say ok so the bot doesn't retry, but don't send anything
  if (typeof data.website === 'string' && data.website.trim()) return json({ ok: true });

  const { clean, errors } = validate(data);
  if (Object.keys(errors).length) {
    return json({ ok: false, error: 'Some fields are missing or not valid.', fields: errors }, 422);
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    // fail loudly so the form shows its error message instead of losing the booking
    console.error('contact form: email env vars are not set');
    return json({ ok: false, error: 'Booking requests are not set up yet. Please contact us directly.' }, 503);
  }

  try {
    await sendEmail(env, clean);
  } catch (err) {
    console.error('contact form: send failed', err);
    return json({ ok: false, error: 'Could not send your request. Please try again or contact us directly.' }, 502);
  }

  return json({ ok: true });
}
