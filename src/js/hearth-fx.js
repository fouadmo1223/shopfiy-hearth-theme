/*
 * Hearth extra motion, built on Motion.
 *
 * Page level (runs once):
 *   - Entry curtain: the logo opens like a shutter on the first visit of a session.
 *   - Scroll progress line at the top of the page.
 *   - Header slides away when you scroll down and returns when you scroll up.
 *   - Cursor label ("View", "Drag") that follows the pointer over [data-cursor="Label"] items.
 *
 * Attributes for sections:
 *   data-count="1250"        Number counts up when it enters the screen (data-count-suffix="+").
 *   data-shutter             Image opens like a shutter (top to bottom) when it enters.
 *   data-lines               Children slide up one after another (use on a list or grid).
 *   data-tilt                Card leans toward the pointer a little (desktop only).
 *   data-swatch-preview      Hovering a swatch button changes the --h-swatch color of its parent.
 */
import { animate, scroll, inView, stagger } from 'motion';

const root = document.documentElement;
const EASE = [0.22, 1, 0.36, 1];
const isRTL = () => root.dir === 'rtl';
const motionOff = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('no-motion');
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const cleanups = new WeakMap();
function track(scope, stop) {
  const list = cleanups.get(scope) || [];
  list.push(stop);
  cleanups.set(scope, list);
}
export function destroyHearthFx(scope) {
  (cleanups.get(scope) || []).forEach((stop) => stop && stop());
  cleanups.delete(scope);
}

/* ---------- Entry curtain ---------- */
export function initCurtain() {
  const curtain = document.querySelector('[data-curtain]');
  if (!curtain) return;
  const seen = (() => {
    try {
      return sessionStorage.getItem('hearth-curtain');
    } catch (e) {
      return '1';
    }
  })();
  if (seen || motionOff() || (window.Shopify && window.Shopify.designMode)) {
    curtain.remove();
    return;
  }
  try {
    sessionStorage.setItem('hearth-curtain', '1');
  } catch (e) {
    /* private mode */
  }
  document.body.style.overflow = 'hidden';
  const mark = curtain.querySelector('[data-curtain-mark]');
  const bar = curtain.querySelector('[data-curtain-bar]');
  const run = async () => {
    if (mark) await animate(mark, { opacity: [0, 1], y: [24, 0] }, { duration: 0.7, ease: EASE }).finished;
    if (bar) await animate(bar, { scaleX: [0, 1] }, { duration: 0.7, ease: 'easeInOut' }).finished;
    await animate(curtain, { clipPath: ['inset(0 0 0 0)', 'inset(0 0 100% 0)'] }, { duration: 0.9, ease: [0.76, 0, 0.18, 1] }).finished;
    curtain.remove();
    document.body.style.overflow = '';
    document.dispatchEvent(new CustomEvent('hearth:ready'));
  };
  run();
}

/* ---------- Scroll progress ---------- */
export function initProgress() {
  const bar = document.querySelector('[data-scroll-progress]');
  if (!bar || motionOff()) return;
  scroll((p) => {
    bar.style.transform = `scaleX(${p})`;
  });
}

