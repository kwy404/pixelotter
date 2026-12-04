// The editor's own pickers, so no control opens a browser or system popup:
//   v-pick     on a <select>: a select-only combobox with a listbox in the editor's style
//              (the WAI-ARIA combobox pattern: arrows, Home, End, Page keys, type to find,
//              Enter, Space, Escape and Tab)
//   v-swatch   on an <input type="color">: a swatch button that opens the editor's color picker
//   openColorPicker({ anchor, value, label, onInput, onChange }) for any other swatch
// The native element stays in the page, hidden, as the model: v-model, .value bindings and
// @input or @change handlers keep working, and a choice made here is written to it with the
// same events a browser would fire. The popups open in the top layer, so they also work over
// modal dialogs.

import { fromHex, hsvToRgb, rgbToHsv, toHex } from '../lib/color/convert.js?v=c6c7a95ec0';

let uid = 0;
const nextId = (p) => `${p}-${++uid}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SELECT_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const SELECT_INDEX = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
const INPUT_VALUE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

/** Calls fn whenever code sets the element's value, so the visible control follows. */
function watchValue(el, desc, fn, prop = 'value') {
  Object.defineProperty(el, prop, {
    configurable: true,
    get() {
      return desc.get.call(el);
    },
    set(v) {
      desc.set.call(el, v);
      fn();
    },
  });
}

/** The visible name of a native control: its label text or its aria-label. */
function labelOf(el) {
  const own = el.getAttribute('aria-label');
  if (own) return { text: own };
  const label = el.closest('label');
  const span = label?.querySelector(':scope > .label, :scope > span:not(.pick-value)');
  if (span) {
    span.id ||= nextId('pick-l');
    return { id: span.id, text: span.textContent.trim() };
  }
  const text = label ? [...label.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim() : '';
  return { text };
}

function place(pop, anchor) {
  const r = anchor.getBoundingClientRect();
  const w = Math.max(pop.offsetWidth, r.width);
  const h = pop.offsetHeight;
  const below = innerHeight - r.bottom - 8;
  const top = below >= h || below >= r.top - 8 ? r.bottom + 4 : Math.max(8, r.top - 4 - h);
  pop.style.minWidth = `${r.width}px`;
  pop.style.left = `${clamp(r.left, 8, innerWidth - w - 8)}px`;
  pop.style.top = `${top}px`;
}

const showPopover = (pop) => {
  if (pop.showPopover && !pop.matches(':popover-open')) pop.showPopover();
  pop.hidden = false;
};
const hidePopover = (pop) => {
  if (pop.hidePopover && pop.matches(':popover-open')) pop.hidePopover();
  pop.hidden = true;
};

/* ---------- Select ---------- */

function enhanceSelect(select) {
  if (select._pick) return select._pick;
  const box = document.createElement('div');
  const list = document.createElement('div');
  const value = document.createElement('span');
  box.className = `${select.className} pick`;
  box.tabIndex = 0;
  box.id = nextId('pick');
  box.setAttribute('role', 'combobox');
  box.setAttribute('aria-haspopup', 'listbox');
  box.setAttribute('aria-expanded', 'false');
  list.id = `${box.id}-list`;
  list.className = 'pick-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('popover', 'manual');
  list.hidden = true;
  box.setAttribute('aria-controls', list.id);
  value.className = 'pick-value';
  value.id = `${box.id}-v`;
  box.append(value);
  for (const a of ['data-tip', 'data-control', 'title']) {
    if (select.hasAttribute(a)) {
      box.setAttribute(a, select.getAttribute(a));
      if (a !== 'title') select.removeAttribute(a);
    }
  }
  if (select.id) box.dataset.for = select.id;
  if (select.dataset.field) box.dataset.pick = select.dataset.field;
  select.classList.add('pick-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  select.after(box);
  (select.closest('dialog') ?? document.body).append(list);

  let active = -1;
  let typed = '';
  let typedAt = 0;
  const options = () => [...select.options].filter((o) => !o.hidden);

  const name = () => {
    const l = labelOf(select);
    if (l.id) {
      const by = `${l.id} ${value.id}`;
      if (box.getAttribute('aria-labelledby') !== by) box.setAttribute('aria-labelledby', by);
    } else if (l.text && box.getAttribute('aria-label') !== l.text) box.setAttribute('aria-label', l.text);
  };
  const refresh = () => {
    const o = select.options[SELECT_INDEX.get.call(select)];
    const text = o ? o.textContent.trim() : '';
    if (value.textContent !== text) value.textContent = text;
    const hide = select.style.display === 'none' || select.hidden;
    if (box.hidden !== hide) box.hidden = hide;
    if (box.getAttribute('aria-disabled') !== String(select.disabled)) box.setAttribute('aria-disabled', String(select.disabled));
    box.tabIndex = select.disabled ? -1 : 0;
    name();
    if (!list.hidden) render();
  };
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      refresh();
    });
  };

  const render = () => {
    const opts = options();
    list.replaceChildren(
      ...opts.map((o, i) => {
        const item = document.createElement('div');
        item.id = `${box.id}-o${i}`;
        item.className = 'pick-option';
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(o.selected));
        if (o.disabled) item.setAttribute('aria-disabled', 'true');
        item.dataset.value = o.value;
        item.textContent = o.textContent.trim();
        item.classList.toggle('is-active', i === active);
        return item;
      }),
    );
    if (active >= 0) box.setAttribute('aria-activedescendant', `${box.id}-o${active}`);
    else box.removeAttribute('aria-activedescendant');
  };
  const scrollActive = () => list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  const move = (i) => {
    const opts = options();
    if (!opts.length) return;
    active = clamp(i, 0, opts.length - 1);
    render();
    scrollActive();
  };

  const isOpen = () => box.getAttribute('aria-expanded') === 'true';
  const open = (at) => {
    if (select.disabled || isOpen()) return;
    const opts = options();
    active = at ?? Math.max(0, opts.findIndex((o) => o.selected));
    render();
    box.setAttribute('aria-expanded', 'true');
    showPopover(list);
    place(list, box);
    scrollActive();
    document.addEventListener('pointerdown', outside, true);
    addEventListener('resize', close);
  };
  const close = () => {
    if (!isOpen()) return;
    box.setAttribute('aria-expanded', 'false');
    box.removeAttribute('aria-activedescendant');
    hidePopover(list);
    document.removeEventListener('pointerdown', outside, true);
    removeEventListener('resize', close);
  };
  const outside = (e) => {
    if (!box.contains(e.target) && !list.contains(e.target)) close();
  };
  const choose = (i) => {
    const o = options()[i];
    if (!o || o.disabled) return;
    if (!o.selected) {
      SELECT_VALUE.set.call(select, o.value);
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    refresh();
  };
  const find = (key) => {
    const now = Date.now();
    typed = now - typedAt > 700 ? key : typed + key;
    typedAt = now;
    const opts = options();
    const from = typed.length === 1 ? active + 1 : Math.max(active, 0);
    for (let k = 0; k < opts.length; k++) {
      const i = (from + k) % opts.length;
      if (opts[i].textContent.trim().toLowerCase().startsWith(typed.toLowerCase())) return i;
    }
    return -1;
  };

  box.addEventListener('click', () => (isOpen() ? close() : open()));
  box.addEventListener('keydown', (e) => {
    const n = options().length;
    const openNow = isOpen();
    const keys = {
      ArrowDown: () => (openNow ? (e.altKey ? null : move(active + 1)) : open()),
      ArrowUp: () => (openNow ? (e.altKey ? (choose(active), close()) : move(active - 1)) : open()),
      Home: () => (openNow ? move(0) : open(0)),
      End: () => (openNow ? move(n - 1) : open(n - 1)),
      PageDown: () => openNow && move(active + 10),
      PageUp: () => openNow && move(active - 10),
      Enter: () => (openNow ? (choose(active), close()) : open()),
      ' ': () => (openNow ? (choose(active), close()) : open()),
      Escape: () => openNow && close(),
    };
    if (e.key === 'Tab') {
      if (openNow) {
        choose(active);
        close();
      }
      return;
    }
    if (keys[e.key]) {
      if (e.key === 'Escape' && !openNow) return; // let the dialog close
      e.preventDefault();
      e.stopPropagation();
      keys[e.key]();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      const i = find(e.key);
      if (i < 0) return;
      if (openNow) move(i);
      else open(i);
    }
  });
  box.addEventListener('blur', () => setTimeout(() => !box.matches(':focus') && close(), 0));
  list.addEventListener('pointerdown', (e) => e.preventDefault()); // keep focus on the box
  list.addEventListener('click', (e) => {
    const item = e.target.closest('.pick-option');
    if (!item) return;
    choose([...list.children].indexOf(item));
    close();
    box.focus();
  });
  list.addEventListener('pointermove', (e) => {
    const item = e.target.closest('.pick-option');
    const i = item ? [...list.children].indexOf(item) : -1;
    if (i >= 0 && i !== active) {
      active = i;
      for (const c of list.children) c.classList.toggle('is-active', c === item);
      box.setAttribute('aria-activedescendant', item.id);
    }
  });
  // clicking the label text focuses the box, as it would focus a native select
  select.closest('label')?.addEventListener('click', (e) => {
    if (e.target === select || box.contains(e.target)) return;
    e.preventDefault();
    box.focus();
  });

  watchValue(select, SELECT_VALUE, queue);
  watchValue(select, SELECT_INDEX, queue, 'selectedIndex');
  select.addEventListener('change', queue);
  // our own writes (the value text, the label id) are not news
  const mo = new MutationObserver((records) => records.some((r) => !box.contains(r.target) && r.attributeName !== 'id') && queue());
  mo.observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden', 'disabled', 'aria-label', 'selected'] });
  const label = select.closest('label');
  if (label) mo.observe(label, { childList: true, characterData: true, subtree: true });
  refresh();

  select._pick = {
    box,
    refresh: queue,
    destroy() {
      close();
      mo.disconnect();
      box.remove();
      list.remove();
      delete select._pick;
    },
  };
  return select._pick;
}

/* ---------- Color ---------- */

let picker = null;

function buildPicker(t) {
  const pop = document.createElement('div');
  pop.className = 'cpick';
  pop.id = 'po-cpick';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('popover', 'manual');
  pop.hidden = true;
  pop.innerHTML = `
    <div class="cpick-sv" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"><canvas width="216" height="140"></canvas><span class="cpick-dot"></span></div>
    <input class="range range-xs cpick-hue" type="range" min="0" max="359" step="1">
    <div class="cpick-row"><span class="cpick-now"></span><input class="input input-xs cpick-hex" type="text" spellcheck="false" autocomplete="off" maxlength="7"><button type="button" class="btn btn-xs btn-primary cpick-done"></button></div>`;
  document.body.append(pop);
  const sv = pop.querySelector('.cpick-sv');
  const canvas = sv.querySelector('canvas');
  const dot = pop.querySelector('.cpick-dot');
  const hue = pop.querySelector('.cpick-hue');
  const hex = pop.querySelector('.cpick-hex');
  const now = pop.querySelector('.cpick-now');
  const done = pop.querySelector('.cpick-done');
  let state = { h: 0, s: 0, v: 0 };
  let opts = null;
  let changed = false;

  const texts = () => {
    sv.setAttribute('aria-label', t('picker.sv'));
    hue.setAttribute('aria-label', t('picker.hue'));
    hex.setAttribute('aria-label', t('picker.hex'));
    done.textContent = t('dialog.done');
  };
  const draw = () => {
    const g = canvas.getContext('2d');
    const [r, gr, b] = hsvToRgb(state.h, 1, 1);
    const gx = g.createLinearGradient(0, 0, canvas.width, 0);
    gx.addColorStop(0, '#fff');
    gx.addColorStop(1, `rgb(${r},${gr},${b})`);
    g.fillStyle = gx;
    g.fillRect(0, 0, canvas.width, canvas.height);
    const gy = g.createLinearGradient(0, 0, 0, canvas.height);
    gy.addColorStop(0, 'rgba(0,0,0,0)');
    gy.addColorStop(1, '#000');
    g.fillStyle = gy;
    g.fillRect(0, 0, canvas.width, canvas.height);
  };
  const color = () => toHex(...hsvToRgb(state.h, state.s, state.v));
  const show = (redraw = true) => {
    if (redraw) draw();
    const c = color();
    dot.style.left = `${state.s * 100}%`;
    dot.style.top = `${(1 - state.v) * 100}%`;
    dot.style.background = c;
    now.style.background = c;
    hue.value = String(Math.round(state.h));
    if (document.activeElement !== hex) hex.value = c;
    sv.setAttribute('aria-valuenow', String(Math.round(state.s * 100)));
    sv.setAttribute('aria-valuetext', t('picker.svValue').replace('{s}', Math.round(state.s * 100)).replace('{v}', Math.round(state.v * 100)));
  };
  const emit = () => {
    changed = true;
    opts?.onInput?.(color());
  };
  const setHex = (value) => {
    const [r, g, b] = fromHex(value);
    const [h, s, v] = rgbToHsv(r, g, b);
    state = { h: s ? h : state.h, s, v };
  };

  let drag = false;
  const at = (e) => {
    const r = sv.getBoundingClientRect();
    state.s = clamp((e.clientX - r.left) / r.width, 0, 1);
    state.v = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);
    show(false);
    emit();
  };
  sv.addEventListener('pointerdown', (e) => {
    drag = true;
    sv.setPointerCapture(e.pointerId);
    sv.focus();
    at(e);
  });
  sv.addEventListener('pointermove', (e) => drag && at(e));
  sv.addEventListener('pointerup', () => (drag = false));
  sv.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const keys = { ArrowLeft: ['s', -step], ArrowRight: ['s', step], ArrowUp: ['v', step], ArrowDown: ['v', -step] };
    const k = keys[e.key];
    if (!k) return;
    e.preventDefault();
    state[k[0]] = clamp(state[k[0]] + k[1], 0, 1);
    show(false);
    emit();
  });
  hue.addEventListener('input', () => {
    state.h = +hue.value;
    show();
    emit();
  });
  hex.addEventListener('input', () => {
    const v = hex.value.trim();
    if (/^#?[0-9a-f]{6}$/i.test(v)) {
      setHex(v.startsWith('#') ? v : `#${v}`);
      show();
      emit();
    }
  });
  hex.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      api.close();
    }
  });
  done.addEventListener('click', () => api.close());
  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      api.close();
    }
  });
  const outside = (e) => {
    if (!pop.contains(e.target) && !opts?.anchor?.contains(e.target)) api.close();
  };

  const api = {
    open(o) {
      if (opts) api.close();
      opts = o;
      changed = false;
      texts();
      pop.setAttribute('aria-label', o.label || t('picker.title'));
      setHex(o.value || '#000000');
      const host = o.anchor?.closest('dialog') ?? document.body;
      if (pop.parentElement !== host) host.append(pop);
      showPopover(pop);
      show();
      place(pop, o.anchor);
      o.anchor?.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => sv.focus());
      document.addEventListener('pointerdown', outside, true);
    },
    close() {
      if (!opts) return;
      const o = opts;
      opts = null;
      hidePopover(pop);
      document.removeEventListener('pointerdown', outside, true);
      o.anchor?.setAttribute('aria-expanded', 'false');
      if (changed) o.onChange?.(color());
      if (pop.contains(document.activeElement) || document.activeElement === document.body) o.anchor?.focus();
    },
    isOpenFor: (anchor) => !!opts && opts.anchor === anchor,
  };
  return api;
}

