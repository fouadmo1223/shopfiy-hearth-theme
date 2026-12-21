/*
 * Per-design motion (Motion library). One init per design, all guarded by attributes
 * so a section only pays for what it uses. Sections with data-anim="false" stay static.
 *
 * Design 01 attributes:
 *   data-d1-wipe        Image opens left to right while it settles from a slight zoom.
 *   data-d1-mask        Children .d1-m rise out of a mask in turn.
 *   data-d1-rule        Hairline draws itself.
 *   data-d1-fade        Soft fade and 24px rise.
 *   data-d1-par="0.15"  Parallax of the element inside its parent (fraction of its height).
 *   data-d1-drag        Horizontal rail: mouse drag, wheel stays vertical. [data-d1-prog] is its progress line.
 *   data-d1-steps       Sticky figure changes as each [data-d1-step] reaches the middle of the screen.
 *   data-d1-pin         Hotspot button toggling its card.
 *   data-d1-float       List rows with data-img show a preview that follows the pointer.
 *   data-d1-quotes      Quote slider with prev/next.
 */
import { animate, scroll, inView, stagger } from 'motion';

const root = document.documentElement;
const EASE = [0.22, 1, 0.36, 1];
const motionOff = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('no-motion');
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const rtl = () => root.dir === 'rtl';
const stops = new WeakMap();
const keep = (scope, stop) => { const l = stops.get(scope) || []; l.push(stop); stops.set(scope, l); };
export function destroyDesignFx(scope) { (stops.get(scope) || []).forEach((s) => s && s()); stops.delete(scope); }
const live = (el) => el.closest('[data-anim]')?.dataset.anim !== 'false';
const all = (scope, sel) => [...scope.querySelectorAll(sel)].filter((el) => !el.dataset.fxDone && (el.dataset.fxDone = '1') && live(el));

