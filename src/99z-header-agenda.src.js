/*!
 * One Stop – shared Header and Agenda utilities
 * Shared look, Background/Sizes options, editor helper and bottom-sheet pop-up for the
 * Header, Agenda and their embedded detail views.
 */
(() => {
'use strict';
if (window.OneStopHeaderAgendaKit) return;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, st = '') => `<ha-icon icon="${esc(String(n).includes(':') ? n : 'mdi:' + n)}"${st ? ` style="${st}"` : ''}></ha-icon>`;
const OFF = ['unknown', 'unavailable', '', undefined, null];
const COLORS = { green: '94,214,140', orange: '251,146,60', red: '248,113,113', blue: '96,165,250', sky: '56,189,248', pink: '244,114,182', purple: '167,139,250', indigo: '129,140,248', yellow: '250,204,21', amber: '251,191,36', grey: '148,163,184' };
const col = (v, d) => Array.isArray(v) && v.length === 3 && v.every(x => Number.isFinite(x) && x >= 0 && x <= 255) ? v.join(',') : (Object.hasOwn(COLORS, v) ? COLORS[v] : d);
const pad = n => String(n).padStart(2, '0');
const timeStr = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** "today 7:04 PM" / "yesterday 9:12 AM" / "Dec 2 5:48 AM" */
const when = (d, cap) => {
  if (!(d instanceof Date) || isNaN(d)) return '';
  const n = new Date(), y = new Date(n - 864e5), t = timeStr(d);
  const day = dayKey(d) === dayKey(n) ? 'today' : dayKey(d) === dayKey(y) ? 'yesterday' : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const s = `${day} ${t}`; return cap ? s[0].toUpperCase() + s.slice(1) : s;
};
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`;

const CSS = `
:host{display:block;--os-text:var(--primary-text-color,#fff);--os-sub:var(--secondary-text-color,#cfd8e3);--os-bg:var(--primary-background-color,#1b1f25)}*{box-sizing:border-box}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
ha-card{position:relative;overflow:hidden;padding:var(--z-pad,14px 16px);border-radius:var(--z-radius,var(--ha-card-border-radius,20px));color:var(--os-text);
  background:var(--z-glow,none),var(--z-bg,linear-gradient(145deg,color-mix(in srgb,var(--os-text) 6%,transparent),transparent),var(--ha-card-background,var(--card-background-color,#1f2329)));
  border:var(--z-border,var(--ha-card-border-width,1px) solid var(--ha-card-border-color,color-mix(in srgb,var(--os-text) 12%,transparent)));box-shadow:var(--z-shadow,var(--ha-card-box-shadow,0 10px 24px rgba(0,0,0,.10)));
  -webkit-backdrop-filter:var(--z-blur,var(--ha-card-backdrop-filter,none));backdrop-filter:var(--z-blur,var(--ha-card-backdrop-filter,none));cursor:default}
.hd{display:grid;grid-template-columns:var(--z-icon,44px) minmax(0,1fr) auto;column-gap:12px;align-items:center}
.hd.tap{cursor:pointer}
.ci{width:var(--z-icon,44px);height:var(--z-icon,44px);border-radius:50%;display:grid;place-items:center;background:rgba(var(--ac),.18);color:rgb(var(--ac))}
.ci ha-icon{--mdc-icon-size:calc(var(--z-icon,44px) * .55)}
.tx{min-width:0}
.t{font-size:var(--z-title,17px);font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s{font-size:var(--z-sub,14px);color:var(--os-sub);line-height:1.35;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.end{display:flex;align-items:center;gap:6px}
.pillb{padding:9px 14px;border-radius:999px;font-size:var(--z-btn,14px);font-weight:700;background:rgba(94,214,140,.92);color:#06140b;white-space:nowrap}
.pillb:active,.chev:active,.step:active{transform:scale(.95)}
.chev{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:var(--os-sub)}
.chev ha-icon{--mdc-icon-size:24px;transition:transform .2s}.chev.open ha-icon{transform:rotate(180deg)}
.big{font-size:var(--z-value,28px);font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.sep{height:1px;background:color-mix(in srgb,var(--os-text) 8%,transparent);margin:12px 0 4px}
.row{display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;column-gap:10px;min-height:46px;padding:4px 0;border-top:1px solid color-mix(in srgb,var(--os-text) 6%,transparent)}
.row:first-child{border-top:none}
.row ha-icon{--mdc-icon-size:22px;color:var(--os-sub)}
.row .l{font-size:var(--z-row,15.5px);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .sub{font-size:13px;color:var(--os-sub);font-weight:500}
.tog{width:46px;height:28px;border-radius:14px;background:color-mix(in srgb,var(--os-text) 18%,transparent);position:relative;transition:background .2s}
.tog:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.tog.on{background:rgb(var(--ac))}.tog.on:after{transform:translateX(18px)}
.time{font:inherit;font-size:15px;font-weight:650;color:var(--os-text);background:rgba(66,70,76,.42);border:1px solid rgba(211,224,238,.16);border-radius:12px;padding:7px 10px;min-width:108px;text-align:center}
.stepper{display:flex;align-items:center;gap:8px}.step{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;background:rgba(66,70,76,.42);border:1px solid rgba(211,224,238,.16)}
.step ha-icon{--mdc-icon-size:18px;color:var(--os-text)}.stepper b{min-width:62px;text-align:center;font-size:15px;font-variant-numeric:tabular-nums}
.chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:10px;background:color-mix(in srgb,var(--os-text) 7%,transparent);font-size:13px;margin:0 6px 6px 0}
.chip ha-icon{--mdc-icon-size:16px}.chip.warn{color:rgb(251,146,60)}
.bar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--os-text) 8%,transparent);overflow:hidden;margin-top:10px}.bar i{display:block;height:100%;background:rgb(var(--ac));transition:width .8s}
.hide{display:none!important}
`;

/* Pop-up (bottom sheet on phones, dialog on wide screens), mounted on <body> so nothing clips it. */
const SHEET_CSS = `
.os-sheet-bg{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;animation:osf .18s}
@media(min-width:700px){.os-sheet-bg{align-items:center}}
.os-sheet{--os-text:var(--primary-text-color,#fff);--os-sub:var(--secondary-text-color,#cfd8e3);--os-bg:var(--primary-background-color,#1b1f25);
  width:min(560px,100%);max-height:82vh;overflow:auto;border-radius:22px 22px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom));color:var(--os-text);
  background:linear-gradient(145deg,color-mix(in srgb,var(--os-text) 6%,transparent),transparent) var(--os-bg);border:1px solid color-mix(in srgb,var(--os-text) 12%,transparent);box-shadow:0 -10px 40px rgba(0,0,0,.35);
  font-family:var(--paper-font-body1_-_font-family,inherit);animation:osu .22s ease-out}
@media(min-width:700px){.os-sheet{border-radius:22px}}
.os-sheet .gr{width:40px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--os-text) 25%,transparent);margin:0 auto 10px}
.os-sheet .hh{display:flex;align-items:center;gap:10px;margin-bottom:8px}.os-sheet .hh b{flex:1;font-size:20px;font-weight:700}
.os-sheet .x{all:unset;cursor:pointer;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--os-text) 8%,transparent)}
.os-sheet ha-icon{--mdc-icon-size:22px}
.os-sheet .it{display:grid;grid-template-columns:28px minmax(0,1fr) auto;column-gap:10px;align-items:center;padding:11px 0;border-top:1px solid color-mix(in srgb,var(--os-text) 7%,transparent)}
.os-sheet .it:first-of-type{border-top:none}
.os-sheet .it .m{font-size:15.5px;font-weight:600;line-height:1.3}.os-sheet .it .w{font-size:13px;color:var(--os-sub);margin-top:2px}
.os-sheet .it .r{font-size:13px;color:var(--os-sub);white-space:nowrap}
.os-sheet .ck{all:unset;cursor:pointer;width:24px;height:24px;border-radius:50%;border:2px solid color-mix(in srgb,var(--os-text) 45%,transparent);display:grid;place-items:center}
.os-sheet .ck.done{background:rgb(94,214,140);border-color:rgb(94,214,140)}.os-sheet .ck ha-icon{--mdc-icon-size:16px;color:#06140b}
.os-sheet .it.done .m{opacity:.5;text-decoration:line-through}
.os-sheet .empty{padding:24px 0;text-align:center;color:var(--os-sub)}
.os-sheet .grp{font-size:12px;letter-spacing:.8px;text-transform:uppercase;color:var(--os-sub);margin:14px 0 2px}
.os-sheet .add{display:flex;gap:8px;margin-top:12px}.os-sheet .add input{flex:1;font:inherit;font-size:15px;color:var(--os-text);background:rgba(66,70,76,.42);border:1px solid rgba(211,224,238,.16);border-radius:12px;padding:10px 12px}
.os-sheet .add button{all:unset;cursor:pointer;padding:0 16px;border-radius:12px;background:rgba(129,140,248,.85);font-weight:700}
@keyframes osf{from{opacity:0}}@keyframes osu{from{transform:translateY(40px);opacity:.4}}
`;
const sheet = (title, icon, bodyHtml, onMount) => {
  if (!document.getElementById('os-sheet-css')) { const st = document.createElement('style'); st.id = 'os-sheet-css'; st.textContent = SHEET_CSS; document.head.appendChild(st); }
  document.querySelector('.os-sheet-bg')?.remove();
  const bg = document.createElement('div'); bg.className = 'os-sheet-bg';
  bg.innerHTML = `<div class="os-sheet" role="dialog" aria-label="${esc(title)}"><div class="gr"></div><div class="hh">${ic(icon)}<b>${esc(title)}</b><button class="x" aria-label="Close">${ic('close')}</button></div><div class="bd">${bodyHtml}</div></div>`;
  const close = () => { bg.remove(); window.removeEventListener('popstate', close); };
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.querySelector('.x').addEventListener('click', close);
  window.addEventListener('popstate', close);
  document.body.appendChild(bg);
  const api = { el: bg, body: bg.querySelector('.bd'), close, set: html => { api.body.innerHTML = html; } };
  onMount?.(api); return api;
};

/* Background + Sizes as CSS variables on ha-card */
const safeImage = value => {
  if (!value) return '';
  try { const u = new URL(value, location.origin); return ['https:', 'http:'].includes(u.protocol) ? u.href.replace(/[\\']/g, ch => ch === "'" ? '%27' : '%5C') : ''; } catch { return ''; }
};
const go = path => {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return;
  try { const u = new URL(path, location.href); if (u.origin !== location.origin) return; history.pushState(null, '', u.pathname + u.search + u.hash); window.dispatchEvent(new CustomEvent('location-changed', {detail:{replace:false}})); } catch { /* Invalid destination. */ }
};
const style = (c, sizes = {}) => {
  let out = '';
  for (const [k, v] of Object.entries(sizes)) if (c[k] != null && c[k] !== '') out += `${v}:${+c[k]}px;`;
  // No colour picked = follow the theme's card colour, so light and dark themes both stay readable
  const st = c.background_style || 'default', TH = 'var(--ha-card-background,var(--card-background-color,#1f2329))';
  const top = Array.isArray(c.background_top) ? `rgb(${col(c.background_top)})` : TH, bot = Array.isArray(c.background_bottom) ? `rgb(${col(c.background_bottom)})` : `color-mix(in srgb,${TH} 80%,var(--os-text))`;
  const half = v => `color-mix(in srgb,${v} 45%,transparent)`;
  let bg = '';
  if (st === 'solid') bg = top;
  else if (st === 'gradient') bg = `linear-gradient(180deg,${top},${bot})`;
  else if (st === 'glass') { bg = half(top); out += '--z-blur:blur(18px) saturate(140%);'; }
  else if (st === 'transparent') { bg = 'transparent'; out += '--z-border:none;--z-shadow:none;'; }
  const img = safeImage(c.background_image);
  if (img) { const d = (c.image_dim ?? 55) / 100; bg = `linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),url('${img}') center/cover no-repeat${bg && st !== 'transparent' ? ',' + bg : ''}`; }
  if (bg) out += `--z-bg:${bg};`;
  if (c.border === false) out += '--z-border:none;';
  return out;
};
/** soft top-right glow in the active colour (house style) */
const glow = (rgb, on, c = {}) => on && c.glow !== false ? `--z-glow:radial-gradient(110% 70% at 100% 0%,rgba(${rgb},${(c.glow_strength ?? 16) / 100}),transparent 60%);` : '';

const BG_LABELS = { background_style: 'Style', background_top: 'Colour', background_bottom: 'Bottom colour (gradient)', background_image: 'Background picture (web address or /local/… file, optional)', image_dim: 'Darken picture (default 55%)', border: 'Card outline', glow: 'Soft glow when active', glow_strength: 'Glow strength (default 16%)' };
const bgSchema = () => ({ type: 'expandable', name: '', title: 'Card-specific effects', icon: 'mdi:palette-outline', schema: [
  { name: 'background_style', selector: { select: { mode: 'dropdown', options: [{ value: 'default', label: 'Glass (default)' }, { value: 'solid', label: 'Solid colour' }, { value: 'gradient', label: 'Gradient' }, { value: 'glass', label: 'Frosted glass' }, { value: 'transparent', label: 'No background' }] } } },
  { type: 'grid', name: '', schema: [{ name: 'background_top', selector: { color_rgb: {} } }, { name: 'background_bottom', selector: { color_rgb: {} } }] },
  { name: 'background_image', selector: { text: {} } },
  { type: 'grid', name: '', schema: [{ name: 'image_dim', selector: { number: { min: 0, max: 90, mode: 'slider', unit_of_measurement: '%' } } }, { name: 'glow_strength', selector: { number: { min: 0, max: 50, mode: 'slider', unit_of_measurement: '%' } } }] },
  { type: 'grid', name: '', schema: [{ name: 'border', selector: { boolean: {} } }, { name: 'glow', selector: { boolean: {} } }] }] });
const sizeSchema = list => ({ type: 'expandable', name: '', title: 'Sizes', icon: 'mdi:format-size', schema: list.map(([name, min, max, unit = 'px']) => ({ name, selector: { number: { min, max, step: 0.5, mode: 'slider', unit_of_measurement: unit } } })) });
const BASE_SIZES = { title_size: '--z-title', subtitle_size: '--z-sub', icon_size: '--z-icon' };
const BASE_SIZE_LABELS = { title_size: 'Title (default 17)', subtitle_size: 'Caption under the title (default 14)', icon_size: 'Round icon (default 44)' };
const BASE_SIZE_SCHEMA = [['title_size', 12, 28], ['subtitle_size', 10, 22], ['icon_size', 28, 64]];

/** Generic ha-form editor. schema(cfg, hass) -> ha-form schema; labels: {key: text}; defaults hidden from YAML. */
const makeEditor = (tag, { schema, labels, defaults = {} }) => {
  class Ed extends HTMLElement {
    setConfig(c) { this._config = { ...c }; this._draw(); }
    set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._draw(); }
    _draw() {
      if (!this._hass || !this._config) return;
      if (!this._form) {
        this._form = document.createElement('ha-form');
        this._form.computeLabel = s => labels[s.name] ?? BG_LABELS[s.name] ?? BASE_SIZE_LABELS[s.name] ?? s.name;
        this._form.addEventListener('value-changed', e => {
          const out = { type: this._config.type };
          for (const [k, v] of Object.entries(e.detail.value)) if (v !== '' && v != null && !(k in defaults && defaults[k] === v)) out[k] = v;
          this._config = out; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: out }, bubbles: true, composed: true }));
          this._form.schema = schema(out, this._hass);
        });
        this.appendChild(this._form);
      }
      this._form.hass = this._hass; this._form.schema = schema(this._config, this._hass); this._form.data = { ...defaults, ...this._config };
    }
  }
  if (!customElements.get(tag)) customElements.define(tag, Ed);
};
const register = (tag, cls, editorTag, name, description) => {
  if (!customElements.get(tag)) customElements.define(tag, window.OneStopGlass.wrap(cls));
  window.customCards = window.customCards || [];
  if (!window.customCards.some(c => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: true });
};

window.OneStopHeaderAgendaKit = { esc, ic, safeImage, go, OFF, COLORS, col, pad, when, timeStr, dayKey, mmss, CSS, sheet, style, glow, bgSchema, sizeSchema, BASE_SIZES, BASE_SIZE_SCHEMA, makeEditor, register };
})();

/*!
 * One Stop – Home header card
 * Greeting, date and a big clock, the weather right now (with today's high/low and sunset), and
 * chips that only appear when something needs attention: bins night, washer running, timers,
 * an empty water tank… Each chip can open a page, run a script (with a question first) or show info.
 */
(() => {
'use strict';
const K = window.OneStopHeaderAgendaKit; if (!K) return;
const { esc, ic, OFF, col, timeStr, mmss } = K;
const VERSION = '1.3.0';
const TAG = 'one-stop-home-hero-card';
const EDITOR_TAG = TAG + '-editor';
const MAX_CHIPS = 10;
const DEFAULTS = { show_timers: true, show_sun: true };
const SIZES = { clock_size: '--z-clock', greeting_size: '--z-greet', chip_size: '--z-chip' };
const WX = { 'clear-night': ['weather-night', '186,200,255'], cloudy: ['weather-cloudy', '170,182,196'], exceptional: ['alert-circle-outline', '251,146,60'], fog: ['weather-fog', '170,182,196'], hail: ['weather-hail', '147,197,253'], lightning: ['weather-lightning', '250,204,21'], 'lightning-rainy': ['weather-lightning-rainy', '250,204,21'], partlycloudy: ['weather-partly-cloudy', '253,214,99'], pouring: ['weather-pouring', '96,165,250'], rainy: ['weather-rainy', '96,165,250'], snowy: ['weather-snowy', '224,242,254'], 'snowy-rainy': ['weather-snowy-rainy', '186,230,253'], sunny: ['weather-sunny', '253,200,60'], windy: ['weather-windy', '170,182,196'], 'windy-variant': ['weather-windy-variant', '170,182,196'] };
const WXNAME = { 'clear-night': 'Clear', partlycloudy: 'Partly cloudy', 'snowy-rainy': 'Sleet', 'lightning-rainy': 'Thunderstorms', 'windy-variant': 'Windy', pouring: 'Heavy rain' };
const CSS = `
.top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.greet{font-size:var(--z-greet,15px);color:var(--os-sub);font-weight:600}
.clock{font-size:var(--z-clock,44px);font-weight:700;letter-spacing:-1.5px;line-height:1.05;font-variant-numeric:tabular-nums}
.date{font-size:15px;color:var(--os-sub);margin-top:2px}
.wx{display:flex;align-items:center;gap:10px;text-align:right;cursor:pointer}
.wx ha-icon{--mdc-icon-size:46px}
.wx .tp{font-size:30px;font-weight:700;line-height:1}.wx .cd{font-size:13px;color:var(--os-sub);margin-top:3px;white-space:nowrap}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.ch{display:inline-flex;align-items:center;gap:7px;padding:8px 12px;border-radius:14px;font-size:var(--z-chip,14px);font-weight:650;
  background:rgba(var(--c),.16);border:1px solid rgba(var(--c),.35);color:var(--os-text);cursor:pointer}
.ch ha-icon{--mdc-icon-size:18px;color:rgb(var(--c))}.ch:active{transform:scale(.96)}
.ch.info{cursor:default}.ch small{font-weight:500;color:var(--os-sub);font-variant-numeric:tabular-nums}
.gm{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;margin-top:14px;padding:10px 12px;border-radius:16px;cursor:pointer;
  background:linear-gradient(90deg,rgba(var(--g1),.30),color-mix(in srgb,var(--os-text) 4%,transparent) 50%,rgba(var(--g2),.30));border:1px solid color-mix(in srgb,var(--os-text) 10%,transparent)}
.gm:active{transform:scale(.98)}.gm .tm{display:flex;align-items:center;gap:8px;min-width:0}.gm .tm.r{justify-content:flex-end;text-align:right}
.gm img{width:34px;height:34px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
.gm .ab{font-size:16px;font-weight:800;letter-spacing:.3px}.gm .rc{font-size:11.5px;color:var(--os-sub)}
.gm .md{text-align:center;min-width:92px}.gm .sc{font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}.gm .sc span{color:color-mix(in srgb,var(--os-text) 40%,transparent);margin:0 5px}
.gm .lb{font-size:11.5px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--os-sub);margin-top:3px;white-space:nowrap}
.gm .lb.live{color:#f87171}.gm .lb.live:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444;margin-right:5px;vertical-align:1px;animation:pl 1.4s infinite}
@keyframes pl{50%{opacity:.35}}.gm .tt{font-size:20px;font-weight:800;line-height:1}
.rt{display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.dn{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:12px;margin-top:10px;padding:8px 12px 8px 8px;border-radius:16px;cursor:pointer;background:linear-gradient(90deg,rgba(251,146,60,.22),color-mix(in srgb,var(--os-text) 4%,transparent));border:1px solid rgba(251,146,60,.28)}
.dn:active{transform:scale(.98)}.dn .ph{width:44px;height:44px;border-radius:12px;background:rgba(251,146,60,.2) center/cover no-repeat;display:grid;place-items:center;color:rgb(251,146,60)}
.dn .ph ha-icon{--mdc-icon-size:22px}.dn .k{font-size:11.5px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:color-mix(in srgb,#fb923c 72%,var(--os-text))}
.dn .nm{font-size:15.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dn .ch2{color:var(--os-sub)}.dn .ch2 ha-icon{--mdc-icon-size:22px}
.sun{display:flex;gap:12px;font-size:13px;color:var(--os-sub);justify-content:flex-end}.sun span{display:inline-flex;align-items:center;gap:5px}.sun ha-icon{--mdc-icon-size:16px}
`;
const pass = (st, ch) => {
  if (!st) return false; const s = st.state, n = parseFloat(s);
  if (ch.state != null && ch.state !== '' && String(s) !== String(ch.state)) return false;
  if (ch.not_state != null && ch.not_state !== '' && String(s) === String(ch.not_state)) return false;
  if (ch.above != null && ch.above !== '' && !(n > +ch.above)) return false;
  if (ch.below != null && ch.below !== '' && !(n < +ch.below)) return false;
  if ((ch.state == null || ch.state === '') && ch.above == null && ch.below == null && (ch.not_state == null || ch.not_state === '')) return !['off', 'idle', 'unavailable', 'unknown', '0', 'false', 'closed', 'not_home'].includes(s);
  return true;
};
const remaining = st => {
  const a = st.attributes; if (st.state === 'paused' && a.remaining) return a.remaining.replace(/^0:/, '');
  if (a.finishes_at) { const s = Math.max(0, Math.round((Date.parse(a.finishes_at) - Date.now()) / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : mmss(s); }
  return (a.remaining || '').replace(/^0:/, '');
};

class OneStopHomeHeroCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig(hass) { return { weather: Object.keys(hass?.states || {}).find(x => x.startsWith('weather.')) || '' }; }
  setConfig(c) { this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; this._unsub(); if (this._hass) this._render(); }
  set hass(h) { this._hass = h; this._sub(); this._loadDinner(); this._render(); }
  connectedCallback() { clearInterval(this._iv); this._iv = setInterval(() => this._render(), 1000); this._sub(); }
  disconnectedCallback() { clearInterval(this._iv); this._unsub(); }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _sub() {
    const c = this._cfg; if (!this._hass || !c?.weather || this._fsub || !this.isConnected) return;
    this._fsub = this._hass.connection.subscribeMessage(m => { this._daily = m.forecast || []; this._sig = null; this._render(); }, { type: 'weather/subscribe_forecast', forecast_type: 'daily', entity_id: c.weather }).catch(() => { this._fsub = null; });
  }
  _unsub() { if (this._fsub) { this._fsub.then(u => u && u()).catch(() => {}); this._fsub = null; } }
  _chips() {
    const h = this._hass, c = this._cfg, out = [];
    for (const [i, ch] of (c.chips || []).entries()) {
      const st = h.states[ch.entity]; if (!pass(st, ch)) continue;
      const lbl = String(ch.label || st.attributes.friendly_name || ch.entity).replace('{state}', st.state).replace('{remaining}', st.entity_id.startsWith('timer.') ? remaining(st) : '');
      out.push({ i, label: lbl, icon: ch.icon || st.attributes.icon || 'mdi:alert-circle-outline', color: col(ch.color, '251,146,60'), tap: !!(ch.tap_script || ch.navigate || ch.more_info !== false) });
    }
    if (c.show_timers) {
      const used = new Set((c.chips || []).map(x => x.entity));
      for (const st of Object.values(h.states)) {
        if (!st.entity_id.startsWith('timer.') || used.has(st.entity_id) || !['active', 'paused'].includes(st.state)) continue;
        out.push({ timer: st.entity_id, label: st.attributes.friendly_name || 'Timer', sub: remaining(st) + (st.state === 'paused' ? ' paused' : ''), icon: st.attributes.icon || 'mdi:timer-outline', color: '56,189,248', tap: true });
      }
    }
    return out;
  }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, h = this._hass, now = new Date();
    const w = h.states[c.weather], cond = w?.state, [wi, wc] = WX[cond] || ['weather-cloudy', '170,182,196'];
    const temp = w?.attributes?.temperature, unit = w?.attributes?.temperature_unit || '°';
    const today = (this._daily || [])[0];
    const sunset = h.states['sensor.sun_next_setting']?.state, sunrise = h.states['sensor.sun_next_rising']?.state;
    const chips = this._chips();
    const hr = now.getHours(), name = c.name || (h.user?.name || '').split(' ')[0];
    const greet = c.greeting || `${hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}${name ? ', ' + name : ''}`;
    const game = this._game();
    const sig = JSON.stringify([greet, timeStr(now), cond, temp, today?.temperature, today?.templow, chips, sunset, sunrise, game, this._dn && [this._dn.title, this._dn.img, this._dn.date]]);
    if (sig === this._sig) return; this._sig = sig;
    const t = timeStr(now), [hm, ap] = t.split(' ');
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card style="${esc(K.style(c, SIZES))}--z-glow:radial-gradient(110% 70% at 100% 0%,rgba(${wc},.14),transparent 60%);">
      <div class="top"><div style="min-width:0"><div class="greet">${esc(greet)}</div>
        <div class="clock">${esc(hm)}<span style="font-size:.45em;letter-spacing:0;margin-left:4px;font-weight:650">${esc(ap || '')}</span></div>
        <div class="date">${esc(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))}</div></div>
        <div class="rt">${w && !OFF.includes(cond) ? `<div class="wx" data-wx><div><div class="tp">${temp != null ? Math.round(temp) + '°' : ''}</div>
          <div class="cd">${esc(WXNAME[cond] || (cond || '').replace(/^./, x => x.toUpperCase()))}${today ? ` · ${Math.round(today.temperature)}° / ${Math.round(today.templow)}°` : ''}</div></div>
          <ha-icon icon="mdi:${wi}" style="color:rgb(${wc})"></ha-icon></div>` : ''}
          ${c.show_sun && (sunset || sunrise) ? `<div class="sun">${sunrise ? `<span>${ic('weather-sunset-up')}${esc(timeStr(new Date(sunrise)))}</span>` : ''}${sunset ? `<span>${ic('weather-sunset-down')}${esc(timeStr(new Date(sunset)))}</span>` : ''}</div>` : ''}</div></div>
      ${chips.length ? `<div class="chips">${chips.map((x, n) => `<span class="ch ${x.tap ? '' : 'info'}" data-chip="${n}" style="--c:${x.color}">${ic(x.icon)}${esc(x.label)}${x.sub ? ` <small>${esc(x.sub)}</small>` : ''}</span>`).join('')}</div>` : ''}
      ${game || ''}
      ${this._dinner()}
    </ha-card>`;
    R.querySelector('[data-wx]')?.addEventListener('click', () => c.weather_tap === 'page' && c.weather_path ? this._nav(c.weather_path) : this._wxSheet());
    R.querySelectorAll('[data-chip]').forEach(el => el.addEventListener('click', () => this._tap(chips[+el.dataset.chip])));
    R.querySelector('[data-game]')?.addEventListener('click', () => this._gameSheet());
    R.querySelector('[data-dinner]')?.addEventListener('click', () => this._dinnerTap());
  }
  _game() {
    const c = this._cfg, s = c.game && this._hass.states[c.game]; if (!s) return '';
    const a = s.attributes, st = s.state, start = a.date ? new Date(a.date) : null; if (!start || isNaN(start)) return '';
    const now = Date.now(), dk = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const show = st === 'IN' || (st === 'PRE' && (dk(start) === dk(new Date()) || start - now < (c.game_before_hours ?? 18) * 3600e3)) || (st === 'POST' && now - start < ((c.game_after_hours ?? 8) + 3) * 3600e3);
    if (!show) return '';
    const home = a.team_homeaway === 'home';
    const us = { ab: a.team_abbr, logo: a.team_logo, rec: a.team_record, sc: +a.team_score || 0, c: (a.team_colors || [])[0] }, them = { ab: a.opponent_abbr, logo: a.opponent_logo, rec: a.opponent_record, sc: +a.opponent_score || 0, c: (a.opponent_colors || [])[0] };
    const [L, Rt] = home ? [them, us] : [us, them];
    const hex = h => { const m = String(h || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i); return m ? m.slice(1).map(x => parseInt(x, 16)).join(',') : '120,130,140'; };
    const per = q => { const n = +q; if (!n) return ''; if (a.sport === 'hockey') return n <= 3 ? ['1st', '2nd', '3rd'][n - 1] : n === 4 ? 'OT' : 'SO'; return 'Q' + n; };
    let md;
    if (st === 'PRE') md = `<div class="tt">${esc(timeStr(start))}</div><div class="lb">${esc(dk(start) === dk(new Date()) ? (a.kickoff_in || 'Today') : start.toLocaleDateString([], { weekday: 'short' }))}</div>`;
    else md = `<div class="sc">${L.sc}<span>–</span>${Rt.sc}</div><div class="lb ${st === 'IN' ? 'live' : ''}">${st === 'IN' ? esc(per(a.quarter) + (a.clock ? ' ' + a.clock : '')) : esc('Final' + (+a.quarter > 3 && a.sport === 'hockey' ? '/' + per(a.quarter) : ''))}</div>`;
    const tm = (t, r) => `<div class="tm ${r ? 'r' : ''}">${r ? '' : `<img src="${esc(t.logo)}" alt="">`}<div style="min-width:0"><div class="ab">${esc(t.ab || '')}</div>${t.rec ? `<div class="rc">${esc(t.rec)}</div>` : ''}</div>${r ? `<img src="${esc(t.logo)}" alt="">` : ''}</div>`;
    return `<div class="gm" data-game style="--g1:${hex(L.c)};--g2:${hex(Rt.c)}">${tm(L, false)}<div class="md">${md}</div>${tm(Rt, true)}</div>`;
  }
  _wxSheet() {
    const c = this._cfg, w = this._hass.states[c.weather]; if (!w) return;
    const a = w.attributes, h = this._hass, f = (v, u, d = 0) => v == null ? null : `${(+v).toFixed(d)}${u ? ' ' + u : ''}`;
    const dir = b => b == null ? '' : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((+b % 360) / 45)) % 8] + ' ';
    const sr = h.states['sensor.sun_next_rising']?.state, ss = h.states['sensor.sun_next_setting']?.state;
    const facts = [['thermometer', 'Feels like', f(a.apparent_temperature, '°')], ['water-percent', 'Humidity', f(a.humidity, '%')],
      ['weather-windy', 'Wind', a.wind_speed != null ? `${dir(a.wind_bearing)}${Math.round(a.wind_speed)} ${a.wind_speed_unit || ''}` : null], ['weather-windy-variant', 'Gusts', f(a.wind_gust_speed, a.wind_speed_unit)],
      ['gauge', 'Pressure', f(a.pressure, a.pressure_unit)], ['thermometer-water', 'Dew point', f(a.dew_point, '°')], ['eye-outline', 'Visibility', f(a.visibility, a.visibility_unit)],
      ['weather-sunny-alert', 'UV index', f(a.uv_index, '', 0)], ['cloud-percent-outline', 'Cloud cover', f(a.cloud_coverage, '%')],
      ['weather-sunset-up', 'Sunrise', sr ? timeStr(new Date(sr)) : null], ['weather-sunset-down', 'Sunset', ss ? timeStr(new Date(ss)) : null]].filter(x => x[2]);
    if (!document.getElementById('osh-wx-css')) { const st = document.createElement('style'); st.id = 'osh-wx-css'; st.textContent = '.osh-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.osh-f div{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--os-text) 5%,transparent)}.osh-f ha-icon{--mdc-icon-size:22px;color:#93c5fd}.osh-f small{display:block;font-size:12px;color:var(--os-sub)}.osh-f b{font-size:15.5px}.osh-src{font-size:11px;color:var(--os-sub);text-align:center;margin-top:12px}'; document.head.appendChild(st); }
    const sh = K.sheet(a.friendly_name || 'Weather', 'mdi:weather-partly-cloudy', `<div class="osh-w"></div><div class="osh-f">${facts.map(([i, l, v]) => `<div>${ic(i)}<span><small>${esc(l)}</small><b>${esc(v)}</b></span></div>`).join('')}</div>${a.attribution ? `<div class="osh-src">${esc(a.attribution)}</div>` : ''}`);
    if (customElements.get('one-stop-weather-card')) {
      const el = document.createElement('one-stop-weather-card'); el.setConfig({ entity: c.weather, hours: 24, days: 7, background_style: 'transparent', glow: false }); el.hass = h;
      sh.body.querySelector('.osh-w').appendChild(el);
    }
  }
  _date(o = 0) { return new Intl.DateTimeFormat('en-CA', { timeZone: this._hass?.config?.time_zone || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + o * 864e5)); }
  async _loadDinner() {
    const c = this._cfg; if (!c.dinner || this._dnBusy || !this._hass) return;
    const today = this._date(); if (this._dnFor === today && Date.now() - (this._dnAt || 0) < 5 * 60e3) return;
    this._dnBusy = true;
    try {
      let eid = c.mealie_entry; if (!eid) { const es = await this._hass.callWS({ type: 'config_entries/get', domain: 'mealie' }); eid = (es.find(e => e.state === 'loaded') || es[0])?.entry_id; }
      const r = await this._hass.callWS({ type: 'call_service', domain: 'mealie', service: 'get_mealplan', service_data: { config_entry_id: eid, start_date: today, end_date: today }, return_response: true });
      const e = (r.response?.mealplan || []).find(x => (x.entry_type ?? x.entryType) === (c.dinner_meal || 'dinner') && String(x.mealplan_date).slice(0, 10) === today);
      const id = e?.recipe_id || e?.recipe?.recipe_id || e?.recipe?.id, tpl = c.dinner_image || '';
      this._dn = e ? { title: e.recipe?.name || e.title || 'Dinner', img: /^[0-9a-f-]{32,36}$/i.test(id || '') ? K.safeImage(tpl.replace('{id}', id)) : '', time: e.recipe?.total_time || e.recipe?.perform_time || '', date: today } : null;
    } catch (err) { this._dn = null; }
    this._dnFor = today; this._dnAt = Date.now(); this._dnBusy = false; this._sig = null; this._render();
  }
  _dinner() {
    const c = this._cfg, d = this._dn; if (!c.dinner) return '';
    if (!d) return c.dinner_hide_empty === false ? `<div class="dn" data-dinner><span class="ph">${ic('silverware-fork-knife')}</span><div style="min-width:0"><div class="k">Tonight</div><div class="nm" style="color:var(--os-sub)">No dinner planned</div></div><span class="ch2">${ic('chevron-right')}</span></div>` : '';
    return `<div class="dn" data-dinner><span class="ph" ${d.img ? `style="background-image:url('${esc(d.img)}')"` : ''}>${d.img ? '' : ic('silverware-fork-knife')}</span><div style="min-width:0"><div class="k">Tonight's dinner${d.time ? ' · ' + esc(d.time) : ''}</div><div class="nm">${esc(d.title)}</div></div><span class="ch2">${ic('chevron-right')}</span></div>`;
  }
  _dinnerTap() {
    const c = this._cfg;
    if (c.dinner_path) return this._nav(c.dinner_path);
    if (!customElements.get('one-stop-dinner-card')) return;
    const sh = K.sheet("Tonight's dinner", 'mdi:silverware-fork-knife', '');
    const el = document.createElement('one-stop-dinner-card'); el.setConfig({ config_entry_id: c.mealie_entry, meal_type: c.dinner_meal || 'dinner', image_url: c.dinner_image || '', background_style: 'transparent', glow: false }); el.hass = this._hass; sh.body.appendChild(el);
  }
  _gameSheet() {
    const c = this._cfg; if (!customElements.get('one-stop-game-card')) return this._more(c.game);
    const sh = K.sheet(this._hass.states[c.game]?.attributes?.event_name || 'Game', 'mdi:hockey-puck', '');
    const el = document.createElement('one-stop-game-card'); el.setConfig({ entity: c.game, always_show: true, background_style: 'transparent' }); el.hass = this._hass;
    sh.body.appendChild(el); const iv = setInterval(() => { if (!el.isConnected) return clearInterval(iv); el.hass = this._hass; }, 2000);
  }
  _tap(x) {
    if (!x) return; if (x.timer) return this._more(x.timer);
    const ch = this._cfg.chips[x.i];
    if (ch.tap_script) { if (ch.confirm && !window.confirm(ch.confirm)) return; const [d] = ch.tap_script.split('.'); this._hass.callService(d === 'script' ? 'script' : 'homeassistant', 'turn_on', { entity_id: ch.tap_script }); return; }
    if (ch.navigate) return this._nav(ch.navigate);
    if (ch.more_info !== false) this._more(ch.entity);
  }
  _nav(p) { K.go(p); }
  _more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
}

const colorSel = { select: { mode: 'dropdown', options: Object.keys(K.COLORS).map(k => ({ value: k, label: k[0].toUpperCase() + k.slice(1) })) } };
class OneStopHomeHeroCardEditor extends HTMLElement {
  setConfig(c) { this._config = { ...c }; this._draw(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._draw(); }
  _flat() { const d = { ...DEFAULTS, ...this._config }; delete d.chips; delete d.type; (this._config.chips || []).forEach((x, i) => { for (const [k, v] of Object.entries(x)) d[`c${i}_${k}`] = v; }); return d; }
  _unflat(v) { const out = { type: this._config.type || `custom:${TAG}` }, chips = [];
    for (const [k, x] of Object.entries(v)) { const m = k.match(/^c(\d+)_(\w+)$/); if (m) (chips[+m[1]] = chips[+m[1]] || {})[m[2]] = x; else if (x !== '' && x != null && !(k in DEFAULTS && DEFAULTS[k] === x)) out[k] = x; }
    const cl = chips.filter(x => x && x.entity).map(x => Object.fromEntries(Object.entries(x).filter(([, y]) => y !== '' && y != null))); if (cl.length) out.chips = cl; return out; }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      const L = { dinner: "Show tonight's dinner (Mealie)", dinner_path: 'Tapping dinner opens (page, optional – default: a pop-up)', dinner_hide_empty: 'Hide when nothing is planned', game: 'Game on game day (Team Tracker sensor, optional)', game_before_hours: 'Show a game starting within (hours)', game_after_hours: 'Keep the final up for (hours)', weather: 'Weather', name: 'Your name (default: the logged-in person)', greeting: 'Custom greeting (optional)', weather_tap: 'Tapping the weather', weather_path: 'Page to open (if set to open a page)', show_timers: 'Show running timers automatically', show_sun: 'Show sunrise and sunset', clock_size: 'Clock (default 44)', greeting_size: 'Greeting (default 15)', chip_size: 'Alert chips (default 14)' };
      const CL = { entity: 'Show when this…', state: '…is exactly (optional)', not_state: '…is not (optional)', above: '…is above (optional)', below: '…is below (optional)', label: 'Text ({state} and {remaining} work)', icon: 'Icon', color: 'Colour', tap_script: 'Tap runs this script (optional)', confirm: 'Ask this first (optional)', navigate: 'Or tap opens this page (optional)' };
      this._form.computeLabel = s => L[s.name] ?? CL[s.name.replace(/^c\d+_/, '')] ?? ({ background_style: 'Style', background_top: 'Colour', background_bottom: 'Bottom colour (gradient)', background_image: 'Background picture (optional)', image_dim: 'Darken picture', border: 'Card outline', glow: 'Soft glow', glow_strength: 'Glow strength' }[s.name]) ?? s.name;
      this._form.addEventListener('value-changed', e => { this._config = this._unflat(e.detail.value); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); this._schema(); });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass; this._schema(); this._form.data = this._flat();
  }
  _schema() {
    const C = this._config.chips || [], n = Math.min(MAX_CHIPS, C.length + 1), g = s => ({ type: 'grid', name: '', schema: s });
    this._form.schema = [
      { name: 'weather', selector: { entity: { filter: { domain: 'weather' } } } },
      g([{ name: 'name', selector: { text: {} } }, { name: 'greeting', selector: { text: {} } }]),
      g([{ name: 'weather_tap', selector: { select: { mode: 'dropdown', options: [{ value: 'popup', label: 'Opens a weather pop-up (default)' }, { value: 'page', label: 'Opens a page' }] } } }, { name: 'weather_path', selector: { text: {} } }]),
      g([{ name: 'show_timers', selector: { boolean: {} } }, { name: 'show_sun', selector: { boolean: {} } }]),
      { type: 'expandable', name: '', title: "Tonight's dinner", icon: 'mdi:silverware-fork-knife', schema: [g([{ name: 'dinner', selector: { boolean: {} } }, { name: 'dinner_hide_empty', selector: { boolean: {} } }]), { name: 'dinner_path', selector: { text: {} } }] },
      { type: 'expandable', name: '', title: 'Game day', icon: 'mdi:hockey-puck', schema: [{ name: 'game', selector: { entity: { filter: { domain: 'sensor' } } } },
        g([{ name: 'game_before_hours', selector: { number: { min: 0, max: 72, mode: 'box', unit_of_measurement: 'h' } } }, { name: 'game_after_hours', selector: { number: { min: 0, max: 24, mode: 'box', unit_of_measurement: 'h' } } }])] },
      { type: 'expandable', name: '', title: `Alert chips (${C.length})`, icon: 'mdi:alert-circle-outline', schema: Array.from({ length: n }, (_, i) => ({ type: 'expandable', name: '', title: C[i] ? (C[i].label || C[i].entity) : '+ Add chip', icon: C[i]?.icon || 'mdi:alert-circle-outline', schema: [
        { name: `c${i}_entity`, selector: { entity: {} } },
        g([{ name: `c${i}_state`, selector: { text: {} } }, { name: `c${i}_not_state`, selector: { text: {} } }]),
        g([{ name: `c${i}_above`, selector: { number: { mode: 'box', step: 'any' } } }, { name: `c${i}_below`, selector: { number: { mode: 'box', step: 'any' } } }]),
        { name: `c${i}_label`, selector: { text: {} } }, g([{ name: `c${i}_icon`, selector: { icon: {} } }, { name: `c${i}_color`, selector: colorSel }]),
        g([{ name: `c${i}_tap_script`, selector: { entity: { filter: [{ domain: 'script' }, { domain: 'button' }, { domain: 'input_button' }] } } }, { name: `c${i}_confirm`, selector: { text: {} } }]),
        { name: `c${i}_navigate`, selector: { text: {} } }] })) },
      K.bgSchema(), K.sizeSchema([['clock_size', 28, 72], ['greeting_size', 12, 22], ['chip_size', 11, 20]])];
  }
}
K.register(TAG, OneStopHomeHeroCard, EDITOR_TAG, 'One Stop - Home header', 'Greeting, clock, weather now and alert chips that only show when something needs attention.');
if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, OneStopHomeHeroCardEditor);
window.OneStopHeaderAgendaWX = { WX, WXNAME };
console.info(`%c ONE STOP HOME HEADER %c ${VERSION} `, 'color:var(--os-text);background:#0f766e;font-weight:700', 'color:#0f766e;background:#fff');
})();