/* ---------- Header hides on scroll down ---------- */
export function initHeaderHide() {
  const header = document.querySelector('.v-header-section');
  if (!header || motionOff()) return;
  let last = window.scrollY;
  let hidden = false;
  const onScroll = () => {
    const y = window.scrollY;
    const dy = y - last;
    last = y;
    if (Math.abs(dy) < 6) return;
    const open = header.querySelector('[data-open]');
    const shouldHide = dy > 0 && y > 240 && !open;
    if (shouldHide !== hidden) {
      hidden = shouldHide;
      header.style.transform = hidden ? 'translateY(-100%)' : 'translateY(0)';
    }
  };
  header.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Cursor label ---------- */
export function initCursor() {
  if (motionOff() || !finePointer()) return;
  const el = document.querySelector('[data-cursor-label]');
  if (!el) return;
  let x = 0;
  let y = 0;
  let cx = 0;
  let cy = 0;
  let on = false;
  const text = el.querySelector('span');
  const loop = () => {
    cx += (x - cx) * 0.18;
    cy += (y - cy) * 0.18;
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${on ? 1 : 0})`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.addEventListener(
    'pointermove',
    (e) => {
      x = e.clientX;
      y = e.clientY;
      const target = e.target.closest ? e.target.closest('[data-cursor]') : null;
      if (target) {
        on = true;
        if (text.textContent !== target.dataset.cursor) text.textContent = target.dataset.cursor;
      } else {
        on = false;
      }
    },
    { passive: true }
  );
  document.addEventListener('pointerleave', () => (on = false));
}

/* ---------- Count up ---------- */
function initCount(scope) {
  scope.querySelectorAll('[data-count]:not([data-count-done])').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    if (Number.isNaN(end)) return;
    const suffix = el.dataset.countSuffix || '';
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const fmt = (n) => n.toLocaleString(root.lang || 'en', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    el.dataset.countDone = '';
    if (motionOff()) {
      el.textContent = fmt(end);
      return;
    }
    el.textContent = fmt(0);
    const stop = inView(
      el,
      () => {
        animate(0, end, { duration: 2.2, ease: EASE, onUpdate: (v) => (el.textContent = fmt(v)) });
      },
      { amount: 0.6 }
    );
    track(scope, stop);
  });
}

/* ---------- Shutter image reveal ---------- */
function initShutter(scope) {
  scope.querySelectorAll('[data-shutter]:not([data-shutter-done])').forEach((el) => {
    el.dataset.shutterDone = '';
    if (motionOff()) return;
    el.style.clipPath = 'inset(0 0 100% 0)';
    const img = el.querySelector('img, svg, video');
    const delay = parseFloat(el.dataset.shutterDelay || 0);
    /* Watch the parent: browsers treat a fully clipped element as not on screen, so it would never open. */
    const stop = inView(
      el.parentElement || el,
      () => {
        animate(el, { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { duration: 1.2, delay, ease: [0.76, 0, 0.18, 1] });
        if (img) animate(img, { scale: [1.25, 1] }, { duration: 1.6, delay, ease: EASE });
      },
      { amount: 0.2 }
    );
    track(scope, stop);
  });
}

/* ---------- Lines: children slide up in turn ---------- */
function initLines(scope) {
  scope.querySelectorAll('[data-lines]:not([data-lines-done])').forEach((el) => {
    el.dataset.linesDone = '';
    if (motionOff()) return;
    const kids = Array.from(el.children);
    kids.forEach((k) => (k.style.opacity = 0));
    const stop = inView(
      el,
      () => {
        animate(kids, { opacity: [0, 1], y: [48, 0] }, { duration: 0.9, delay: stagger(0.1), ease: EASE });
      },
      { amount: 0.2 }
    );
    track(scope, stop);
  });
}

/* ---------- Tilt ---------- */
function initTilt(scope) {
  if (motionOff() || !finePointer()) return;
  scope.querySelectorAll('[data-tilt]:not([data-tilt-done])').forEach((el) => {
    el.dataset.tiltDone = '';
    const max = parseFloat(el.dataset.tilt) || 5;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(0)`;
    };
    const reset = () => {
      el.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
    };
    el.addEventListener('pointermove', (e) => {
      el.style.transition = 'transform 0.1s linear';
      move(e);
    });
    el.addEventListener('pointerleave', reset);
  });
}

/* ---------- Swatches preview ---------- */
function initSwatches(scope) {
  scope.querySelectorAll('[data-swatch-preview]').forEach((wrap) => {
    const target = wrap.closest('[data-swatch-scope]') || wrap.parentElement;
    wrap.querySelectorAll('[data-swatch]').forEach((btn) => {
      const set = () => target.style.setProperty('--h-swatch', btn.dataset.swatch);
      btn.addEventListener('mouseenter', set);
      btn.addEventListener('focus', set);
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('[data-swatch]').forEach((b) => b.removeAttribute('aria-current'));
        btn.setAttribute('aria-current', 'true');
        set();
      });
    });
  });
}

export function initHearthFx(scope = document) {
  initCount(scope);
  initShutter(scope);
  initLines(scope);
  initTilt(scope);
  initSwatches(scope);
}
