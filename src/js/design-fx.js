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
import Swiper from 'swiper';
import { FreeMode } from 'swiper/modules';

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
    let down = false, sx = 0, sl = 0, moved = 0, lx = 0, lt = 0, vel = 0, raf = 0;
    const stop = () => { cancelAnimationFrame(raf); };
    rail.addEventListener('dragstart', (e) => e.preventDefault());
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; stop(); down = true; moved = 0; sx = lx = e.clientX; lt = performance.now(); vel = 0; sl = rail.scrollLeft; });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved < 5) return;
      if (!rail.classList.contains('is-drag')) rail.classList.add('is-drag');
      const now = performance.now(), dt = Math.max(1, now - lt);
      vel = 0.8 * vel + 0.2 * ((lx - e.clientX) / dt); lx = e.clientX; lt = now;
      rail.scrollLeft = sl - dx;
    });
    const release = () => {
      if (!down) return; down = false;
      const was = rail.classList.contains('is-drag');
      if (!was) return;
      let v = vel * 16;
      const tick = () => {
        if (Math.abs(v) < 0.4) { rail.classList.remove('is-drag'); return; }
        rail.scrollLeft += v; v *= 0.93; raf = requestAnimationFrame(tick);
      };
      tick();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    rail.addEventListener('wheel', () => { stop(); rail.classList.remove('is-drag'); }, { passive: true });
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

/*
 * Generic effects shared by designs 02 to 05. Attribute prefix is the design id, e.g. data-d2-rise.
 *   rise="delay"   Fade up with a soft blur.
 *   iris           Element opens as a circle from the centre (image scales back).
 *   wipe           Image opens left to right (same as design 01).
 *   mask           Lines .X-m rise out of a mask.
 *   rule           Hairline draws itself.
 *   par="0.1"      Parallax inside the parent.
 *   zoom="1.35"    Image scales down to 1 while its section scrolls through.
 *   glow           Pointer spotlight: sets --mx and --my on the element.
 *   doors          Two halves (.a, .b) slide apart while the tall box scrolls.
 *   tabs           [data-X-tab] buttons switch [data-X-panel] panels.
 *   slider         Track [data-X-track] with [data-X-prev] and [data-X-next].
 *   quotes         Quote slider: children of .X-quote, [data-X-prev], [data-X-next], [data-X-qnum].
 *   drag           Drag rail like design 01.
 *   tilt3d         Card leans toward the pointer.
 *   cursor-stripes Hover reveals stripes (CSS only, no JS).
 */
function gen(scope, p) {
  const off = motionOff();
  const key = (n) => p + n[0].toUpperCase() + n.slice(1);
  const sel = (n) => `[data-${p}-${n}]`;
  all(scope, sel('rise')).forEach((el) => {
    if (off) return;
    el.style.opacity = 0;
    const d = parseFloat(el.dataset[key('rise')]) || 0;
    keep(scope, inView(el, () => animate(el, { opacity: [0, 1], transform: ['translateY(34px)', 'translateY(0)'], filter: ['blur(10px)', 'blur(0px)'] }, { duration: 1.4, delay: d, ease: EASE }), { amount: 0.15 }));
  });
  all(scope, sel('iris')).forEach((el) => {
    if (off) return;
    const img = el.querySelector('img, video, .d-ph');
    el.style.clipPath = 'circle(0% at 50% 50%)';
    keep(scope, inView(el.parentElement || el, () => {
      animate(el, { clipPath: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'] }, { duration: 2, ease: [0.65, 0, 0.35, 1] });
      if (img) animate(img, { scale: [1.3, 1] }, { duration: 2.6, ease: EASE });
    }, { amount: 0.1 }));
  });
  all(scope, sel('wipe')).forEach((el) => {
    if (off) return;
    const img = el.querySelector('img, video, .d-ph');
    el.style.clipPath = rtl() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    keep(scope, inView(el.parentElement || el, () => {
      animate(el, { clipPath: [el.style.clipPath, 'inset(0 0% 0 0%)'] }, { duration: 1.4, ease: [0.76, 0, 0.18, 1] });
      if (img) animate(img, { scale: [1.2, 1] }, { duration: 1.8, ease: EASE });
    }, { amount: 0.15 }));
  });
  all(scope, sel('mask')).forEach((el) => {
    if (off) return;
    const lines = [...el.querySelectorAll(`.${p}-m`)];
    lines.forEach((l) => (l.style.transform = 'translateY(110%)'));
    keep(scope, inView(el, () => animate(lines, { transform: ['translateY(110%)', 'translateY(0%)'] }, { duration: 1.1, delay: stagger(0.09), ease: EASE }), { amount: 0.3 }));
  });
  all(scope, sel('rule')).forEach((el) => {
    if (off) return;
    el.style.transform = 'scaleX(0)';
    keep(scope, inView(el, () => animate(el, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1.4, ease: [0.65, 0, 0.35, 1] }), { amount: 1 }));
  });
  all(scope, sel('par')).forEach((el) => {
    if (off) return;
    const k = parseFloat(el.dataset[key('par')]) || 0.12;
    const h = () => el.getBoundingClientRect().height * k;
    keep(scope, scroll(animate(el, { transform: [`translateY(${-h()}px)`, `translateY(${h()}px)`] }, { ease: 'linear' }), { target: el.parentElement || el, offset: ['start end', 'end start'] }));
  });
  all(scope, sel('zoom')).forEach((el) => {
    if (off) return;
    const from = parseFloat(el.dataset[key('zoom')]) || 1.3;
    keep(scope, scroll(animate(el, { transform: [`scale(${from})`, 'scale(1)'] }, { ease: 'linear' }), { target: el.parentElement || el, offset: ['start end', 'center center'] }));
  });
  all(scope, sel('glow')).forEach((el) => {
    if (!fine() || off) return;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); });
  });
  all(scope, sel('doors')).forEach((box) => {
    if (off) return;
    const a = box.querySelector('.a'), b = box.querySelector('.b'), core = box.querySelector('.core');
    const dir = rtl() ? -1 : 1;
    keep(scope, scroll((v) => {
      const t = Math.min(1, v / 0.7);
      if (a) a.style.transform = `translateX(${-dir * t * 100}%)`;
      if (b) b.style.transform = `translateX(${dir * t * 100}%)`;
      if (core) { core.style.opacity = Math.max(0, (v - 0.25) / 0.45); core.style.transform = `scale(${0.9 + 0.1 * Math.min(1, v / 0.7)})`; }
    }, { target: box, offset: ['start start', 'end end'] }));
  });
  all(scope, sel('tabs')).forEach((box) => {
    const tabs = [...box.querySelectorAll(sel('tab'))];
    const panels = [...box.querySelectorAll(sel('panel'))];
    const show = (i) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; }); panels.forEach((pn, j) => pn.classList.toggle('on', j === i)); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { show((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { show((i - 1 + tabs.length) % tabs.length); tabs[(i - 1 + tabs.length) % tabs.length].focus(); } });
    });
    show(0);
  });
  all(scope, sel('slider')).forEach((box) => {
    const track = box.querySelector(sel('track'));
    if (!track) return;
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 24 : 300) * (rtl() ? -1 : 1);
    box.querySelector(sel('prev'))?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    box.querySelector(sel('next'))?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('dragstart', (e) => e.preventDefault());
    if (!fine()) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) { track.classList.add('is-drag'); track.scrollLeft = sl - dx; }
    });
    const up = () => { if (!down) return; down = false; track.classList.remove('is-drag'); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    track.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  });
  all(scope, sel('quotes')).forEach((box) => {
    const items = [...box.querySelectorAll(`.${p}-quote > *`)];
    const num = box.querySelector(sel('qnum'));
    let i = 0, timer;
    const show = (n) => { i = (n + items.length) % items.length; items.forEach((q, j) => q.classList.toggle('on', j === i)); if (num) num.textContent = String(i + 1).padStart(2, '0'); };
    const auto = () => { clearInterval(timer); if (!off && items.length > 1) timer = setInterval(() => show(i + 1), 7000); };
    box.querySelector(sel('prev'))?.addEventListener('click', () => { show(i - 1); auto(); });
    box.querySelector(sel('next'))?.addEventListener('click', () => { show(i + 1); auto(); });
    show(0); auto();
    keep(scope, () => clearInterval(timer));
  });
  all(scope, sel('drag')).forEach((rail) => {
    const prog = rail.parentElement.querySelector(`${sel('prog')} > i`);
    const upd = () => { if (prog) { const m = rail.scrollWidth - rail.clientWidth; prog.style.transform = `scaleX(${m > 0 ? Math.min(1, Math.abs(rail.scrollLeft) / m) : 1})`; } };
    rail.addEventListener('scroll', upd, { passive: true }); upd();
    if (!fine()) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('dragstart', (e) => e.preventDefault());
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('is-drag'); });
    window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); rail.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { down = false; rail.classList.remove('is-drag'); });
    window.addEventListener('pointercancel', () => { down = false; rail.classList.remove('is-drag'); });
    rail.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
  });
  all(scope, sel('tilt3d')).forEach((el) => {
    if (!fine() || off) return;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

function stagger2(scope) {
  all(scope, '[data-stagger]').forEach((box) => {
    if (motionOff()) return;
    const items = [...box.children];
    const gap = parseFloat(box.dataset.stagger) || 0.1;
    items.forEach((el) => { el.style.opacity = 0; });
    keep(scope, inView(box, () => {
      animate(items, { opacity: [0, 1], transform: ['translateY(40px) scale(0.97)', 'translateY(0) scale(1)'] }, { duration: 1.1, delay: stagger(gap), ease: EASE });
    }, { amount: 0.15 }));
  });
}

/* data-seq on a grid: column by column, each draws its line, then the number, title and text */
function seq(scope) {
  all(scope, '[data-seq]').forEach((box) => {
    if (motionOff()) return;
    const cols = [...box.children];
    const parts = cols.map((col) => ({ rule: col.querySelector('[data-seq-rule]'), rest: [...col.children].filter((c) => !c.hasAttribute('data-seq-rule')) }));
    parts.forEach((p) => { if (p.rule) p.rule.style.transform = 'scaleX(0)'; p.rest.forEach((el) => { el.style.opacity = 0; }); });
    keep(scope, inView(box, () => {
      parts.forEach((p, i) => {
        const t = i * 0.7;
        if (p.rule) animate(p.rule, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 0.9, delay: t, ease: EASE });
        p.rest.forEach((el, j) => animate(el, { opacity: [0, 1], transform: ['translateY(18px)', 'translateY(0)'] }, { duration: 0.8, delay: t + 0.55 + j * 0.14, ease: EASE }));
      });
    }, { amount: 0.3 }));
  });
}

/* data-write: the big wordmark is drawn letter by letter, left to right, like a pen */
function write(scope) {
  all(scope, '[data-write]').forEach((el) => {
    if (motionOff()) return;
    const letters = [...el.children];
    letters.forEach((l) => { l.style.clipPath = rtl() ? 'inset(-10% 0 -10% 100%)' : 'inset(-10% 100% -10% 0)'; });
    keep(scope, inView(el, () => {
      letters.forEach((l, i) => animate(l, { clipPath: [l.style.clipPath, 'inset(-10% 0% -10% 0%)'] }, { duration: 0.9, delay: i * 0.3, ease: [0.45, 0, 0.2, 1] }));
    }, { amount: 0.4 }));
  });
}

/* data-d1-swiper: touch-friendly slider for the phone version of the horizontal galleries */
function swipers(scope) {
  all(scope, '[data-d1-swiper]').forEach((el) => {
    const sw = new Swiper(el, { modules: [FreeMode], slidesPerView: 'auto', spaceBetween: 16, slidesOffsetBefore: 24, slidesOffsetAfter: 24, freeMode: { enabled: true, momentumRatio: 0.7, sticky: false }, grabCursor: true, resistanceRatio: 0.6, threshold: 4, touchStartPreventDefault: false });
    el.addEventListener('dragstart', (e) => e.preventDefault());
    keep(scope, () => sw.destroy(true, true));
  });
}

export function initDesignFx(scope = document) {
  stagger2(scope);
  swipers(scope);
  write(scope);
  seq(scope);
  d1(scope);
  ['d2', 'd3', 'd4', 'd5'].forEach((p) => gen(scope, p));
}