function d1(scope) {
  const off = motionOff();
  all(scope, '[data-d1-wipe]').forEach((el) => {
    if (off) return;
    const img = el.querySelector('img, video, .d-ph');
    el.style.clipPath = rtl() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    keep(scope, inView(el.parentElement || el, () => {
      animate(el, { clipPath: [el.style.clipPath, 'inset(0 0% 0 0%)'] }, { duration: 1.5, ease: [0.76, 0, 0.18, 1] });
      if (img) animate(img, { scale: [1.18, 1] }, { duration: 2, ease: EASE });
    }, { amount: 0.15 }));
  });
  all(scope, '[data-d1-mask]').forEach((el) => {
    if (off) return;
    const lines = [...el.querySelectorAll('.d1-m')];
    lines.forEach((l) => (l.style.transform = 'translateY(110%)'));
    keep(scope, inView(el, () => animate(lines, { transform: ['translateY(110%)', 'translateY(0%)'] }, { duration: 1.1, delay: stagger(0.09), ease: EASE }), { amount: 0.3 }));
  });
  all(scope, '[data-d1-rule]').forEach((el) => {
    if (off) return;
    el.style.transform = 'scaleX(0)';
    keep(scope, inView(el, () => animate(el, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1.4, ease: [0.65, 0, 0.35, 1] }), { amount: 1 }));
  });
  all(scope, '[data-d1-fade]').forEach((el) => {
    if (off) return;
    el.style.opacity = 0;
    const d = parseFloat(el.dataset.d1Fade) || 0;
    keep(scope, inView(el, () => animate(el, { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0)'] }, { duration: 1, delay: d, ease: EASE }), { amount: 0.2 }));
  });
  all(scope, '[data-d1-par]').forEach((el) => {
    if (off) return;
    const k = parseFloat(el.dataset.d1Par) || 0.12;
    const h = () => el.getBoundingClientRect().height * k;
    keep(scope, scroll(animate(el, { transform: [`translateY(${-h()}px)`, `translateY(${h()}px)`] }, { ease: 'linear' }), { target: el.parentElement || el, offset: ['start end', 'end start'] }));
  });
  all(scope, '[data-d1-drag]').forEach((rail) => {
    const prog = rail.parentElement.querySelector('[data-d1-prog] > i');
    const upd = () => { if (prog) { const m = rail.scrollWidth - rail.clientWidth; prog.style.transform = `scaleX(${m > 0 ? Math.min(1, Math.abs(rail.scrollLeft) / m) : 1})`; } };
    rail.addEventListener('scroll', upd, { passive: true }); upd();
    if (!fine()) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('is-drag'); });
    window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); rail.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { down = false; rail.classList.remove('is-drag'); });
    rail.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
  });
  all(scope, '[data-d1-steps]').forEach((box) => {
    const imgs = [...box.querySelectorAll('[data-d1-fig] .d1-f')];
    const steps = [...box.querySelectorAll('[data-d1-step]')];
    if (!imgs.length) return;
    imgs[0].classList.add('on');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = steps.indexOf(e.target);
      steps.forEach((s, j) => s.classList.toggle('opacity-30', j !== i));
      imgs.forEach((im, j) => im.classList.toggle('on', j === (i < imgs.length ? i : imgs.length - 1)));
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s, j) => { if (j) s.classList.add('opacity-30'); s.classList.add('transition-opacity', 'duration-700'); io.observe(s); });
    keep(scope, () => io.disconnect());
  });
  all(scope, '[data-d1-pins]').forEach((box) => {
    const pins = [...box.querySelectorAll('[data-d1-pin]')];
    pins.forEach((p) => {
      const card = box.querySelector('#' + p.getAttribute('aria-controls'));
      const set = (v) => { p.setAttribute('aria-expanded', v); card && card.classList.toggle('is-open', v); };
      p.addEventListener('click', (e) => { e.stopPropagation(); const v = p.getAttribute('aria-expanded') !== 'true'; pins.forEach((q) => q !== p && q.dispatchEvent(new CustomEvent('d1close'))); set(v); });
      p.addEventListener('d1close', () => set(false));
    });
    box.addEventListener('click', () => pins.forEach((q) => q.dispatchEvent(new CustomEvent('d1close'))));
  });
  all(scope, '[data-d1-float]').forEach((list) => {
    if (!fine()) return;
    const f = document.createElement('div'); f.className = 'd1-float'; list.appendChild(f);
    const rows = [...list.querySelectorAll('[data-img]')];
    rows.forEach((r) => { const im = document.createElement('img'); im.src = r.dataset.img; im.alt = ''; im.loading = 'lazy'; f.appendChild(im); r._im = im; });
    let x = 0, y = 0, tx = 0, ty = 0, raf;
    const loop = () => { x += (tx - x) * 0.14; y += (ty - y) * 0.14; f.style.transform = `translate(${x + 24}px, ${y - 140}px)`; raf = requestAnimationFrame(loop); };
    list.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    rows.forEach((r) => {
      r.addEventListener('pointerenter', () => { rows.forEach((o) => o._im.classList.toggle('on', o === r)); f.style.opacity = 1; if (!raf) { x = tx; y = ty; loop(); } });
    });
    list.addEventListener('pointerleave', () => { f.style.opacity = 0; cancelAnimationFrame(raf); raf = 0; });
    keep(scope, () => { cancelAnimationFrame(raf); f.remove(); });
  });
  all(scope, '[data-d1-quotes]').forEach((box) => {
    const items = [...box.querySelectorAll('.d1-quote > *')];
    const num = box.querySelector('[data-d1-qnum]');
    let i = 0;
    const show = (n) => { i = (n + items.length) % items.length; items.forEach((q, j) => q.classList.toggle('on', j === i)); if (num) num.textContent = String(i + 1).padStart(2, '0'); };
    box.querySelector('[data-d1-prev]')?.addEventListener('click', () => show(i - 1));
    box.querySelector('[data-d1-next]')?.addEventListener('click', () => show(i + 1));
    show(0);
  });
}

export function initDesignFx(scope = document) {
  d1(scope);
}