/*!
 * One Stop – Weather card
 * Now, the next hours (swipe sideways) and the next days with low/high bars, in one card.
 */
(() => {
'use strict';
const K = window.OneStopHeaderAgendaKit; if (!K) return;
const { esc, ic, OFF } = K;
const VERSION = '1.0.0';
const TAG = 'one-stop-weather-card';
const EDITOR_TAG = TAG + '-editor';
const DEFAULTS = { hours: 12, days: 5, show_hourly: true, show_daily: true };
const SIZES = { ...K.BASE_SIZES, value_size: '--z-value' };
const CSS = `
.nowr{display:flex;align-items:center;gap:14px}.nowr ha-icon.big{--mdc-icon-size:56px}
.nowr .tp{font-size:var(--z-value,40px);font-weight:700;line-height:1}.nowr .cd{font-size:15px;font-weight:650;margin-top:4px}.nowr .mt{font-size:13px;color:var(--os-sub);margin-top:3px}
.hrs{display:flex;gap:6px;overflow-x:auto;margin:14px -4px 0;padding:0 4px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.hrs::-webkit-scrollbar{display:none}
.hr{flex:0 0 54px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0;border-radius:14px;background:color-mix(in srgb,var(--os-text) 5%,transparent)}
.hr .h{font-size:12.5px;color:var(--os-sub)}.hr ha-icon{--mdc-icon-size:24px}.hr .t{font-size:15px;font-weight:700}.hr .p{font-size:11px;color:#93c5fd;min-height:13px}
.dys{margin-top:12px}
.dy{display:grid;grid-template-columns:52px 28px 34px minmax(0,1fr) 34px;align-items:center;column-gap:8px;padding:7px 0;border-top:1px solid color-mix(in srgb,var(--os-text) 6%,transparent)}
.dy:first-child{border-top:none}.dy .d{font-size:15px;font-weight:650}.dy ha-icon{--mdc-icon-size:22px}
.dy .lo{font-size:14.5px;color:var(--os-sub);text-align:right;font-variant-numeric:tabular-nums}.dy .hi{font-size:14.5px;font-weight:700;font-variant-numeric:tabular-nums}
.rng{position:relative;height:6px;border-radius:3px;background:color-mix(in srgb,var(--os-text) 8%,transparent)}.rng i{position:absolute;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#60a5fa,#fbbf24)}
.dy .pp{grid-column:3;font-size:11px;color:#93c5fd;margin-top:-4px}
`;

class OneStopWeatherCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig(hass) { return { entity: Object.keys(hass?.states || {}).find(x => x.startsWith('weather.')) || '' }; }
  setConfig(c) { if (!c?.entity) throw new Error('Pick a weather entity'); this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; this._unsub(); if (this._hass) this._render(); }
  set hass(h) { this._hass = h; this._sub(); this._render(); }
  connectedCallback() { this._sub(); }
  disconnectedCallback() { this._unsub(); }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _sub() {
    const c = this._cfg; if (!this._hass || !c || this._subs || !this.isConnected) return;
    const s = t => this._hass.connection.subscribeMessage(m => { this['_' + t] = m.forecast || []; this._sig = null; this._render(); }, { type: 'weather/subscribe_forecast', forecast_type: t, entity_id: c.entity }).catch(() => null);
    this._subs = [c.show_hourly && s('hourly'), c.show_daily && s('daily')].filter(Boolean);
  }
  _unsub() { (this._subs || []).forEach(p => p.then(u => u && u()).catch(() => {})); this._subs = null; }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, w = this._hass.states[c.entity]; if (!w) return;
    const { WX, WXNAME } = window.OneStopHeaderAgendaWX || { WX: {}, WXNAME: {} };
    const a = w.attributes, cond = w.state, [wi, wc] = WX[cond] || ['weather-cloudy', '170,182,196'];
    const hrs = (this._hourly || []).slice(0, c.hours), dys = (this._daily || []).slice(0, c.days);
    const sig = JSON.stringify([cond, a.temperature, a.humidity, a.wind_speed, hrs, dys]); if (sig === this._sig) return; this._sig = sig;
    const lo = Math.min(...dys.map(d => d.templow ?? d.temperature)), hi = Math.max(...dys.map(d => d.temperature));
    const icn = x => { const [i, k] = WX[x] || ['weather-cloudy', '170,182,196']; return `<ha-icon icon="mdi:${i}" style="color:rgb(${k})"></ha-icon>`; };
    const name = x => WXNAME[x] || String(x || '').replace(/^./, y => y.toUpperCase());
    const meta = [a.humidity != null ? `Humidity ${Math.round(a.humidity)}%` : '', a.wind_speed != null ? `Wind ${Math.round(a.wind_speed)} ${a.wind_speed_unit || ''}` : ''].filter(Boolean).join(' · ');
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card style="--ac:${wc};${esc(K.style(c, SIZES))}--z-glow:radial-gradient(110% 70% at 100% 0%,rgba(${wc},.14),transparent 60%);">
      <div class="nowr" data-more><ha-icon class="big" icon="mdi:${wi}" style="color:rgb(${wc})"></ha-icon><div style="min-width:0">
        <div class="tp">${a.temperature != null ? Math.round(a.temperature) + '°' : '—'}</div><div class="cd">${esc(name(cond))}${dys[0] ? ` · ${Math.round(dys[0].temperature)}° / ${Math.round(dys[0].templow)}°` : ''}</div>
        ${meta ? `<div class="mt">${esc(meta)}</div>` : ''}</div></div>
      ${c.show_hourly && hrs.length ? `<div class="hrs">${hrs.map((x, i) => { const d = new Date(x.datetime); return `<div class="hr"><span class="h">${i === 0 ? 'Now' : esc(d.toLocaleTimeString([], { hour: 'numeric' }).replace(' ', '').toLowerCase())}</span>${icn(x.condition)}<span class="t">${Math.round(x.temperature)}°</span><span class="p">${x.precipitation_probability ? x.precipitation_probability + '%' : ''}</span></div>`; }).join('')}</div>` : ''}
      ${c.show_daily && dys.length ? `<div class="dys">${dys.map((x, i) => { const d = new Date(x.datetime), l = x.templow ?? x.temperature, span = Math.max(1, hi - lo);
        return `<div class="dy"><span class="d">${i === 0 ? 'Today' : esc(d.toLocaleDateString([], { weekday: 'short' }))}</span>${icn(x.condition)}<span class="lo">${Math.round(l)}°</span>
          <div class="rng"><i style="left:${(l - lo) / span * 100}%;right:${100 - (x.temperature - lo) / span * 100}%"></i></div><span class="hi">${Math.round(x.temperature)}°</span>
          ${x.precipitation_probability ? `<span class="pp">${x.precipitation_probability}%</span>` : ''}</div>`; }).join('')}</div>` : ''}
    </ha-card>`;
    R.querySelector('[data-more]').addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: c.entity }, bubbles: true, composed: true })));
  }
  _unused() { return [OFF, ic]; }
}
const LABELS = { entity: 'Weather', hours: 'Hours to show', days: 'Days to show', show_hourly: 'Show hourly', show_daily: 'Show daily', value_size: 'Temperature now (default 40)' };
K.makeEditor(EDITOR_TAG, { labels: LABELS, defaults: DEFAULTS, schema: () => [
  { name: 'entity', selector: { entity: { filter: { domain: 'weather' } } } },
  { type: 'grid', name: '', schema: [{ name: 'show_hourly', selector: { boolean: {} } }, { name: 'hours', selector: { number: { min: 4, max: 24, mode: 'box' } } }] },
  { type: 'grid', name: '', schema: [{ name: 'show_daily', selector: { boolean: {} } }, { name: 'days', selector: { number: { min: 2, max: 10, mode: 'box' } } }] },
  K.bgSchema(), K.sizeSchema([['value_size', 24, 64]])] });
if (!customElements.get(TAG)) customElements.define(TAG, window.OneStopGlass.wrap(OneStopWeatherCard));
console.info(`%c ONE STOP WEATHER %c ${VERSION} `, 'color:var(--os-text);background:#0369a1;font-weight:700', 'color:#0369a1;background:#fff');
})();

/*!
 * One Stop – Game card (Team Tracker)
 * Game day: countdown with logos, time, TV and records. Live: big score, period and clock, shots
 * and the last play. Final: the result. Hidden on days without a game.
 * Works with the Team Tracker integration (sensor.team_tracker_*), any sport it supports.
 */
(() => {
'use strict';
const K = window.OneStopHeaderAgendaKit; if (!K) return;
const { esc, ic, timeStr, dayKey } = K;
const VERSION = '1.0.0';
const TAG = 'one-stop-game-card';
const EDITOR_TAG = TAG + '-editor';
const DEFAULTS = { show_before_hours: 18, show_after_hours: 8, show_odds: false };
const SIZES = { ...K.BASE_SIZES, score_size: '--z-score', logo_size: '--z-logo' };
const CSS = `
.lab{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--os-sub)}
.lab .live{display:inline-flex;align-items:center;gap:6px;color:#f87171}.lab .live i{width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 10px #ef4444;animation:pl 1.4s infinite}
@keyframes pl{50%{opacity:.35}}
.lab .lg{margin-left:auto;width:22px;height:22px;object-fit:contain;opacity:.8}
.mu{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;margin-top:12px}
.tm{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;min-width:0}
.tm img{width:var(--z-logo,58px);height:var(--z-logo,58px);object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.35))}
.tm .n{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.tm .r{font-size:12.5px;color:var(--os-sub)}
.mid{text-align:center;min-width:96px}
.sc{font-size:var(--z-score,40px);font-weight:800;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1}
.sc b.win{color:var(--os-text)}.sc b.lose{color:color-mix(in srgb,var(--os-text) 45%,transparent)}.sc span{margin:0 6px;color:color-mix(in srgb,var(--os-text) 40%,transparent)}
.st{font-size:13px;color:var(--os-sub);margin-top:6px;font-weight:600}
.when{font-size:22px;font-weight:800}.cnt{font-size:13px;color:rgb(var(--ac));font-weight:700;margin-top:3px}
.facts{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:12px}.facts span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;padding:5px 10px;border-radius:10px;background:color-mix(in srgb,var(--os-text) 7%,transparent)}
.facts ha-icon{--mdc-icon-size:15px}
.shots{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;margin-top:12px;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums}
.shots .bar{display:flex;height:6px;border-radius:3px;overflow:hidden;background:color-mix(in srgb,var(--os-text) 8%,transparent);margin:0}.shots .bar i{display:block;height:100%}
.shots small{display:block;text-align:center;font-size:11px;color:var(--os-sub);font-weight:600;margin-top:4px;grid-column:1/-1;margin-top:-6px}
.lp{margin-top:10px;font-size:13px;color:var(--os-sub);text-align:center}
`;

class OneStopGameCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig(hass) { return { entity: Object.keys(hass?.states || {}).find(x => x.startsWith('sensor.team_tracker')) || '' }; }
  setConfig(c) { if (!c?.entity) throw new Error('Pick a Team Tracker sensor'); this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; if (this._hass) this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  connectedCallback() { clearInterval(this._iv); this._iv = setInterval(() => this._render(), 30000); }
  disconnectedCallback() { clearInterval(this._iv); }
  getCardSize() { return this._shown ? 4 : 0; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _visible(st, a, start) {
    if (this._cfg.always_show) return true;
    if (!start || isNaN(start)) return false;
    if (st === 'IN') return true;
    const now = Date.now();
    if (st === 'PRE') return dayKey(start) === dayKey(new Date()) || start - now < this._cfg.show_before_hours * 3600e3;
    if (st === 'POST') return now - start < (this._cfg.show_after_hours + 3) * 3600e3;
    return false;
  }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, s = this._hass.states[c.entity], a = s?.attributes || {}, st = s?.state;
    const start = a.date ? new Date(a.date) : null;
    const show = !!s && this._visible(st, a, start);
    const sig = JSON.stringify([show, st, a.team_score, a.opponent_score, a.clock, a.quarter, a.last_play, a.team_shots_on_target, a.opponent_shots_on_target, a.kickoff_in, Math.floor(Date.now() / 60e3)]);
    if (sig === this._sig) return; this._sig = sig;
    if (show !== this._shown) { this._shown = show; this.style.display = show ? '' : 'none'; this.dispatchEvent(new Event('card-visibility-changed', { bubbles: true, composed: true })); }
    if (!show) { R.innerHTML = ''; return; }
    const home = a.team_homeaway === 'home';
    const us = { name: c.short_names === false ? a.team_long_name : a.team_name, logo: a.team_logo, rec: a.team_record, score: a.team_score, shots: a.team_shots_on_target ?? a.team_total_shots, col: (a.team_colors || [])[1] || (a.team_colors || [])[0] || '#ff4c00', win: a.team_winner };
    const them = { name: c.short_names === false ? a.opponent_long_name : a.opponent_name, logo: a.opponent_logo, rec: a.opponent_record, score: a.opponent_score, shots: a.opponent_shots_on_target ?? a.opponent_total_shots, col: (a.opponent_colors || [])[0] || '#888', win: a.opponent_winner };
    const [left, right] = home ? [them, us] : [us, them];   // away team on the left, like a scoreboard
    const hex = h => { const m = String(h || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i); return m ? m.slice(1).map(x => parseInt(x, 16)).join(',') : '255,76,0'; };
    const ac = hex(us.col);
    const team = t => `<div class="tm">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : ''}<div class="n">${esc(t.name || '')}</div>${t.rec ? `<div class="r">${esc(t.rec)}</div>` : ''}</div>`;
    const per = q => { const n = +q; if (!n) return ''; if (a.sport === 'hockey') return n <= 3 ? ['1st', '2nd', '3rd'][n - 1] : n === 4 ? 'OT' : 'SO'; return 'Q' + n; };
    let mid, label, extra = '';
    if (st === 'PRE') {
      const today = dayKey(start) === dayKey(new Date());
      label = `<span>${today ? 'Game day' : 'Next game'}</span>`;
      mid = `<div class="when">${esc(timeStr(start))}</div><div class="cnt">${esc((a.kickoff_in || '').replace(/^in /, 'In '))}</div>`;
      extra = `<div class="facts">${!today ? `<span>${ic('calendar')}${esc(start.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }))}</span>` : ''}${a.tv_network ? `<span>${ic('television-classic')}${esc(a.tv_network)}</span>` : ''}${a.venue ? `<span>${ic('map-marker')}${esc(a.venue)}</span>` : ''}${c.show_odds && a.odds ? `<span>${ic('scale-balance')}${esc(a.odds)}</span>` : ''}</div>`;
    } else {
      const live = st === 'IN', L = +left.score || 0, Rr = +right.score || 0;
      label = live ? `<span class="live"><i></i>Live</span><span>${esc(per(a.quarter))}${a.clock ? ' · ' + esc(a.clock) : ''}</span>` : `<span>Final${+a.quarter > 3 && a.sport === 'hockey' ? '/' + per(a.quarter) : ''}</span>`;
      mid = `<div class="sc"><b class="${!live && L < Rr ? 'lose' : 'win'}">${L}</b><span>–</span><b class="${!live && Rr < L ? 'lose' : 'win'}">${Rr}</b></div>`
        + (!live ? `<div class="st" style="color:${us.win === true ? '#5ed68c' : us.win === false ? '#f87171' : 'var(--os-sub)'}">${us.win === true ? `${esc(us.name)} win` : us.win === false ? `${esc(us.name)} lose` : ''}</div>` : '');
      const ls = +left.shots, rs = +right.shots;
      if (Number.isFinite(ls) && Number.isFinite(rs) && ls + rs > 0) extra += `<div class="shots"><span>${ls}</span><div class="bar"><i style="width:${ls / (ls + rs) * 100}%;background:${esc(left.col)}"></i><i style="flex:1;background:${esc(right.col)}"></i></div><span>${rs}</span><small>Shots on goal</small></div>`;
      if (live && a.last_play) extra += `<div class="lp">${esc(a.last_play)}</div>`;
    }
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card style="--ac:${ac};${esc(K.style(c, SIZES))}--z-glow:radial-gradient(110% 70% at 100% 0%,rgba(${ac},${st === 'IN' ? .24 : .14}),transparent 60%);">
      <div class="lab">${label}${a.league_logo ? `<img class="lg" src="${esc(a.league_logo)}" alt="">` : ''}</div>
      <div class="mu" data-more>${team(left)}<div class="mid">${mid}</div>${team(right)}</div>${extra}</ha-card>`;
    R.querySelector('[data-more]').addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: c.entity }, bubbles: true, composed: true })));
  }
}
const LABELS = { entity: 'Team Tracker sensor', show_before_hours: 'Also show a game starting within (hours)', show_after_hours: 'Keep the final score up for (hours)', always_show: 'Always show (even with no game soon)', show_odds: 'Show betting odds', short_names: 'Short team names', score_size: 'Score (default 40)', logo_size: 'Logos (default 58)' };
K.makeEditor(EDITOR_TAG, { labels: LABELS, defaults: { ...DEFAULTS, short_names: true }, schema: () => [
  { name: 'entity', selector: { entity: { filter: { domain: 'sensor' } } } },
  { type: 'grid', name: '', schema: [{ name: 'show_before_hours', selector: { number: { min: 0, max: 72, mode: 'box', unit_of_measurement: 'h' } } }, { name: 'show_after_hours', selector: { number: { min: 0, max: 24, mode: 'box', unit_of_measurement: 'h' } } }] },
  { type: 'grid', name: '', schema: [{ name: 'always_show', selector: { boolean: {} } }, { name: 'show_odds', selector: { boolean: {} } }, { name: 'short_names', selector: { boolean: {} } }] },
  K.bgSchema(), K.sizeSchema([['score_size', 24, 64], ['logo_size', 36, 96]])] });