export function openColorPicker(ctx, o) {
  picker ||= buildPicker(ctx.t);
  if (picker.isOpenFor(o.anchor)) return picker.close();
  picker.open(o);
}

function enhanceColor(ctx, input) {
  if (input._swatch) return input._swatch;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cswatch';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  for (const a of ['data-tip', 'data-field', 'title']) {
    if (input.hasAttribute(a)) {
      btn.setAttribute(a, input.getAttribute(a));
      if (a !== 'title') input.removeAttribute(a);
    }
  }
  input.classList.add('pick-native');
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');
  input.after(btn);
  const refresh = () => {
    const v = INPUT_VALUE.get.call(input);
    btn.style.setProperty('--c', v);
    const l = labelOf(input);
    const name = `${l.text || ctx.t('picker.title')}: ${v}`;
    if (btn.getAttribute('aria-label') !== name) btn.setAttribute('aria-label', name);
    const hide = input.style.display === 'none' || input.hidden;
    if (btn.hidden !== hide) btn.hidden = hide;
    btn.disabled = input.disabled;
  };
  const queue = () => queueMicrotask(refresh);
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    openColorPicker(ctx, {
      anchor: btn,
      value: INPUT_VALUE.get.call(input),
      label: labelOf(input).text,
      onInput: (c) => {
        INPUT_VALUE.set.call(input, c);
        refresh();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      },
      onChange: () => input.dispatchEvent(new Event('change', { bubbles: true })),
    });
  });
  input.closest('label')?.addEventListener('click', (e) => {
    if (e.target === input || e.target === btn) return;
    e.preventDefault();
    btn.focus();
  });
  watchValue(input, INPUT_VALUE, queue);
  const mo = new MutationObserver(queue);
  mo.observe(input, { attributes: true, attributeFilter: ['style', 'hidden', 'disabled', 'aria-label'] });
  refresh();
  input._swatch = {
    btn,
    destroy() {
      mo.disconnect();
      btn.remove();
      delete input._swatch;
    },
  };
  return input._swatch;
}

/** Registers v-pick and v-swatch with Voodoo. Call before V.start(). */
export function installControls(ctx) {
  const { V } = ctx;
  const later = (fn) => (el) => queueMicrotask(() => el.isConnected && fn(el));
  V.directive('pick', {
    mounted: later((el) => enhanceSelect(el)),
    updated: (el) => el._pick?.refresh(),
    unmounted: (el) => el._pick?.destroy(),
  });
  V.directive('swatch', {
    mounted: later((el) => enhanceColor(ctx, el)),
    updated: (el) => el._swatch && queueMicrotask(() => el._swatch && el._swatch.btn.style.setProperty('--c', INPUT_VALUE.get.call(el))),
    unmounted: (el) => el._swatch?.destroy(),
  });
  return { openColorPicker: (o) => openColorPicker(ctx, o) };
}
