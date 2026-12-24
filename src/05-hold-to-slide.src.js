/*!
 * One Stop – Hold to slide
 * Hold One Stop sliders for 150 ms before dragging,
 * so scrolling past a slider with a finger never changes anything.
 * Covers One Stop cards, Home Assistant's own sliders (tile features, more-info) and any native
 * range slider inside other cards. Bubble Card sliders already work this way and are left alone.
 * Other cards retain their existing mouse behaviour. Turn off on a device with:
 *   localStorage.setItem('one-stop-hold-to-slide', 'off')
 */
(() => {
'use strict';
if (window.__oneStopHoldToSlide) return;
window.__oneStopHoldToSlide = true;

const HOLD_MS = 400, MOVE_PX = 10;
const CUSTOM = 'ha-control-slider, [data-hold-slide]';
const off = () => { try { return localStorage.getItem('one-stop-hold-to-slide') === 'off'; } catch (e) { return false; } };
const isRange = n => n instanceof HTMLInputElement && n.type === 'range';
let g = null;                                   // the current press: { el, native, x, y, armed, timer, until }
const roots = new WeakSet();

const blocked = el => g && g.el === el && !g.armed && (!g.ended || Date.now() < g.until);
function guardRoot(root) {                      // native sliders: swallow value changes until the hold completes
  if (!root || roots.has(root)) return; roots.add(root);
  const stop = e => {
    const el = e.composedPath()[0];
    if (!isRange(el) || !blocked(el)) return;
    e.stopImmediatePropagation(); el.value = g.v;
  };
  root.addEventListener('input', stop, true); root.addEventListener('change', stop, true);
}
const glow = (el, on) => { try { el.style.filter = on ? 'brightness(1.25) drop-shadow(0 0 6px rgba(255,255,255,.35))' : ''; } catch (e) {} };

// One Stop tracks use the shorter hold for both touch and mouse. The
// existing touch guard below still handles sliders outside these cards.
let press;
function endPress(cancel) {
  const p = press;
  if (!p) return;
  press = null;
  clearTimeout(p.timer);
  p.tip.remove();
  if (p.started && cancel) {
    p.el.dispatchEvent(new PointerEvent('pointercancel', p.init));
  } else if (p.started && p.native) {
    p.el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
  if (p.el.hasPointerCapture(p.id)) p.el.releasePointerCapture(p.id);
}
function startPress(e, el) {
  e.preventDefault();
  e.stopImmediatePropagation();
  if (press) return;
  const init = { bubbles: true, composed: true, cancelable: true, pointerId: e.pointerId,
    pointerType: e.pointerType, isPrimary: true, clientX: e.clientX, clientY: e.clientY, buttons: 1 };
  const p = press = { el, init, id: e.pointerId, native: isRange(el), tip: document.createElement('output') };
  try { el.setPointerCapture(p.id); } catch { /* synthetic pointer */ }
  p.timer = setTimeout(() => {
    if (!el.isConnected) return endPress(true);
    p.ready = true;
    const r = el.getBoundingClientRect();
    p.tip.style.cssText = `position:fixed;pointer-events:none;z-index:2147483647;left:${r.left+r.width/2}px;top:${Math.max(2,r.top-34)}px;transform:translateX(-50%);padding:6px 14px;border-radius:16px;background:var(--primary-text-color,#eee);color:var(--primary-background-color,#222);font:bold 14px system-ui`;
    p.tip.textContent = label(p);
    document.body.append(p.tip);
  }, 150);
}
function label({el, native}) {
  if (native) return el.value + (el.max === '100' && !Number(el.min) ? '%' : '');
  if (el.hasAttribute('data-bar') && el.dataset.position) return el.dataset.position;
  return el.querySelector('[data-pct],[data-v]')?.textContent || el.getAttribute('aria-valuetext') || el.style.getPropertyValue('--p') || 'Slide';
}
window.addEventListener('pointermove', e => {
  const p = press;
  if (!p || p.id !== e.pointerId) return;
  const {el, init} = p;
  const d = Math.hypot(e.clientX-init.clientX, e.clientY-init.clientY);
  if (!p.ready && d > MOVE_PX) clearTimeout(p.timer);
  if (!p.ready || (!p.started && d < 2)) { e.stopImmediatePropagation(); return; }
  if (!el.isConnected) return endPress(true);
  if (!p.started) {
    p.started = true;
    const down = new PointerEvent('pointerdown', init);
    down.__osPass = true;
    el.dispatchEvent(down);
  }
  if (p.native) {
    const r = el.getBoundingClientRect(), lo = Number(el.min || 0), hi = Number(el.max || 100);
    const f = (e.clientX-r.left) / Math.max(1, r.width);
    el.value = lo + (getComputedStyle(el).direction === 'rtl' ? 1-f : f) * (hi-lo);
    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    p.tip.textContent = label(p);
  } else requestAnimationFrame(() => { p.tip.textContent = label(p); });
}, true);
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  window.addEventListener(type, e => {
    if (press?.id !== e.pointerId) return;
    if (!press.started || type === 'pointercancel') e.stopImmediatePropagation();
    endPress(type !== 'pointerup');
  }, true);
}
window.addEventListener('blur', () => endPress(true));

window.addEventListener('pointerdown', e => {
  if (e.__osPass || off() || !e.isPrimary) return;
  const path = e.composedPath();
  if (path.some(n => n.tagName === 'BUBBLE-CARD')) return;           // Bubble Card already needs a hold
  const el = path.find(n => n.nodeType === 1 && (isRange(n) || n.matches?.(CUSTOM)));
  if (!el || el.disabled) return;
  if (path.some(n => n.localName?.startsWith('one-stop-') && !n.localName.endsWith('-editor'))) {
    if (!e.button) startPress(e, el);
    return;
  }
  if (e.pointerType === 'mouse') return;
  if (g?.timer) clearTimeout(g.timer);
  const native = isRange(el);
  g = { el, native, x: e.clientX, y: e.clientY, armed: false, ended: false, until: 0, v: native ? el.value : null };
  if (native) guardRoot(el.getRootNode());
  else e.stopImmediatePropagation();                               // the slider never sees the touch unless it's held
  const init = {
    bubbles: true, composed: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: true,
    clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: 0, buttons: 1, pressure: .5,
  };
  const target = path[0], mine = g;
  g.timer = setTimeout(() => {
    if (g !== mine || mine.ended) return;
    mine.armed = true; glow(el, true);
    try { navigator.vibrate?.(15); } catch (err) {}
    if (!native) {                                                  // hand the held press to the slider
      const ev = new PointerEvent('pointerdown', { ...init, clientX: mine.lx ?? init.clientX, clientY: mine.ly ?? init.clientY });
      ev.__osPass = true; target.dispatchEvent(ev);
    }
  }, HOLD_MS);
}, true);

window.addEventListener('pointermove', e => {
  if (!g || g.armed || g.ended) return;
  g.lx = e.clientX; g.ly = e.clientY;
  if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > MOVE_PX) { clearTimeout(g.timer); g.ended = true; g.until = Date.now() + 700; }
}, true);

const end = () => {
  if (!g) return; clearTimeout(g.timer);
  if (g.armed) { glow(g.el, false); g.armed = false; g.ended = true; g.until = 0; const done = g; setTimeout(() => { if (g === done) g = null; }, 50); return; }
  g.ended = true; g.until = Date.now() + 700;                         // swallow the change that follows a quick tap
};
window.addEventListener('pointerup', end, true);
window.addEventListener('pointercancel', end, true);
})();