if (!customElements.get(TAG)) customElements.define(TAG, window.OneStopGlass.wrap(OneStopGameCard));
console.info(`%c ONE STOP GAME %c ${VERSION} `, 'color:var(--os-text);background:#ea580c;font-weight:700', 'color:#ea580c;background:#fff');
})();

/*!
 * One Stop – Dinner card (Mealie)
 * Tonight's dinner from the Mealie meal plan with its photo and times; tomorrow's underneath.
 * Nothing planned: says so and offers a button to the page where you plan (e.g. the Kitchen).
 */
(() => {
'use strict';
const K = window.OneStopHeaderAgendaKit; if (!K) return;
const { esc, ic } = K;
const VERSION = '1.0.0';
const TAG = 'one-stop-dinner-card';
const EDITOR_TAG = TAG + '-editor';
const DEFAULTS = { name: 'Dinner', meal_type: 'dinner', image_url: '', days_ahead: 6 };
const SIZES = { ...K.BASE_SIZES, photo_height: '--z-photo' };
const UUID = /^[0-9a-f-]{32,36}$/i;
const CSS = `
.pic{position:relative;margin:-14px -16px 12px;height:var(--z-photo,150px);background:#141820 center/cover no-repeat}
.pic:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 40%,rgba(20,24,30,.85))}
.pic .ov{position:absolute;left:16px;right:16px;bottom:12px;z-index:1}
.pic .k{font-size:12px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#fdba74}
.pic .nm{color:#fff;font-size:22px;font-weight:800;line-height:1.15;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.meta{display:flex;flex-wrap:wrap;gap:6px}.meta span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;padding:5px 10px;border-radius:10px;background:color-mix(in srgb,var(--os-text) 7%,transparent)}
.meta ha-icon{--mdc-icon-size:15px}
.nx{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13.5px;color:var(--os-sub)}.nx ha-icon{--mdc-icon-size:16px}
.go{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:9px 14px;border-radius:12px;background:rgba(251,146,60,.18);border:1px solid rgba(251,146,60,.4);font-weight:700;font-size:14px;cursor:pointer}
`;

class OneStopDinnerCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; if (this._hass) { this._load(true); this._render(); } }
  set hass(h) { const first = !this._hass; this._hass = h; if (first) this._load(); this._render(); }
  connectedCallback() { clearInterval(this._iv); this._iv = setInterval(() => this._load(), 10 * 60e3); }
  disconnectedCallback() { clearInterval(this._iv); }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _date(o = 0) { return new Intl.DateTimeFormat('en-CA', { timeZone: this._hass?.config?.time_zone || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + o * 864e5)); }
  async _entry() {
    if (this._cfg.config_entry_id) return this._cfg.config_entry_id; if (this._eid) return this._eid;
    const es = await this._hass.callWS({ type: 'config_entries/get', domain: 'mealie' }); this._eid = (es.find(e => e.state === 'loaded') || es[0])?.entry_id; return this._eid;
  }
  async _m(service, data) { const r = await this._hass.callWS({ type: 'call_service', domain: 'mealie', service, service_data: { config_entry_id: await this._entry(), ...data }, return_response: true }); return r.response; }
  async _load(force) {
    if (!this._hass || this._busy) return; const today = this._date();
    if (!force && this._for === today && Date.now() - (this._at || 0) < 5 * 60e3) return;
    this._busy = true;
    try {
      const plan = (await this._m('get_mealplan', { start_date: today, end_date: this._date(this._cfg.days_ahead) }))?.mealplan || [];
      const mine = plan.filter(e => (e.entry_type ?? e.entryType) === this._cfg.meal_type).sort((a, b) => String(a.mealplan_date).localeCompare(String(b.mealplan_date)));
      this._plan = mine; this._err = null; this._for = today; this._at = Date.now();
    } catch (e) { this._err = 'Couldn\'t reach Mealie'; this._at = Date.now(); }
    this._busy = false; this._sig = null; this._render();
  }
  _img(e) { const id = e?.recipe_id || e?.recipe?.recipe_id || e?.recipe?.id; return UUID.test(id || '') && this._cfg.image_url ? K.safeImage(this._cfg.image_url.replace('{id}', id)) : ''; }
  _title(e) { return e?.recipe?.name || e?.title || 'Dinner'; }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, today = this._date(), P = this._plan || [];
    const tonight = P.find(e => String(e.mealplan_date).slice(0, 10) === today), next = P.find(e => String(e.mealplan_date).slice(0, 10) > today);
    const sig = JSON.stringify([today, tonight && this._title(tonight), next && [this._title(next), next.mealplan_date], this._err, !!this._plan]); if (sig === this._sig) return; this._sig = sig;
    const r = tonight?.recipe || {}, img = this._img(tonight);
    const meta = [r.total_time ? ['clock-outline', r.total_time] : r.perform_time ? ['clock-outline', r.perform_time] : null, r.prep_time ? ['knife', 'Prep ' + r.prep_time] : null, Number(r.recipe_servings) > 0 ? ['account-group-outline', r.recipe_servings + ' servings'] : null].filter(Boolean);
    const nd = next ? new Date(String(next.mealplan_date).slice(0, 10) + 'T12:00') : null;
    const nxt = next ? `<div class="nx">${ic('arrow-right-circle-outline')}${esc(Math.round((nd - new Date(today + 'T12:00')) / 864e5) === 1 ? 'Tomorrow' : nd.toLocaleDateString([], { weekday: 'long' }))}: ${esc(this._title(next))}</div>` : '';
    let body;
    if (!this._plan && !this._err) body = `<div class="hd"><div class="ci">${ic('silverware-fork-knife')}</div><div class="tx"><div class="t">${esc(c.name)}</div><div class="s">Loading…</div></div><div></div></div>`;
    else if (tonight) body = `${img ? `<div class="pic" style="background-image:url('${esc(img)}')"><div class="ov"><div class="k">Tonight</div><div class="nm">${esc(this._title(tonight))}</div></div></div>`
        : `<div class="hd"><div class="ci">${ic('silverware-fork-knife')}</div><div class="tx"><div class="s">Tonight</div><div class="t">${esc(this._title(tonight))}</div></div><div></div></div>`}
      ${meta.length ? `<div class="meta" ${img ? '' : 'style="margin-top:10px"'}>${meta.map(([i, t]) => `<span>${ic(i)}${esc(t)}</span>`).join('')}</div>` : ''}${nxt}`;
    else body = `<div class="hd"><div class="ci">${ic('silverware-fork-knife')}</div><div class="tx"><div class="t">${esc(this._err ? this._err : 'No dinner planned')}</div><div class="s">${esc(this._err ? 'Try again in a bit' : 'Nothing on the meal plan for tonight')}</div></div><div></div></div>
      ${nxt}${c.plan_path ? `<span class="go" data-plan>${ic('calendar-plus')}Plan dinner</span>` : ''}`;
    const bare = tonight && img && !meta.length && !nxt;
    R.innerHTML = `<style>${K.CSS}${CSS}${bare ? '.pic{margin-bottom:-14px}' : ''}</style><ha-card style="--ac:251,146,60;${esc(K.style(c, SIZES))}${K.glow('251,146,60', !!tonight, c)}" ${c.plan_path ? 'data-open' : ''}>${body}</ha-card>`;
    if (c.plan_path) R.querySelector('ha-card').addEventListener('click', () => { K.go(c.plan_path); });
  }
}
const LABELS = { name: 'Name', meal_type: 'Meal', image_url: 'Photo address ({id} = recipe id)', plan_path: 'Tapping opens this page (e.g. /lovelace/areas-kitchen)', days_ahead: 'Look ahead for the next planned meal (days)', config_entry_id: 'Mealie connection (only if you have more than one)', photo_height: 'Photo height (default 150)' };
K.makeEditor(EDITOR_TAG, { labels: LABELS, defaults: DEFAULTS, schema: () => [
  { type: 'grid', name: '', schema: [{ name: 'name', selector: { text: {} } }, { name: 'meal_type', selector: { select: { mode: 'dropdown', options: ['breakfast', 'lunch', 'dinner', 'side', 'snack', 'dessert', 'drink'] } } }] },
  { name: 'plan_path', selector: { text: {} } }, { name: 'image_url', selector: { text: {} } },
  { type: 'grid', name: '', schema: [{ name: 'days_ahead', selector: { number: { min: 1, max: 14, mode: 'box' } } }, { name: 'config_entry_id', selector: { config_entry: { integration: 'mealie' } } }] },
  K.bgSchema(), K.sizeSchema([...K.BASE_SIZE_SCHEMA, ['photo_height', 100, 260]])] });
