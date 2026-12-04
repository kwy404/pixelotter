// Interactive parts of the pixelotter landing page, built as Voodoo.js islands
// (https://github.com/kwy404/Voodoo.js). Voodoo loads with data-manual: this module puts the
// helpers that the markup calls on V.config.globals and then calls V.start().
// Helpers never write to an island's state themselves: they return the new value and the
// expression in the markup assigns it (open = toggleMenu(open, $el)), or, for timers, they
// dispatch an event on the element that the island turns into state (@ltpos="pos = $detail").
//   Theme switch    isDark(), setTheme(dark), watchTheme(el)
//   Language menu   toggleMenu, openMenu, closeMenu, leaveMenu, menuKey (WAI-ARIA menu button)
//   Blend modes     radioKey (WAI-ARIA radio group with arrow keys, Home and End)
//   Pixel loupe     lens(event, el), unlens(el), drift(el)
//   Compare slider  at(event, el), slideKey(event, pos), sweep(el)
//   Invite link     copyText(text, el)
// Everything that moves on its own stops for people who prefer reduced motion.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));

/* ---------- Theme ---------- */
function isDark() {
  const t = root.getAttribute('data-theme');
  return t ? t === 'dark' : system.matches;
}
function setTheme(dark) {
  const value = dark ? 'dark' : 'light';
  root.setAttribute('data-theme', value);
  root.style.colorScheme = `only ${value}`;
  // The same key the editor uses, so the site and the app share one choice.
  try {
    localStorage.setItem('voodoo:theme', JSON.stringify(value));
  } catch {}
  return dark;
}
function watchTheme(el) {
  const sync = () => emit(el, 'lttheme', isDark());
  system.addEventListener?.('change', sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}

/* ---------- Language menu (menu button pattern) ---------- */
const items = (el) => [...el.closest('.lt-lang').querySelectorAll('[role="menuitem"]')];
function focusItem(el, index) {
  const list = items(el);
  if (!list.length) return;
  const i = ((index % list.length) + list.length) % list.length;
  requestAnimationFrame(() => list[i].focus());
}
function openMenu(el, index = 0) {
  focusItem(el, index);
  return true;
}
function toggleMenu(open, el) {
  if (open) return closeMenu(open, el);
  return openMenu(el, Math.max(0, items(el).findIndex((a) => a.hasAttribute('aria-current'))));
}
function closeMenu(open, el) {
  if (open) el.closest('.lt-lang').querySelector('#lt-lang-btn')?.focus();
  return false;
}
function leaveMenu(event, open, el) {
  const box = el.closest('.lt-lang');
  return open && !(event.relatedTarget && !box.contains(event.relatedTarget));
}
function menuKey(event, open, el) {
  const list = items(el);
  const i = list.indexOf(document.activeElement);
  const keys = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 };
  if (event.key in keys) {
    event.preventDefault();
    focusItem(el, keys[event.key]);
  } else if (event.key === 'Tab') return false;
  else if (event.key.length === 1 && /\S/.test(event.key)) {
    const next = list.findIndex((a, j) => j > i && a.textContent.trim().toLowerCase().includes(event.key.toLowerCase()));
    if (next >= 0) focusItem(el, next);
  }
  return open;
}
// Remember a language picked by hand, so the root page never redirects it away again.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[data-lang]');
  if (!a) return;
  try {
    localStorage.setItem('pixelotter:lang', a.dataset.lang);
  } catch {}
});

/* ---------- Radio group ---------- */
function radioKey(event, mode, el) {
  const radios = [...el.querySelectorAll('[role="radio"]')];
  const i = radios.findIndex((r) => r.dataset.v === mode);
  const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: radios.length - 1 };
  if (!(event.key in keys)) return mode;
  event.preventDefault();
  const next = radios[(keys[event.key] + radios.length) % radios.length];
  requestAnimationFrame(() => next.focus());
  return next.dataset.v;
}

/* ---------- Pixel loupe ---------- */
// Decoration only (aria-hidden), so it writes CSS variables on the print directly.
function place(el, x, y) {
  el.style.setProperty('--lx', String(x));
  el.style.setProperty('--ly', String(y));
}
function lens(event, el) {
  if (event.pointerType === 'touch') return;
  const r = el.getBoundingClientRect();
  el.classList.add('is-live');
  place(el, Math.max(4, Math.min(96, ((event.clientX - r.left) / r.width) * 100)), Math.max(4, Math.min(96, ((event.clientY - r.top) / r.height) * 100)));
}
function unlens(el) {
  el.classList.remove('is-live');
}
function drift(el) {
  if (reduced) return;
  // Wander between the interesting parts of the print while nobody points at it.
  const spots = [
    [49, 37],
    [46, 35],
    [50, 27],
    [40, 63],
    [53, 35],
  ];
  let n = 0;
  setInterval(() => {
    if (el.classList.contains('is-live') || document.hidden) return;
    n = (n + 1) % spots.length;
    place(el, ...spots[n]);
  }, 2600);
}

/* ---------- Compare slider ---------- */
function at(event, el) {
  const r = el.getBoundingClientRect();
  return Math.max(0, Math.min(100, ((event.clientX - r.left) / r.width) * 100));
}
function slideKey(event, pos) {
  const step = event.shiftKey ? 20 : 5;
  const keys = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, PageDown: pos - 20, PageUp: pos + 20, Home: 0, End: 100 };
  if (!(event.key in keys)) return pos;
  event.preventDefault();
  return Math.max(0, Math.min(100, Math.round(keys[event.key])));
}
function sweep(el) {
  if (reduced) return;
  let stop = false;
  for (const type of ['pointerdown', 'keydown']) el.addEventListener(type, () => (stop = true), { once: true });
  const go = () => {
    const start = performance.now() + 300;
    const dur = 3200;
    const frame = (now) => {
      if (stop) return;
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      emit(el, 'ltpos', t < 1 ? 40 + Math.sin(t * Math.PI * 2) * 28 : 40);
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  if (!('IntersectionObserver' in window)) return go();
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      go();
    }
  });
  io.observe(el);
}

/* ---------- Copy ---------- */
function copyText(text, el) {
  const full = new URL(text, new URL('/pixelotter/', location.href)).href;
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = full;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(full).catch(fallback);
  else fallback();
  setTimeout(() => emit(el, 'ltcopied', false), 2200);
  return true;
}

/* ---------- Header condenses on scroll ---------- */
const bar = document.querySelector('[data-bar]');
if (bar) {
  const onScroll = () => bar.classList.toggle('is-scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

const start = () => {
  const V = window.V;
  Object.assign(V.config.globals, { isDark, setTheme, watchTheme, toggleMenu, openMenu, closeMenu, leaveMenu, menuKey, radioKey, lens, unlens, drift, at, slideKey, sweep, copyText });
  V.start();
};
if (window.V) start();
else addEventListener('load', start, { once: true });
