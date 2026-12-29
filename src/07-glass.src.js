/*! One Stop — shared editor and shadow-root glass surfaces */
(() => {
  const fields = ['surface_preset', 'surface_rgb', 'surface_blur', 'surface_glow'];
  const select = (name, values) => ({
    name,
    selector: {
      select: {
        mode: 'dropdown',
        options: Object.entries(values).map(([value, label]) => ({ value, label })),
      },
    },
  });
  class Editor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.surfaceForm = document.createElement('ha-form');
    }
    setup(inner, scheduled) {
      this.inner = inner;
      this.keys = scheduled ? [...fields, 'show_routines'] : fields;
      this.shadowRoot.append(this.surfaceForm, inner);
      this.surfaceForm.computeLabel = (s) =>
        ({
          surface_preset: 'Glass preset',
          surface_rgb: 'Glass colour',
          surface_blur: 'Blur (px)',
          surface_glow: 'Active glow',
          show_routines: 'Show routines clock (admin)',
        })[s.name] || s.title;
      this.surfaceForm.addEventListener('value-changed', (e) => {
        e.stopPropagation();
        this.emit(this.original, this.pick(e.detail.value));
      });
      inner.addEventListener('config-changed', (e) => {
        e.stopPropagation();
        this.emit(e.detail.config, this.pick(this.original));
      });
      return this;
    }
    pick(c) {
      return Object.fromEntries(this.keys.filter((k) => c[k] != null && c[k] !== '').map((k) => [k, c[k]]));
    }
    emit(c, values) {
      const config = { ...c };
      for (const k of this.keys) delete config[k];
      Object.assign(config, values);
      this.original = config;
      this.refresh();
      this.dispatchEvent(
        new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }),
      );
    }
    set hass(h) {
      this.inner.hass = this.surfaceForm.hass = h;
    }
    setConfig(c) {
      this.original = c;
      const own = { ...c };
      for (const k of this.keys) delete own[k];
      this.inner.setConfig(own);
      this.refresh();
    }
    refresh() {
      const data = { surface_preset: 'auto', surface_glow: 'auto', ...this.pick(this.original) };
      this.surfaceForm.schema = [
        ...(this.keys.includes('show_routines')
          ? [{ name: 'show_routines', selector: { boolean: {} } }]
          : []),
        {
          name: '',
          type: 'expandable',
          flatten: true,
          title: 'Background',
          icon: 'mdi:palette-outline',
          schema: [
            select('surface_preset', {
              auto: 'Automatic · respect existing settings',
              clear: 'Clear frosted glass',
              dark: 'Darker frosted glass',
              light: 'Lighter frosted glass',
              custom: 'Custom colour',
              native: 'Original card style',
            }),
            ...(data.surface_preset === 'custom'
              ? [{ name: 'surface_rgb', selector: { color_rgb: {} } }]
              : []),
            { name: 'surface_blur', selector: { number: { min: 0, max: 36, step: 1, mode: 'slider' } } },
            select('surface_glow', {
              auto: 'Card default',
              subtle: 'Subtle',
              normal: 'Normal',
              strong: 'Strong',
              none: 'Off',
            }),
          ],
        },
      ];
      this.surfaceForm.data = data;
    }
  }
  if (!customElements.get('one-stop-surface-editor'))
    customElements.define('one-stop-surface-editor', Editor);
  function apply(el, c) {
    const root = el.shadowRoot;
    if (!root) return;
    const legacy =
      (c.background_style && c.background_style !== 'theme') ||
      (c.off_background && c.off_background !== 'theme') ||
      c.background ||
      c.lk_background;
    const preset = c.surface_preset || 'auto';
    if (!el._surfaceSheet) {
      el._surfaceSheet = new CSSStyleSheet();
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, el._surfaceSheet];
    }
    const sheet = el._surfaceSheet;
    if (
      preset === 'native' ||
      (preset === 'auto' &&
        legacy &&
        (!c.surface_glow || c.surface_glow === 'auto') &&
        c.surface_blur == null)
    ) {
      sheet.replaceSync('');
      return;
    }
    const rgb = c.surface_rgb,
      valid =
        Array.isArray(rgb) && rgb.length === 3 && rgb.every((n) => Number.isInteger(n) && n >= 0 && n <= 255);
    const clear =
      'color-mix(in srgb,var(--one-stop-glass-base,var(--ha-card-background,var(--card-background-color,Canvas))) 60%,transparent)';
    const bg =
      {
        dark: 'rgba(14,16,21,.5)',
        light: 'rgba(150,158,174,.30)',
        custom: valid ? `rgba(${rgb.join(',')},.55)` : clear,
      }[preset] || clear;
    const blur = Number.isFinite(c.surface_blur)
      ? `${Math.min(36, Math.max(0, c.surface_blur))}px`
      : 'var(--one-stop-glass-blur,18px)';
    const target = el.localName === 'one-stop-dropdown-card' ? '.pill' : 'ha-card';
    const active = ':is(.on,.open,.glow,.brand,.hot,.alarm,[data-active="true"])';
    const strength = { subtle: 10, normal: 22, strong: 38 }[c.surface_glow];
    sheet.replaceSync(`${target}{backdrop-filter:blur(${blur}) saturate(1.1)!important;-webkit-backdrop-filter:blur(${blur}) saturate(1.1)!important}
     ${target}${c.surface_glow === 'none' ? '' : `:not(${active})`}{background:var(--z-glow,none),${bg}!important}
     ${strength ? `${target}${active}{box-shadow:inset 0 0 48px color-mix(in srgb,var(--primary-color,teal) ${strength}%,transparent)!important}` : ''}`);
  }
  const wrap = (Base) =>
    class extends Base {
      static getConfigElement() {
        return document
          .createElement('one-stop-surface-editor')
          .setup(super.getConfigElement(), !!this.scheduleSupport);
      }
      setConfig(c) {
        this._surfaceConfig = c;
        const result = super.setConfig(c);
        apply(this, c);
        return result;
      }
      connectedCallback() {
        super.connectedCallback?.();
        if (!this._surfaceSheet && this._surfaceConfig) apply(this, this._surfaceConfig);
      }
    };
  window.OneStopGlass = { wrap, apply };
})();