if (!customElements.get(TAG)) customElements.define(TAG, window.OneStopGlass.wrap(OneStopDinnerCard));
console.info(`%c ONE STOP DINNER %c ${VERSION} `, 'color:var(--os-text);background:#c2410c;font-weight:700', 'color:#c2410c;background:#fff');
})();

/*!
 * One Stop – Agenda card
 * Several calendars merged into one list for the next few days, colour-coded per calendar.
 * Today is always shown. Tap an event for details; "Show all" opens the full list in a pop-up.
 */
(() => {
'use strict';
const K = window.OneStopHeaderAgendaKit; if (!K) return;
const { esc, ic, col, timeStr, dayKey } = K;
const VERSION = '1.1.0';
const TAG = 'one-stop-agenda-card';
const EDITOR_TAG = TAG + '-editor';
const MAX_CALS = 12;
const DEFAULTS = { name: 'Coming up', days: 5, max_events: 8, event_style: 'filled', fill_strength: 55 };
const SIZES = { ...K.BASE_SIZES, event_size: '--z-row' };
const PALETTE = ['indigo', 'pink', 'green', 'orange', 'sky', 'purple', 'yellow', 'red', 'blue', 'amber'];
const CSS = `
.day{margin-top:12px}.day:first-of-type{margin-top:8px}
.dh{display:flex;align-items:baseline;gap:8px;font-size:13px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--os-sub);margin-bottom:4px}.dh small{font-weight:500;letter-spacing:0;text-transform:none;color:var(--os-sub)}
.ev{display:grid;grid-template-columns:4px minmax(0,1fr) auto;column-gap:10px;align-items:center;padding:7px 0;cursor:pointer}
.ev .bar{display:block;align-self:stretch;width:4px;min-height:36px;border-radius:2px;background:rgb(var(--c))}
.filled .ev{grid-template-columns:minmax(0,1fr) auto;margin:6px 0;padding:10px 12px;border-radius:14px;background:linear-gradient(90deg,rgba(var(--c),var(--fa,.55)),rgba(var(--c),calc(var(--fa,.55) * .55)));border:1px solid rgba(var(--c),.6)}
.filled .ev .bar{display:none}.filled .ev .w{color:color-mix(in srgb,var(--os-text) 82%,transparent)}.filled .ev .tm{color:var(--os-text);font-weight:650}
.filled .ev.now{box-shadow:0 0 0 2px rgba(var(--c),.9),0 0 18px rgba(var(--c),.45)}.filled .ev.now .tm{color:var(--os-text)}
.ev .n{font-size:var(--z-row,15.5px);font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ev .w{font-size:12.5px;color:var(--os-sub);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev .tm{font-size:13px;color:var(--os-sub);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.ev.now .tm{color:rgb(var(--c));font-weight:700}.ev.past{opacity:.5}
.none{font-size:14px;color:var(--os-sub);padding:4px 0}
.more{display:block;margin-top:10px;text-align:center;font-size:14px;font-weight:650;color:var(--os-sub);padding:8px;border-radius:12px;background:color-mix(in srgb,var(--os-text) 5%,transparent);cursor:pointer}
`;
const isAllDay = e => !(e.start?.dateTime || String(e.start).includes('T'));
const sOf = e => e.start?.dateTime || e.start?.date || e.start, eOf = e => e.end?.dateTime || e.end?.date || e.end;
const toDate = (v, ad) => ad ? new Date(String(v).slice(0, 10) + 'T00:00') : new Date(v);

class OneStopAgendaCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig(hass) { return { calendars: Object.keys(hass?.states || {}).filter(x => x.startsWith('calendar.')).slice(0, 3).map(entity => ({ entity })) }; }
  setConfig(c) { this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; this._ev = null; if (this._hass) this._load(); }
  set hass(h) { const first = !this._hass; this._hass = h; if (first) this._load(); this._render(); }
  connectedCallback() { clearInterval(this._iv); this._iv = setInterval(() => { this._load(); }, 10 * 60e3); clearInterval(this._iv2); this._iv2 = setInterval(() => { this._sig = null; this._render(); }, 60e3); }
  disconnectedCallback() { clearInterval(this._iv); clearInterval(this._iv2); }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _cals() { return (this._cfg.calendars || []).map((x, i) => typeof x === 'string' ? { entity: x, i } : { ...x, i }).filter(x => x.entity); }
  async _load() {
    if (!this._hass || this._busy) return; this._busy = true;
    const s = new Date(); s.setHours(0, 0, 0, 0); const e = new Date(s.getTime() + this._cfg.days * 864e5);
    const all = [];
    await Promise.all(this._cals().map(async cal => {
      try {
        const evs = await this._hass.callApi('GET', `calendars/${encodeURIComponent(cal.entity)}?start=${encodeURIComponent(s.toISOString())}&end=${encodeURIComponent(e.toISOString())}`);
        for (const ev of evs || []) { const ad = isAllDay(ev); all.push({ ...ev, cal, ad, s: toDate(sOf(ev), ad), e: toDate(eOf(ev), ad) }); }
      } catch (err) { /* skip calendars that fail */ }
    }));
    all.sort((a, b) => (a.s - b.s) || (b.ad - a.ad));
    this._ev = all; this._busy = false; this._sig = null; this._render();
  }
  _days() {
    const out = [], ev = this._ev || [], s = new Date(); s.setHours(0, 0, 0, 0);
    for (let d = 0; d < this._cfg.days; d++) {
      const ds = new Date(s.getTime() + d * 864e5), de = new Date(ds.getTime() + 864e5);
      const list = ev.filter(x => x.s < de && x.e > ds && !(x.ad && x.e <= ds));
      if (list.length || d === 0) out.push({ ds, list });
    }
    return out;
  }
  _color(cal) { return col(cal.color, col(PALETTE[cal.i % PALETTE.length])); }
  _calName(cal) { return cal.name || (this._hass.states[cal.entity]?.attributes?.friendly_name || cal.entity).replace(/^[\w.]+@[\w.]+\s*/, ''); }
  _row(x, now, ds) {
    const c = this._color(x.cal), cur = !x.ad && x.s <= now && x.e > now, past = !x.ad && x.e <= now;
    const multi = x.ad && (x.e - x.s) > 864e5;
    const t = x.ad ? (multi ? `Until ${new Date(x.e - 1).toLocaleDateString([], { weekday: 'short' })}` : 'All day') : cur ? 'Now' : (x.s < ds ? 'Until ' + timeStr(x.e) : timeStr(x.s));
    return `<div class="ev ${cur ? 'now' : ''} ${past ? 'past' : ''}" style="--c:${c}" data-ev="${this._ev.indexOf(x)}"><span class="bar"></span><div style="min-width:0"><div class="n">${esc(x.summary || 'Busy')}</div><div class="w">${esc(this._calName(x.cal))}${x.location ? ' · ' + esc(x.location) : ''}</div></div><div class="tm">${esc(t)}</div></div>`;
  }
  _dayLabel(ds) { const t = dayKey(new Date()), tm = dayKey(new Date(Date.now() + 864e5)), k = dayKey(ds); return k === t ? 'Today' : k === tm ? 'Tomorrow' : ds.toLocaleDateString([], { weekday: 'long' }); }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, days = this._days(), now = new Date();
    const sig = JSON.stringify([days.map(d => [d.ds.getTime(), d.list.map(x => [x.uid, x.summary, x.s.getTime()])]), !!this._ev, Math.floor(now / 60e3)]); if (sig === this._sig) return; this._sig = sig;
    let shown = 0, more = 0;
    const body = days.map(d => {
      const rows = []; for (const x of d.list) { if (shown < c.max_events) { rows.push(this._row(x, now, d.ds)); shown++; } else more++; }
      if (!rows.length && d.list.length) return '';
      return `<div class="day"><div class="dh">${esc(this._dayLabel(d.ds))}<small>${esc(d.ds.toLocaleDateString([], { month: 'short', day: 'numeric' }))}</small></div>${rows.length ? rows.join('') : '<div class="none">Nothing planned</div>'}</div>`;
    }).join('');
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card class="${c.event_style === 'bar' ? '' : 'filled'}" style="--ac:129,140,248;--fa:${(c.fill_strength ?? 55) / 100};${esc(K.style(c, SIZES))}">
      <div class="hd"><div class="ci">${ic(c.icon || 'mdi:calendar-month')}</div><div class="tx"><div class="t">${esc(c.name)}</div><div class="s">${this._ev ? esc(this._summary(days)) : 'Loading…'}</div></div><div></div></div>
      ${body}${more ? `<span class="more" data-all>Show all (${more} more)</span>` : ''}</ha-card>`;
    R.querySelectorAll('[data-ev]').forEach(el => el.addEventListener('click', () => this._detail(this._ev[+el.dataset.ev])));
    R.querySelector('[data-all]')?.addEventListener('click', () => this._all());
  }
  _summary(days) { const n = days[0]?.list.length || 0, nx = (this._ev || []).find(x => !x.ad && x.s > new Date()); return (n ? `${n} today` : 'Free today') + (nx ? ` · Next: ${nx.summary} ${dayKey(nx.s) === dayKey(new Date()) ? timeStr(nx.s) : this._dayLabel(nx.s)}` : ''); }
  _detail(x) {
    if (!x) return; const c = this._color(x.cal);
    const when = x.ad ? `${x.s.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · All day` : `${x.s.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · ${timeStr(x.s)} – ${timeStr(x.e)}`;
    K.sheet(x.summary || 'Event', 'mdi:calendar', `<div class="it"><span style="color:rgb(${c})">${ic('calendar-clock')}</span><div><div class="m">${esc(when)}</div><div class="w">${esc(this._calName(x.cal))}</div></div><span></span></div>
      ${x.location ? `<div class="it"><span>${ic('map-marker-outline')}</span><div><div class="m">${esc(x.location)}</div></div><span></span></div>` : ''}
      ${x.description ? `<div class="it"><span>${ic('text')}</span><div><div class="w" style="font-size:14px;color:var(--os-text);white-space:pre-wrap">${esc(x.description).slice(0, 1500)}</div></div><span></span></div>` : ''}`);
  }
  _all() {
    const now = new Date();
    const html = this._days().map(d => `<div class="grp">${esc(this._dayLabel(d.ds))} · ${esc(d.ds.toLocaleDateString([], { month: 'short', day: 'numeric' }))}</div>${d.list.length ? d.list.map(x => {
      const t = x.ad ? 'All day' : timeStr(x.s); return `<div class="it" data-ev="${this._ev.indexOf(x)}" style="cursor:pointer"><span style="color:rgb(${this._color(x.cal)})">${ic('circle')}</span><div><div class="m">${esc(x.summary || 'Busy')}</div><div class="w">${esc(this._calName(x.cal))}</div></div><div class="r">${esc(t)}</div></div>`; }).join('') : '<div class="empty" style="padding:8px 0">Nothing planned</div>'}`).join('');
    const sh = K.sheet(this._cfg.name, 'mdi:calendar-month', html);
    sh.body.querySelectorAll('[data-ev]').forEach(el => el.addEventListener('click', () => { sh.close(); this._detail(this._ev[+el.dataset.ev]); }));
    return now;
  }
}
const colorSel = { select: { mode: 'dropdown', options: Object.keys(K.COLORS).map(k => ({ value: k, label: k[0].toUpperCase() + k.slice(1) })) } };
class OneStopAgendaCardEditor extends HTMLElement {
  setConfig(c) { this._config = { ...c }; this._draw(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._draw(); }
  _flat() { const d = { ...DEFAULTS, ...this._config }; delete d.calendars; delete d.type; (this._config.calendars || []).forEach((x, i) => { const o = typeof x === 'string' ? { entity: x } : x; for (const [k, v] of Object.entries(o)) d[`k${i}_${k}`] = v; }); return d; }
  _unflat(v) { const out = { type: this._config.type || `custom:${TAG}` }, cals = [];
    for (const [k, x] of Object.entries(v)) { const m = k.match(/^k(\d+)_(\w+)$/); if (m) (cals[+m[1]] = cals[+m[1]] || {})[m[2]] = x; else if (x !== '' && x != null && !(k in DEFAULTS && DEFAULTS[k] === x)) out[k] = x; }
    out.calendars = cals.filter(x => x && x.entity).map(x => Object.fromEntries(Object.entries(x).filter(([, y]) => y !== '' && y != null))); return out; }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      const L = { event_style: 'Event look', fill_strength: 'Colour strength (default 55%)', name: 'Name', icon: 'Icon', days: 'Days to show', max_events: 'Most events on the card (rest in "Show all")', event_size: 'Event names (default 15.5)', title_size: 'Title (default 17)', subtitle_size: 'Caption (default 14)', icon_size: 'Round icon (default 44)' };
      this._form.computeLabel = s => L[s.name] ?? ({ entity: 'Calendar', name: 'Label (optional)', color: 'Colour' }[s.name.replace(/^k\d+_/, '')]) ?? ({ background_style: 'Style', background_top: 'Colour', background_bottom: 'Bottom colour (gradient)', background_image: 'Background picture (optional)', image_dim: 'Darken picture', border: 'Card outline', glow: 'Soft glow', glow_strength: 'Glow strength' }[s.name]) ?? s.name;
      this._form.addEventListener('value-changed', e => { this._config = this._unflat(e.detail.value); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); this._schema(); });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass; this._schema(); this._form.data = this._flat();
  }
  _schema() {
    const C = this._config.calendars || [], n = Math.min(MAX_CALS, C.length + 1), g = s => ({ type: 'grid', name: '', schema: s });
    this._form.schema = [
      g([{ name: 'name', selector: { text: {} } }, { name: 'icon', selector: { icon: {} } }]),
      g([{ name: 'days', selector: { number: { min: 1, max: 14, mode: 'box' } } }, { name: 'max_events', selector: { number: { min: 3, max: 30, mode: 'box' } } }]),
      g([{ name: 'event_style', selector: { select: { mode: 'dropdown', options: [{ value: 'filled', label: 'Full colour per event' }, { value: 'bar', label: 'Thin colour bar' }] } } }, { name: 'fill_strength', selector: { number: { min: 15, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } }]),
      { type: 'expandable', name: '', title: `Calendars (${C.length})`, icon: 'mdi:calendar-multiple', schema: Array.from({ length: n }, (_, i) => { const x = typeof C[i] === 'string' ? { entity: C[i] } : C[i]; return { type: 'expandable', name: '', title: x ? (x.name || this._hass.states[x.entity]?.attributes?.friendly_name || x.entity) : '+ Add calendar', icon: 'mdi:calendar', schema: [
        { name: `k${i}_entity`, selector: { entity: { filter: { domain: 'calendar' } } } }, g([{ name: `k${i}_name`, selector: { text: {} } }, { name: `k${i}_color`, selector: colorSel }])] }; }) },
      K.bgSchema(), K.sizeSchema([...K.BASE_SIZE_SCHEMA, ['event_size', 12, 22]])];
  }
}
K.register(TAG, OneStopAgendaCard, EDITOR_TAG, 'One Stop - Agenda', 'Your calendars merged into one colour-coded list for the next few days.');
if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, OneStopAgendaCardEditor);
console.info(`%c ONE STOP AGENDA %c ${VERSION} `, 'color:var(--os-text);background:#4338ca;font-weight:700', 'color:#4338ca;background:#fff');
})();
