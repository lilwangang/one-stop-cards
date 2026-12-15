/*!
 * One Stop – Shortcuts card
 * A tidy grid of buttons that open your other pages (Lights, Climate, Security…).
 * Each button can show a live line under its name (e.g. "3 on" from a sensor).
 */
(() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, st = '') => `<ha-icon icon="${esc(String(n).includes(':') ? n : 'mdi:' + n)}"${st ? ` style="${st}"` : ''}></ha-icon>`;
const COLORS = { green: '94,214,140', orange: '251,146,60', red: '248,113,113', blue: '96,165,250', sky: '56,189,248', pink: '244,114,182', purple: '167,139,250', indigo: '129,140,248', yellow: '250,204,21', amber: '251,191,36', grey: '148,163,184' };
const col = (v, d) => Array.isArray(v) && v.length === 3 ? v.every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 255) ? v.join(',') : d : (Object.hasOwn(COLORS, v) ? COLORS[v] : d);
const KIT_CSS = `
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
  if (c.background_image) {
    try {
      const u = new URL(c.background_image, location.origin);
      const d = Math.max(0, Math.min(100, Number(c.image_dim ?? 55) || 0)) / 100;
      if (['http:', 'https:'].includes(u.protocol)) bg = `linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),url('${u.href.replace(/[\\']/g, ch => ch === "'" ? '%27' : '%5C')}') center/cover no-repeat${bg && st !== 'transparent' ? ',' + bg : ''}`;
    } catch { /* Invalid image: keep the configured background. */ }
  }
  if (bg) out += `--z-bg:${bg};`;
  if (c.border === false) out += '--z-border:none;';
  return out;
};
const bgSchema = () => ({ type: 'expandable', name: '', title: 'Background', icon: 'mdi:palette-outline', schema: [
  { name: 'background_style', selector: { select: { mode: 'dropdown', options: [{ value: 'default', label: 'Glass (default)' }, { value: 'solid', label: 'Solid colour' }, { value: 'gradient', label: 'Gradient' }, { value: 'glass', label: 'Frosted glass' }, { value: 'transparent', label: 'No background' }] } } },
  { type: 'grid', name: '', schema: [{ name: 'background_top', selector: { color_rgb: {} } }, { name: 'background_bottom', selector: { color_rgb: {} } }] },
  { name: 'background_image', selector: { text: {} } },
  { type: 'grid', name: '', schema: [{ name: 'image_dim', selector: { number: { min: 0, max: 90, mode: 'slider', unit_of_measurement: '%' } } }, { name: 'glow_strength', selector: { number: { min: 0, max: 50, mode: 'slider', unit_of_measurement: '%' } } }] },
  { type: 'grid', name: '', schema: [{ name: 'border', selector: { boolean: {} } }, { name: 'glow', selector: { boolean: {} } }] }] });
const sizeSchema = list => ({ type: 'expandable', name: '', title: 'Sizes', icon: 'mdi:format-size', schema: list.map(([name, min, max, unit = 'px']) => ({ name, selector: { number: { min, max, step: 0.5, mode: 'slider', unit_of_measurement: unit } } })) });
const register = (tag, cls, editorTag, name, description) => {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(c => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: true });
};

const K = {esc,ic,col,COLORS,CSS:KIT_CSS,style,bgSchema,sizeSchema,register};
const go = path => {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return;
  try {
    const url = new URL(path, location.href);
    if (url.origin !== location.origin) return;
    history.pushState(null, '', url.pathname + url.search + url.hash);
    window.dispatchEvent(new CustomEvent('location-changed', {detail:{replace:false}}));
  } catch { /* Ignore invalid dashboard paths. */ }
};

const VERSION = '1.2.0';
const TAG = 'one-stop-shortcuts-card';
const EDITOR_TAG = TAG + '-editor';
const MAX = 12;
const DEFAULTS = { columns: 3 };
const SIZES = { button_name_size: '--z-bname', button_icon_size: '--z-bicon' };
const CSS = `
ha-card{container-type:inline-size}
.grid{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:8px}
@container (min-width:640px){.grid{grid-template-columns:repeat(var(--colsw,6),minmax(0,1fr))}}
.sb{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:12px;border-radius:16px;background:color-mix(in srgb,var(--os-text) 5%,transparent);border:1px solid color-mix(in srgb,var(--os-text) 6%,transparent);cursor:pointer;min-width:0}
.sb:active{transform:scale(.96)}
.sb .i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(var(--c),.18);color:rgb(var(--c))}.sb .i ha-icon{--mdc-icon-size:var(--z-bicon,22px)}
.sb .n{font-size:var(--z-bname,14.5px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sb .v{font-size:12px;color:var(--os-sub);margin-top:-6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
`;

class OneStopShortcutsCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig() { return { buttons: [] }; }
  setConfig(c) { this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; if (this._hass) this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  getCardSize() { return 2 + Math.ceil((this._cfg?.buttons || []).length / 3); }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, B = (c.buttons || []).filter(b => b && (b.name || b.path));
    const vals = B.map(b => { const s = b.entity && this._hass.states[b.entity]; return s ? `${s.state}${s.attributes.unit_of_measurement ? ' ' + s.attributes.unit_of_measurement : ''}` : ''; });
    const sig = JSON.stringify([B, vals]); if (sig === this._sig) return; this._sig = sig;
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card style="--cols:${Math.min(6, Math.max(2, Math.trunc(Number(c.columns) || 3)))};--colsw:${Math.min(12, Math.max(2, Math.trunc(Number(c.columns_wide) || 6)))};${esc(K.style(c, SIZES))}--z-pad:12px;">
      ${B.length ? '' : '<p>Add a shortcut in the card editor.</p>'}<div class="grid">${B.map((b, i) => `<div class="sb" style="--c:${col(b.color, '96,165,250')}" data-i="${i}"><span class="i">${ic(b.icon || 'mdi:arrow-right')}</span><span class="n">${esc(b.name || '')}</span>${vals[i] ? `<span class="v">${esc(vals[i])}</span>` : ''}</div>`).join('')}</div></ha-card>`;
    R.querySelectorAll('[data-i]').forEach(el => el.addEventListener('click', () => { const b = B[+el.dataset.i]; if (b.path) { go(b.path); } else if (b.entity) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: b.entity }, bubbles: true, composed: true })); }));
  }
}
const colorSel = { select: { mode: 'dropdown', options: Object.keys(K.COLORS).map(k => ({ value: k, label: k[0].toUpperCase() + k.slice(1) })) } };
class OneStopShortcutsCardEditor extends HTMLElement {
  setConfig(c) { this._config = { ...c }; this._draw(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._draw(); }
  _flat() { const d = { ...DEFAULTS, ...this._config }; delete d.buttons; delete d.type; (this._config.buttons || []).forEach((x, i) => { for (const [k, v] of Object.entries(x)) d[`b${i}_${k}`] = v; }); return d; }
  _unflat(v) { const out = { type: this._config.type || `custom:${TAG}` }, B = [];
    for (const [k, x] of Object.entries(v)) { const m = k.match(/^b(\d+)_(\w+)$/); if (m) (B[+m[1]] = B[+m[1]] || {})[m[2]] = x; else if (x !== '' && x != null && !(k in DEFAULTS && DEFAULTS[k] === x)) out[k] = x; }
    out.buttons = B.filter(x => x && (x.name || x.path)).map(x => Object.fromEntries(Object.entries(x).filter(([, y]) => y !== '' && y != null))); return out; }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      const L = { columns_wide: 'Buttons per row on iPad/computer', columns: 'Buttons per row on phones', button_name_size: 'Button names (default 14.5)', button_icon_size: 'Button icons (default 22)' };
      this._form.computeLabel = s => L[s.name] ?? ({ name: 'Name', icon: 'Icon', color: 'Colour', path: 'Opens this page (e.g. /lovelace/lights)', entity: 'Show this value under the name (optional)' }[s.name.replace(/^b\d+_/, '')]) ?? ({ background_style: 'Style', background_top: 'Colour', background_bottom: 'Bottom colour (gradient)', background_image: 'Background picture (optional)', image_dim: 'Darken picture', border: 'Card outline', glow: 'Soft glow', glow_strength: 'Glow strength' }[s.name]) ?? s.name;
      this._form.addEventListener('value-changed', e => { this._config = this._unflat(e.detail.value); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); this._schema(); });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass; this._schema(); this._form.data = this._flat();
  }
  _schema() {
    const B = this._config.buttons || [], n = Math.min(MAX, B.length + 1), g = s => ({ type: 'grid', name: '', schema: s });
    this._form.schema = [
      g([{ name: 'columns', selector: { number: { min: 2, max: 6, mode: 'box' } } }, { name: 'columns_wide', selector: { number: { min: 2, max: 12, mode: 'box' } } }]),
      { type: 'expandable', name: '', title: `Buttons (${B.length})`, icon: 'mdi:gesture-tap-button', schema: Array.from({ length: n }, (_, i) => ({ type: 'expandable', name: '', title: B[i]?.name || '+ Add button', icon: B[i]?.icon || 'mdi:gesture-tap-button', schema: [
        g([{ name: `b${i}_name`, selector: { text: {} } }, { name: `b${i}_icon`, selector: { icon: {} } }]), g([{ name: `b${i}_color`, selector: colorSel }, { name: `b${i}_path`, selector: { text: {} } }]), { name: `b${i}_entity`, selector: { entity: {} } }] })) },
      K.bgSchema(), K.sizeSchema([['button_name_size', 11, 20], ['button_icon_size', 16, 32]])];
  }
}
K.register(TAG, OneStopShortcutsCard, EDITOR_TAG, 'One Stop - Shortcuts', 'A grid of buttons to your other pages, with optional live values.');
if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, OneStopShortcutsCardEditor);
console.info(`%c ONE STOP SHORTCUTS %c ${VERSION} `, 'color:var(--os-text);background:#475569;font-weight:700', 'color:#475569;background:#fff');
})();
