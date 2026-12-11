// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  // tap anywhere outside the menu closes it
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
}

// Services dropdown in the header
const subBtn = document.querySelector('.sub-btn');
const sub = document.getElementById('sub-services');
if (subBtn && sub) {
  const setSub = (open) => { sub.classList.toggle('open', open); subBtn.setAttribute('aria-expanded', String(open)); };
  subBtn.addEventListener('click', () => setSub(!sub.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sub.classList.contains('open')) { setSub(false); subBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub')) setSub(false); });
  sub.addEventListener('focusout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest('.has-sub')) setSub(false); });
}

// Crystal shelf filter (gems.html)
const filterBtns = document.querySelectorAll('.filter button');
const items = document.querySelectorAll('[data-kind]');
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const want = btn.dataset.filter;
    items.forEach((el) => { el.hidden = want !== 'all' && el.dataset.kind !== want; });
  });
});

// Booking form (contact.html), posts to the Pages Function in functions/api/contact.js
const FORM_ENDPOINT = '/api/contact';
const form = document.querySelector('#booking-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const err = document.querySelector('#form-error');
    const done = document.querySelector('#form-success');
    const btn = form.querySelector('button[type="submit"]');
    err.hidden = true;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error('Request failed: ' + res.status);
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch (_) {
      // form is left as is so nothing they typed gets lost
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }
  });
}


// ---------- Sticky header, progress bar, back-to-top ----------
const header = document.querySelector('.site-header');
const bar = document.querySelector('.progress');
const toTop = document.querySelector('.fab-top');
function onScroll() {
  const y = window.scrollY;
  header && header.classList.toggle('scrolled', y > 24);
  if (bar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
  }
  if (toTop) toTop.hidden = y < 900;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
// behavior: 'smooth' in js ignores the css reduced motion rule, so check it here too
toTop && toTop.addEventListener('click', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
});

// ---------- WhatsApp button ----------
// Set your number: digits only, with country code, e.g. '14255550123'. While it is empty the WhatsApp buttons stay hidden.
const WHATSAPP_NUMBER = '';
if (WHATSAPP_NUMBER) {
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Hello, I would like to book a reading.');
    a.hidden = false;
  });
}

// ---------- Fade-in on scroll ----------
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('main .section .head, main .card, main .stack > .step-n, main .panel').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('reveal'); io.observe(el); }
  });
}
