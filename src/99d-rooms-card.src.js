/*!
 * One Stop – Rooms card
 * Compact room tiles: name, temperature, how many lights are on. Tap a tile to open the room;
 * tap the bulb to switch that room's lights off (or on when they're all off).
 * Rooms come from Home Assistant areas – pick them, or leave empty for every area with lights.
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
const TAG = 'one-stop-rooms-card';
const EDITOR_TAG = TAG + '-editor';
const MAX_ROOMS = 16;
const DEFAULTS = { name: '', show_header: false, tile_width: 150 };
const SIZES = { room_name_size: '--z-rname', title_size: '--z-title' };
const CSS = `
.hd2{display:flex;align-items:center;gap:8px;margin:0 2px 10px;font-size:var(--z-title,17px);font-weight:700}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--tw,150px),1fr));gap:8px}
.rm{position:relative;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:color-mix(in srgb,var(--os-text) 5%,transparent);border:1px solid color-mix(in srgb,var(--os-text) 6%,transparent);cursor:pointer;min-width:0;overflow:hidden}
.rm.lit{background:radial-gradient(120% 90% at 100% 0%,rgba(251,191,36,.20),transparent 65%),color-mix(in srgb,var(--os-text) 5%,transparent);border-color:rgba(251,191,36,.28)}
.rm:active{transform:scale(.97)}
.rm .tp{display:flex;align-items:center;justify-content:space-between;gap:6px}
.rm .ri{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--c),.18);color:rgb(var(--c))}.rm .ri ha-icon{--mdc-icon-size:20px}
.rm .bulb{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--os-text) 7%,transparent);color:var(--os-sub)}
.rm .bulb ha-icon{--mdc-icon-size:20px}.rm.lit .bulb{background:rgba(251,191,36,.9);color:#2a1d00}
.rm .n{font-size:var(--z-rname,15.5px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rm .m{font-size:12.5px;color:var(--os-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-6px}
.rm .m b{color:#f59e0b;font-weight:650}
`;
const AREA_ICON = { bathroom: 'mdi:shower', bedroom: 'mdi:bed', kitchen: 'mdi:countertop', living_room: 'mdi:sofa', computer_room: 'mdi:desktop-classic', hallway: 'mdi:door-open', greenhouse: 'mdi:sprout', outside: 'mdi:outdoor-lamp', laundry_room: 'mdi:washing-machine', staircase: 'mdi:stairs', garage: 'mdi:garage', office: 'mdi:desk' };

class OneStopRoomsCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig() { return {}; }
  setConfig(c) { this._cfg = { ...DEFAULTS, ...c }; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this._sig = null; this._idx = null; if (this._hass) this._render(); }
  set hass(h) { if (this._hass && (h.entities !== this._hass.entities || h.devices !== this._hass.devices)) this._idx = null; this._hass = h; this._render(); }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 12 }; }
  _index() {
    if (this._idx) return this._idx;
    const h = this._hass, by = {};
    for (const [id, e] of Object.entries(h.entities || {})) {
      if (e.hidden || e.entity_category) continue;
      const area = e.area_id || h.devices?.[e.device_id]?.area_id; if (!area) continue;
      (by[area] = by[area] || []).push(id);
    }
    this._idx = by; return by;
  }
  _rooms() {
    const h = this._hass, idx = this._index(), list = (this._cfg.rooms || []).filter(r => r && r.area);
    const pick = list.length ? list : Object.keys(h.areas || {}).filter(a => (idx[a] || []).some(e => e.startsWith('light.'))).map(area => ({ area }));
    return pick.map(r => {
      const ents = idx[r.area] || [], lights = ents.filter(e => e.startsWith('light.') && h.states[e]);
      const on = lights.filter(e => h.states[e].state === 'on').length;
      const temps = ents.map(e => h.states[e]).filter(s => s && s.attributes.device_class === 'temperature' && s.entity_id.startsWith('sensor.') && Number.isFinite(parseFloat(s.state)));
      const unit = (r.temperature ? h.states[r.temperature] : temps[0])?.attributes.unit_of_measurement || '°';
      const matching = temps.filter(s => (s.attributes.unit_of_measurement || '°') === unit);
      const t = r.temperature ? parseFloat(h.states[r.temperature]?.state) : matching.length ? matching.reduce((a, s) => a + parseFloat(s.state), 0) / matching.length : NaN;
      const a = h.areas?.[r.area] || {};
      return { ...r, name: r.name || a.name || r.area, icon: r.icon || a.icon || AREA_ICON[r.area] || 'mdi:home-outline', lights, on, t, unit, color: col(r.color, '96,165,250') };
    });
  }
  _render() {
    const R = this.shadowRoot; if (!R || !this._hass || !this._cfg) return;
    const c = this._cfg, rooms = this._rooms();
    const sig = JSON.stringify(rooms.map(r => [r.area, r.name, r.icon, r.color, r.path, r.on, r.lights, r.unit, Math.round(r.t)])); if (sig === this._sig) return; this._sig = sig;
    R.innerHTML = `<style>${K.CSS}${CSS}</style><ha-card style="--tw:${+c.tile_width || 150}px;${esc(K.style(c, SIZES))}--z-pad:12px;">
      ${c.show_header && c.name ? `<div class="hd2">${ic(c.icon || 'mdi:home-floor-1')}${esc(c.name)}</div>` : ''}
      ${rooms.length ? '' : '<p>Choose rooms in the editor or assign lights to a Home Assistant area.</p>'}<div class="grid">${rooms.map((r, i) => `<div class="rm ${r.on ? 'lit' : ''}" style="--c:${r.color}" data-room="${i}">
        <div class="tp"><span class="ri">${ic(r.icon)}</span>${r.lights.length ? `<button class="bulb" data-bulb="${i}" aria-label="${esc(r.name)} lights">${ic(r.on ? 'lightbulb-on' : 'lightbulb-outline')}</button>` : ''}</div>
        <div class="n">${esc(r.name)}</div>
        <div class="m">${[Number.isFinite(r.t) ? `${Math.round(r.t)}${esc(r.unit)}` : '', r.lights.length ? (r.on ? `<b>${r.on} light${r.on > 1 ? 's' : ''} on</b>` : 'Lights off') : ''].filter(Boolean).join(' · ')}</div></div>`).join('')}</div><div role="status" data-status></div></ha-card>`;
    R.querySelectorAll('[data-room]').forEach(el => el.addEventListener('click', async e => {
      const r = rooms[+el.dataset.room];
      if (e.target.closest('[data-bulb]')) {
        e.stopPropagation();
        R.querySelector('[data-status]').textContent = '';
        try { await this._hass.callService('light', r.on ? 'turn_off' : 'turn_on', { entity_id: r.lights }); }
        catch { const status = R.querySelector('[data-status]'); if (status) status.textContent = `Could not control ${r.name} lights.`; }
        return;
      }
      const p = r.path || `/lovelace/areas-${r.area}`;
      go(p);
    }));
  }
}
const colorSel = { select: { mode: 'dropdown', options: Object.keys(K.COLORS).map(k => ({ value: k, label: k[0].toUpperCase() + k.slice(1) })) } };
class OneStopRoomsCardEditor extends HTMLElement {
  setConfig(c) { this._config = { ...c }; this._draw(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._draw(); }
  _flat() { const d = { ...DEFAULTS, ...this._config }; delete d.rooms; delete d.type; (this._config.rooms || []).forEach((x, i) => { for (const [k, v] of Object.entries(x)) d[`r${i}_${k}`] = v; }); return d; }
  _unflat(v) { const out = { type: this._config.type || `custom:${TAG}` }, rooms = [];
    for (const [k, x] of Object.entries(v)) { const m = k.match(/^r(\d+)_(\w+)$/); if (m) (rooms[+m[1]] = rooms[+m[1]] || {})[m[2]] = x; else if (x !== '' && x != null && !(k in DEFAULTS && DEFAULTS[k] === x)) out[k] = x; }
    const r = rooms.filter(x => x && x.area).map(x => Object.fromEntries(Object.entries(x).filter(([, y]) => y !== '' && y != null))); if (r.length) out.rooms = r; return out; }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      const L = { name: 'Heading', icon: 'Heading icon', show_header: 'Show heading', tile_width: 'Smallest tile width (default 150 – 2 per row on phones)', room_name_size: 'Room names (default 15.5)', title_size: 'Heading (default 17)' };
      this._form.computeLabel = s => L[s.name] ?? ({ area: 'Room (area)', name: 'Name (optional)', icon: 'Icon', color: 'Icon colour', path: 'Tapping opens (default /lovelace/areas-<area>)', temperature: 'Temperature sensor (optional, default: average in the room)' }[s.name.replace(/^r\d+_/, '')]) ?? ({ background_style: 'Style', background_top: 'Colour', background_bottom: 'Bottom colour (gradient)', background_image: 'Background picture (optional)', image_dim: 'Darken picture', border: 'Card outline', glow: 'Soft glow', glow_strength: 'Glow strength' }[s.name]) ?? s.name;
      this._form.addEventListener('value-changed', e => { this._config = this._unflat(e.detail.value); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); this._schema(); this._order(); });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass; this._schema(); this._form.data = this._flat(); this._order();
  }
  /* "Room order" list with move up / move down / remove, above the form */
  _order() {
    if (!this._ord) {
      this._ord = document.createElement('div');
      const st = document.createElement('style');
      st.textContent = `.osr-o{margin:0 0 16px;border:1px solid var(--divider-color,color-mix(in srgb,var(--os-text) 12%,transparent));border-radius:12px;overflow:hidden}
        .osr-o h4{margin:0;padding:10px 14px;font-size:14px;font-weight:600;background:var(--secondary-background-color,color-mix(in srgb,var(--os-text) 4%,transparent))}
        .osr-o p{margin:0;padding:4px 14px 8px;font-size:12.5px;color:var(--secondary-text-color)}
        .osr-r{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 14px;border-top:1px solid var(--divider-color,color-mix(in srgb,var(--os-text) 8%,transparent))}
        .osr-r ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color)}.osr-r .n{flex:1;font-size:14.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .osr-r button{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:var(--primary-text-color)}
        .osr-r button:hover{background:rgba(127,127,127,.15)}.osr-r button[disabled]{opacity:.25;pointer-events:none}.osr-r button ha-icon{--mdc-icon-size:20px;color:inherit}`;
      this.insertBefore(st, this.firstChild); this.insertBefore(this._ord, this._form);
    }
    let R = this._config.rooms || [];
    const auto = !R.length;
    if (auto) {   // show the automatic list so it can be ordered too
      const idx = {}; for (const [id, e] of Object.entries(this._hass.entities || {})) { const a = e.area_id || this._hass.devices?.[e.device_id]?.area_id; if (a && id.startsWith('light.')) idx[a] = 1; }
      R = Object.keys(this._hass.areas || {}).filter(a => idx[a]).map(area => ({ area }));
    }
    const nm = r => r.name || this._hass.areas?.[r.area]?.name || r.area;
    this._ord.innerHTML = `<div class="osr-o"><h4>Room order</h4><p>${auto ? 'Showing every room with lights. Moving one saves this list.' : 'Use the arrows to change the order on the card.'}</p>
      ${R.map((r, i) => `<div class="osr-r"><ha-icon icon="${esc(r.icon || this._hass.areas?.[r.area]?.icon || 'mdi:door')}"></ha-icon><span class="n">${esc(nm(r))}</span>
        <button data-mv="${i}:-1" ${i === 0 ? 'disabled' : ''} title="Move up"><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button data-mv="${i}:1" ${i === R.length - 1 ? 'disabled' : ''} title="Move down"><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button data-rm="${i}" title="Remove"><ha-icon icon="mdi:close"></ha-icon></button></div>`).join('')}</div>`;
    const commit = list => { this._config = { ...this._config, rooms: list }; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); this._schema(); this._form.data = this._flat(); this._order(); };
    this._ord.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => { const [i, d] = b.dataset.mv.split(':').map(Number), l = R.slice(), j = i + d; [l[i], l[j]] = [l[j], l[i]]; commit(l); }));
    this._ord.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { const l = R.slice(); l.splice(+b.dataset.rm, 1); commit(l); }));
  }
  _schema() {
    const C = this._config.rooms || [], n = Math.min(MAX_ROOMS, C.length + 1), g = s => ({ type: 'grid', name: '', schema: s });
    this._form.schema = [
      g([{ name: 'show_header', selector: { boolean: {} } }, { name: 'name', selector: { text: {} } }, { name: 'icon', selector: { icon: {} } }]),
      { name: 'tile_width', selector: { number: { min: 110, max: 260, mode: 'slider', unit_of_measurement: 'px' } } },
      { type: 'expandable', name: '', title: `Rooms (${C.length || 'all with lights'})`, icon: 'mdi:floor-plan', schema: Array.from({ length: n }, (_, i) => ({ type: 'expandable', name: '', title: C[i] ? (C[i].name || this._hass.areas?.[C[i].area]?.name || C[i].area) : '+ Add room', icon: C[i]?.icon || 'mdi:door', schema: [
        { name: `r${i}_area`, selector: { area: {} } }, g([{ name: `r${i}_name`, selector: { text: {} } }, { name: `r${i}_icon`, selector: { icon: {} } }]),
        g([{ name: `r${i}_color`, selector: colorSel }, { name: `r${i}_temperature`, selector: { entity: { filter: { domain: 'sensor', device_class: 'temperature' } } } }]), { name: `r${i}_path`, selector: { text: {} } }] })) },
      K.bgSchema(), K.sizeSchema([['room_name_size', 12, 22], ['title_size', 12, 28]])];
  }
}
K.register(TAG, OneStopRoomsCard, EDITOR_TAG, 'One Stop - Rooms', 'Compact room tiles with temperature, lights on and a quick lights button.');
if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, OneStopRoomsCardEditor);
console.info(`%c ONE STOP ROOMS %c ${VERSION} `, 'color:var(--os-text);background:#2563eb;font-weight:700', 'color:#2563eb;background:#fff');
})();
