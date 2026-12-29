/*! One Stop - Shade */
(() => {
  'use strict';
  const glassOptions = {
    off_background: 'Glass',
    off_custom_color: 'Glass colour',
    on_glow: 'Glow strength',
    glass_mode: 'Show glow',
    glass_rgb: 'Glow colour',
  };
  const select = (name, options) => ({
    name,
    selector: {
      select: {
        mode: 'dropdown',
        options: Object.entries(options).map(([value, label]) => ({ value, label })),
      },
    },
  });
  function background(c) {
    return {
      title: 'Card-specific effects',
      name: '',
      type: 'expandable',
      icon: 'mdi:palette-outline',
      schema: [
        select('off_background', {
          theme: 'Clear frosted glass',
          darker: 'Darker frosted glass',
          lighter: 'Lighter frosted glass',
          custom: 'Frosted glass in my own colour',
        }),
        ...(c.off_background === 'custom' ? [{ name: 'off_custom_color', selector: { color_rgb: {} } }] : []),
        select('glass_mode', { auto: 'When active', always: 'Always', never: 'Never' }),
        select('on_glow', { subtle: 'Subtle', normal: 'Normal', strong: 'Strong' }),
        { name: 'glass_rgb', selector: { color_rgb: {} } },
      ],
    };
  }
  const rgb = (v) =>
    Array.isArray(v) && v.length === 3 && v.every((n) => Number.isInteger(n) && n >= 0 && n < 256)
      ? v.join(',')
      : null;
  function paint(card, c) {
    const mode = c.glass_mode || 'auto',
      on = mode === 'always' || (mode === 'auto' && card.dataset.active === 'true');
    const tint = rgb(c.glass_rgb) || '255,166,76',
      bg = {
        theme:
          'var(--bubble-button-main-background-color,var(--bubble-main-background-color,var(--background-color-2,var(--ha-card-background,var(--card-background-color,var(--secondary-background-color))))))',
        darker: 'rgba(14,16,21,.50)',
        lighter: 'rgba(120,128,142,.30)',
        custom: rgb(c.off_custom_color)
          ? `rgba(${rgb(c.off_custom_color)},.55)`
          : 'var(--secondary-background-color)',
      }[c.off_background || 'theme'];
    const [a, b, line] = { subtle: [0.13, 0.06, 0.2], normal: [0.25, 0.12, 0.34], strong: [0.42, 0.24, 0.5] }[
      c.on_glow
    ] || [0.25, 0.12, 0.34];
    const layer = `linear-gradient(rgba(${tint},${a}),rgba(${tint},${b}))`;
    const props = {
      background: on
        ? `linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.035) 48%,rgba(255,255,255,.075)),${layer},rgba(28,28,28,.62)`
        : `linear-gradient(145deg,rgba(255,255,255,.08),rgba(255,255,255,.015)),${bg}`,
      border: `1px solid ${on ? `rgba(${tint},${line})` : 'rgba(255,255,255,.12)'}`,
      'backdrop-filter': on ? 'blur(12px) saturate(1.15)' : 'blur(18px) saturate(1.1)',
      'box-shadow': on
        ? 'inset 0 1px 0 rgba(255,255,255,.25),inset 0 -1px 0 rgba(255,255,255,.04),0 8px 24px rgba(0,0,0,.16)'
        : 'inset 0 1px 0 rgba(255,255,255,.05),0 10px 24px rgba(0,0,0,.10)',
    };
    for (const [k, v] of Object.entries(props)) card.style.setProperty(k, v, k === 'background' || k === 'backdrop-filter' ? '' : 'important');
  }

  const tag = 'one-stop-shade-card',
    esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const icon = (k) =>
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${{ closed: 'M2 3h20v3H2zM4 6v15M20 6v15M8 9h8M8 13h8M8 17h8M8 21h8', opened: 'M2 3h20v3H2zM4 6v15M20 6v15M8 10h8', pause: 'M7 5h2v14H7zM15 5h2v14h-2z', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', stop: 'M6 6h12v12H6z', back: 'M15 5l-7 7 7 7', shade: 'M3 4h18v3H3zM5 7v10h14V7M9 20h6M12 17v3M6 11h12' }[k]}" ${k === 'stop' ? 'fill="currentColor"' : ''}/></svg>`;
  class Editor extends HTMLElement {
    constructor() {
      super();
      this.f = document.createElement('ha-form');
      this.attachShadow({ mode: 'open' }).append(this.f);
      this.f.computeLabel = (s) =>
        ({
          ...glassOptions,
          temperature: 'Room temperature',
          humidity: 'Room humidity',
          name: 'Card name',
          entities: 'Shades',
          title_size: 'Heading',
          label_size: 'Shade name and position',
          icon_size: 'Shade icon',
          slider_layout: 'Slider layout',
          presets: 'Show 25%, 50% and 75% presets',
        })[s.name] || s.name;
      this.fields = [
        select('slider_layout', { group: 'All shades + dropdown', individual: 'Individual shades only' }),
        { name: 'temperature', selector: { entity: { domain: 'sensor', device_class: 'temperature' } } },
        { name: 'humidity', selector: { entity: { domain: 'sensor', device_class: 'humidity' } } },
        { name: 'name', selector: { text: {} } },
        { name: 'entities', selector: { entity: { domain: 'cover', multiple: true } } },
        { name: 'presets', selector: { boolean: {} } },
        {
          type: 'expandable',
          name: '',
          title: 'Sizes',
          schema: ['title_size', 'label_size', 'icon_size'].map((name, i) => ({
            name,
            selector: { number: { min: 12, max: i === 2 ? 36 : 26, mode: 'slider' } },
          })),
        },
      ];
      this.f.addEventListener('value-changed', (e) =>
        this.dispatchEvent(
          new CustomEvent('config-changed', {
            bubbles: true,
            composed: true,
            detail: { config: { ...e.detail.value, type: this.config.type } },
          }),
        ),
      );
    }
    set hass(h) {
      this.f.hass = h;
    }
    setConfig(c) {
      this.config = c;
      this.f.schema = [...this.fields, background(c)];
      this.f.data = {
        off_background: 'theme',
        glass_mode: 'auto',
        on_glow: 'normal',
        slider_layout: 'group',
        presets: true,
        title_size: 20,
        label_size: 16,
        icon_size: 26,
        ...c,
      };
    }
  }
  class Shade extends HTMLElement {
  static scheduleSupport = true;
    static getConfigElement() {
      return document.createElement(tag + '-editor');
    }
    static getStubConfig(h) {
      return {
        entities: Object.keys(h?.states || {})
          .filter(
            (id) =>
              id.startsWith('cover.') &&
              ['shade', 'blind', 'curtain'].includes(h.states[id].attributes.device_class),
          )
          .slice(0, 1),
      };
    }
    getGridOptions() {
      return { columns: 12 };
    }
    getCardSize() {
      return 5;
    }
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
    setConfig(c) {
      if (c.entities != null && !Array.isArray(c.entities)) throw new Error('Choose a list of shades');
      if (this.c?.slider_layout !== c.slider_layout) this.expanded = false;
      this.c = c;
      this.drag = false;
      this.error = '';
      this.ids = [
        ...new Set((c.entities || []).filter((id) => typeof id === 'string' && /^cover\.\w+$/.test(id))),
      ];
      this.selected = this.ids.length === 1 ? 0 : null;
      this.draw();
    }
    set hass(h) {
      this.h = h;
      this.draw();
    }
    draw() {
      if (!this.h || !this.c || this.drag) return;
      const c = this.c,
        rows = this.ids.map((id, i) => {
          const s = this.h.states[id],
            a = s?.attributes || {},
            ok = s && !['unknown', 'unavailable'].includes(s.state);
          return {
            i,
            id,
            name: esc(a.friendly_name || id),
            p:
              ok && Number.isFinite(a.current_position)
                ? Math.max(0, Math.min(100, a.current_position))
                : null,
            bits: ok ? a.supported_features || 0 : 0,
            state: s?.state,
          };
        }),
        single = this.selected != null,
        list = single ? [rows[this.selected]] : rows;
      const position = list.filter((x) => x.p != null),
        total = position.length ? Math.round(position.reduce((v, x) => v + x.p, 0) / position.length) : null;
      const master = {
        i: -1,
        id: 'all',
        p: total,
        name: 'All shades',
        bits: list.some((x) => x.bits & 4) ? 4 : 0,
      };
      const temp = this.h.states[c.temperature]?.state,
        rh = this.h.states[c.humidity]?.state;
      const individual = !single && c.slider_layout === 'individual';
      const tracks = single || individual ? list : [master, ...(this.expanded ? rows : [])];
      const sig = JSON.stringify([temp, rh, this.expanded, rows, this.selected, c, this.error]);
      if (this.sig === sig) return;
      this.sig = sig;
      const action = (key, bit, name, targets = list) =>
        targets.some((x) => x.bits & bit)
          ? `<button data-act="${bit}" data-index="${targets === list ? '' : targets[0].i}" aria-label="${name}">${icon(key)}</button>`
          : '';
      const line = (x) =>
        `<section><div class="track" style="--p:${Number(x.p) || 0}%"><button class="name" data-pick="${x.i}" ${single || individual ? 'disabled' : ''}>${x.i === -1 ? icon('shade') : ''}${single ? 'Position' : x.name}</button><b>${x.p == null ? (x.state === 'unavailable' ? 'Offline' : '—') : x.p + '%'}</b>${x.bits & 4 ? `<input data-shade="${x.id}" type="range" min="0" max="100" value="${Number(x.p) || 0}" aria-label="${x.name}"><div class="hold" data-hold-slide aria-valuetext="${Number(x.p) || 0}%"></div>` : ''}</div>${single || x.i === -1 ? '' : action('stop', 8, 'Stop ' + x.name, [x])}</section>`;
      const cardName = String(c.name ?? '').trim();
      const heading = single && (rows.length > 1 || !cardName) ? list[0].name : esc(cardName || 'Shades');
      const focused = this.shadowRoot.activeElement?.dataset?.shade;
      this.shadowRoot.innerHTML = `<style>:host{display:block}ha-card{display:block;border-radius:22px;padding:16px;color:var(--primary-text-color);font:600 ${+c.label_size || 16}px var(--primary-font-family,system-ui);user-select:none}header,section,footer,.track,nav{display:flex;align-items:center;gap:8px}section,footer,nav{margin-top:12px}button,.symbol{box-sizing:border-box;background:color-mix(in srgb,currentColor 9%,transparent);color:inherit;border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:14px;min-width:44px;height:46px;display:grid;place-items:center;font:inherit;cursor:pointer}button:active{transform:scale(.96)}.symbol{color:rgb(${rgb(c.glass_rgb) || '255,191,116'});cursor:default}.symbol svg{width:${+c.icon_size || 26}px;height:auto}header div{flex:1;font-size:${+c.title_size || 20}px;overflow-wrap:anywhere}small{display:block;font-size:14px;font-weight:500;opacity:.84;margin-top:2px}.track{flex:1;min-width:0;position:relative;min-height:52px;justify-content:space-between;border-radius:15px;background:linear-gradient(90deg,rgba(${rgb(c.glass_rgb) || '255,158,60'},.57) var(--p),rgba(160,160,160,.22) var(--p));padding:0 14px}.name{padding:0;background:none;border:none;text-align:left;overflow-wrap:anywhere;display:block;height:auto;min-width:0}input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;touch-action:pan-y;cursor:ew-resize;pointer-events:none}.hold{position:absolute;inset:0;z-index:2;touch-action:pan-y;cursor:ew-resize}.track:focus-within{outline:2px solid currentColor}footer button,nav button{flex:1}footer button{height:42px;font-size:15px}nav button{display:flex;justify-content:center;gap:5px;font-size:14px}em{font-style:normal;font-size:30px}header button{border:0}p{margin-bottom:0}ha-card{padding:14px;border-radius:24px}header button.room{display:block;padding:0;text-align:left;background:none;height:auto;font-size:inherit;font-weight:650;letter-spacing:-.4px}header .room small{text-align:left}header small{font-size:14px;letter-spacing:0;font-weight:400}.room svg{width:17px;height:17px;vertical-align:middle;opacity:.75}.climate{text-align:right;font-size:18px;font-weight:650}nav button{height:64px;flex-direction:column;gap:4px;font-weight:650;border-radius:13px}nav svg{width:26px;height:26px}nav,footer,section{margin-top:9px;gap:7px}footer button{height:44px;border-radius:13px;box-shadow:0 2px 4px #0002}.track{border-radius:24px;min-height:44px;overflow:hidden;background:#ffffff12;border:1px solid #ffffff21;isolation:isolate;text-shadow:0 1px 2px #0005}.track:before{content:'';position:absolute;inset:0 auto 0 0;width:var(--p);border-radius:inherit;background:rgba(${rgb(c.glass_rgb) || '255,185,91'},.58);z-index:-1}.name{display:flex;align-items:center;gap:8px;color:inherit;text-shadow:inherit;font-weight:650;opacity:1}.name svg{width:21px}.track b{font-weight:650}section>button{height:44px}section>button svg{width:19px}aside{border-top:1px solid #ffffff28;margin-top:13px;padding-top:3px}button{-webkit-tap-highlight-color:transparent}nav button,footer button{box-shadow:inset 0 1px 0 #ffffff18,0 2px 4px #0001}</style><ha-card data-active="${list.some((x) => x.p > 0 || x.state === 'open' || x.state === 'opening')}"><header>${single && rows.length > 1 ? `<button data-back aria-label="Back to room">${icon('back')}</button>` : ''}<div><button class="room" ${single || individual ? 'disabled' : `data-expand aria-expanded="${!!this.expanded}"`}>${heading} ${single || individual ? '' : icon(this.expanded ? 'up' : 'down')}<small>${total == null ? '—' : total + '% open'}</small></button></div><span class="climate">${Number.isFinite(+temp) ? esc(temp) + '°' : ''}<small>${Number.isFinite(+rh) ? esc(rh) + '% RH' : ''}</small></span></header><nav>${action('closed', 2, 'Close')}${action('pause', 8, 'Stop')}${action('opened', 1, 'Open')}</nav>${!list.length ? 'Choose shades in the editor' : individual ? tracks.map(line).join('') : line(tracks[0])}${c.presets !== false && list.length && list.every((x) => x.bits & 4) ? `<footer>${[25, 50, 75].map((p) => `<button data-p="${p}">${p}%</button>`).join('')}</footer>` : ''}${!single && !individual && this.expanded ? `<aside>${rows.map(line).join('')}</aside>` : ''}${this.error ? `<p role="alert">${esc(this.error)}</p>` : ''}</ha-card>`;
      const call = async (bit, targets, p) => {
        const ids = targets.filter((x) => x.bits & bit).map((x) => x.id);
        if (!ids.length) return;
        this.error = '';
        try {
          await this.h.callService(
            'cover',
            { 1: 'open_cover', 2: 'close_cover', 4: 'set_cover_position', 8: 'stop_cover' }[bit],
            { entity_id: ids, ...(bit === 4 ? { position: p } : {}) },
          );
        } catch (e) {
          this.error = e?.message || String(e);
        }
        if (!this.drag) {
          this.sig = null;
          this.draw();
        }
      };
      const root = this.shadowRoot;
      paint(root.querySelector('ha-card'), c);
      window.OneStopRoutines.clock(root.querySelector('header'), this, true);
      root.querySelectorAll('nav button').forEach((b) => b.append(b.getAttribute('aria-label')));
      root.querySelector('ha-card').onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const d = b.dataset;
        if ('expand' in d || d.pick === '-1') {
          this.expanded = !this.expanded;
          this.draw();
          return;
        }
        if (d.act) call(+d.act, d.index === '' ? list : [rows[+d.index]]);
        else if (d.p) call(4, list, +d.p);
        else {
          this.selected = d.pick == null ? null : +d.pick;
          this.draw();
        }
      };
      root.querySelectorAll('section').forEach((row, j) => {
        const i = row.querySelector('input');
        if (!i) return;
        const x = tracks[j];
        if (focused === x.id) i.focus({ preventScroll: true });
        const ov = row.querySelector('[data-hold-slide]');
        let moved = false;
        i.oninput = () => {
          moved = true;
          i.parentElement.style.setProperty('--p', i.value + '%');
          row.querySelector('b').textContent = i.value + '%';
          if (single || x.i === -1) root.querySelector('small').textContent = i.value + '% open';
          if (ov) ov.setAttribute('aria-valuetext', i.value + '%');
        };
        i.onchange = () => {
          this.drag = false;
          call(4, x.i === -1 ? list : [x], +i.value);
        };
        const cancel = () => {
          this.drag = false;
          this.sig = null;
          this.draw();
        };
        i.onpointercancel = cancel;
        if (ov) {
          ov.onpointerdown = () => {
            this.drag = true;
            moved = false;
          };
          ov.onpointermove = (e) => {
            if (!this.drag) return;
            const r = ov.getBoundingClientRect();
            i.value = Math.round(
              Math.max(0, Math.min(100, ((e.clientX - r.left) / Math.max(1, r.width)) * 100)),
            );
            i.oninput();
          };
          ov.onpointerup = () => {
            if (!this.drag) return;
            if (moved) this._noPick = performance.now() + 400;
            i.onchange();
          };
          ov.onpointercancel = cancel;
          ov.onclick = (e) => {
            e.stopPropagation();
            if (!individual && !single && !this.drag && !moved && performance.now() > (this._noPick || 0)) {
              if (x.i === -1) this.expanded = !this.expanded;
              else this.selected = x.i;
              this.draw();
            }
            moved = false;
          };
        }
      });
    }
  }
  if (!customElements.get(tag + '-editor')) customElements.define(tag + '-editor', Editor);
  if (customElements.get(tag)) return;
  customElements.define(tag, window.OneStopGlass.wrap(Shade));
  (window.customCards ??= []).push({
    type: tag,
    name: 'One Stop - Shade',
    description: 'Room and individual shade controls',
  });
})();
