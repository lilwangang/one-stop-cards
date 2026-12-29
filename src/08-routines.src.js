(() => {
  const sheet = 'one-stop-routines';
  if (customElements.get(sheet)) return;
  const esc = (v) =>
    String(v)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const same = (a, b) =>
    a === b ||
    !!(
      a &&
      b &&
      typeof a === 'object' &&
      typeof b === 'object' &&
      Array.isArray(a) === Array.isArray(b) &&
      Object.keys(a).length === Object.keys(b).length &&
      Object.keys(a).every((k) => Object.hasOwn(b, k) && same(a[k], b[k]))
    );
  class Warning extends Error {}
  function check(v, msg = 'Routine changed. Close and reopen to refresh.') {
    if (!v) throw new Warning(msg);
  }
  const path = (id) => 'config/automation/config/' + id;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  function inventory(card) {
    const h = card._hass;
    if (card._cfg.shade)
      return [...new Set(card._cfg.entities || [])]
        .filter((k) => /^cover\.\w+$/.test(k) && h.states[k])
        .map((k) => [
          esc(h.states[k].attributes.friendly_name || k),
          k,
          'blinds-horizontal',
          false,
          false,
          h.states[k].attributes.supported_features || 0,
        ]);
    return [...new Set(card._members || [])]
      .filter((k) => /^(light|switch)\.\w+$/.test(k) && !/_segment_\d+$/.test(k) && h.states[k])
      .map((k) => {
        let a = h.states[k].attributes,
          m = k.startsWith('light.') ? a.supported_color_modes || [] : [];
        return [
          esc(a.friendly_name || k),
          k,
          'lightbulb-outline',
          m.some((v) => !['onoff', 'unknown'].includes(v)),
          m.some((v) => ['xy', 'hs', 'rgb', 'rgbw', 'rgbww'].includes(v)),
          !!(a.supported_features & 32),
        ];
      });
  }
  function valid(x) {
    return (
      [0, 5, 15, 30].includes(x.fade) &&
      Array.isArray(x.ids) &&
      x.ids.length &&
      new Set(x.ids).size === x.ids.length &&
      Array.isArray(x.days) &&
      x.days.length &&
      x.days.every((t) => sets['Every day'].includes(t)) &&
      ['Sunrise', 'Sunset', 'Time'].includes(x.when) &&
      typeof x.time === 'string' &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time) &&
      ['Turn on', 'Turn off'].includes(x.power) &&
      [0, 5, 15, 30, 60].includes(x.minutes) &&
      [10, 30, 70, 100].includes(x.level) &&
      ['Keep', ...Object.keys(palette)].includes(x.color)
    );
  }

  const sets = {
    'Every day': ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    Weekdays: ['mon', 'tue', 'wed', 'thu', 'fri'],
    Weekends: ['sat', 'sun'],
  };
  const palette = {
    Warm: [255, 179, 107],
    White: [255, 255, 255],
    Blue: [91, 156, 255],
    Pink: [255, 107, 169],
  };
  const icon = (i) => `<ha-icon aria-hidden="true" icon="mdi:${i}"></ha-icon>`;
  const btn = (a, label, on = false, i = '', cl = '') =>
    `<button type="button" class="${cl}" data-a="${a}" aria-label="${label}" ${on ? 'aria-pressed="true"' : ''}>${i ? icon(i) : ''}<span>${label}</span>${on ? icon('check') : ''}</button>`;
  const css = `dialog{--ink:var(--primary-text-color,CanvasText);--t:color-mix(in srgb,var(--ink) 7%,transparent);--gold:#ffb855;color:var(--ink);background:color-mix(in srgb,var(--primary-background-color,Canvas) 92%,transparent);backdrop-filter:blur(32px);-webkit-backdrop-filter:blur(32px);font:500 16px/1.4 var(--primary-font-family,system-ui);border:1px solid var(--t);border-radius:28px;box-sizing:border-box;width:min(460px,calc(100% - 16px));max-width:none;max-height:92dvh;margin:auto auto max(10px,env(safe-area-inset-bottom));padding:18px;box-shadow:0 10px 60px #0004}dialog::backdrop{background:#05091073;backdrop-filter:blur(5px)}header,footer,button,.group{display:flex;align-items:center;gap:8px}header{justify-content:space-between;font-size:14px}header b{display:flex;gap:8px;align-items:center}header ha-icon,.row ha-icon:first-child{color:color-mix(in srgb,var(--gold) 75%,var(--ink))}h2{font-size:24px;letter-spacing:-.7px;margin:14px 0}button,input{font:inherit;color:inherit;cursor:pointer;border:0;border-radius:15px;min-height:48px;background:var(--t);padding:9px 12px;box-sizing:border-box}button{justify-content:center;font-size:15px;font-weight:600;flex:1;min-width:0}button[aria-pressed]{background:color-mix(in srgb,var(--gold) 17%,transparent);box-shadow:inset 0 0 0 1.5px var(--gold)}button[aria-pressed]:not(.row) ha-icon:last-child{display:none}.row{justify-content:flex-start;width:100%;padding:14px;margin:8px 0;gap:14px;font-size:17px}.row span{flex:1;text-align:left}.primary{background:var(--gold);color:#271a08;min-height:52px;font-size:17px;flex:2}button:disabled{opacity:.4}button:focus-visible,input:focus-visible{outline:3px solid var(--primary-color)}.close{flex:none;width:44px;min-height:44px;border-radius:100%;font-size:22px}footer{margin-top:20px}small{display:block;font-size:14px;line-height:1.45;opacity:.85;margin:10px 0}h3{font-size:15px;margin:20px 0 8px}.group{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}.group button{padding:7px 3px;font-size:14px;flex-direction:column;gap:5px;height:100%}.group ha-icon{--mdc-icon-size:26px}.group span{overflow-wrap:anywhere}input{display:block;width:100%;text-align:center;font-size:24px;margin-top:10px}p{font-size:19px;line-height:1.55;margin:10px 0 18px;text-wrap:pretty}.colour span:before{content:'';display:block;width:22px;height:22px;border-radius:50%;margin:3px auto 6px;background:var(--sw)}.dots{display:flex;gap:5px;margin:8px 0 18px}.dots i{height:4px;flex:1;border-radius:6px;background:var(--t)}.dots .lit{background:var(--gold)}article{border-top:1px solid var(--t);padding:10px 0}article p{font-size:16px}.danger{color:var(--error-color)}.days{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:8px}dialog{--gold:#ffc171;--edge:color-mix(in srgb,var(--ink) 14%,transparent);background:color-mix(in srgb,var(--primary-background-color,Canvas) 68%,transparent);backdrop-filter:blur(38px) saturate(150%);-webkit-backdrop-filter:blur(38px) saturate(150%);border:1px solid var(--edge);width:100%;margin:auto auto 0;border-radius:28px 28px 0 0;padding:18px 20px max(24px,env(safe-area-inset-bottom));overscroll-behavior:contain}dialog::backdrop{background:#08112255}header{font-size:16px}header b{font-weight:650}ha-icon,.group ha-icon{--mdc-icon-size:29px}h2{font-size:27px;margin:10px 0 18px}h2:focus{outline:none}.entry{display:flex;width:100%;text-align:left;gap:11px;background:none;padding:15px 0;border-radius:0;border-bottom:1px solid var(--edge);font-size:16px;font-weight:700}.entry span{flex:1;min-width:0;overflow-wrap:anywhere}.entry small{font-weight:500;margin:3px 0 0;opacity:.94;line-height:1.35}.entry em{font:600 13px var(--primary-font-family,system-ui)}.entry em:before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:currentColor;margin-right:5px}.entry em.active:before{background:#27be88}.entry ha-icon:first-child{color:color-mix(in srgb,var(--gold) 72%,var(--ink))}.entry ha-icon:last-child{--mdc-icon-size:19px}.create{width:100%;margin-bottom:8px}.notice{font-size:13px;font-weight:550;margin:8px 0 0}.entry:hover{background:var(--t)}@media(min-width:700px){dialog{width:648px;margin:auto;border-radius:28px;padding:26px 32px}.entry{gap:17px;padding:15px 6px}.entry small{font-size:15px}.create{width:auto;padding:0 24px}.days{grid-template-columns:repeat(7,1fr)}}.field{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0;font-size:15px}.field input{width:128px;font-size:18px;margin:0}.field input[type=time]{width:162px}.field input[type=color]{padding:5px}article b{overflow-wrap:anywhere}footer button{padding:7px} `;
  const solar = (t) => {
    const k = t?.trigger ?? t?.platform;
    return k === 'sun.sunrise' || k === 'sun.sunset'
      ? k.slice(4)
      : k === 'sun' && ['sunrise', 'sunset'].includes(t.event)
        ? t.event
        : null;
  };
  const pool = new WeakMap();
  const fixed = (t) =>
      (t.trigger ?? t.platform) === 'time' &&
      typeof t.at === 'string' &&
      /^([01]\d|2[0-3]):[0-5]\d(:00)?$/.test(t.at),
    trigs = (c) => [].concat(c.triggers ?? c.trigger),
    acts = (c) => [].concat(c.actions ?? c.action);
  class Sheet extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML =
        `<style>${css}</style><dialog aria-label="Lighting routines"></dialog>`;
      this.d = this.shadowRoot.querySelector('dialog');
      this.d.onclose = () => this.remove();
      this.d.onclick = (e) => {
        const b = e.target.closest('button');
        if (b) this.act(b.dataset.a);
      };
      this.d.oninput = (e) => {
        if (e.target.type === 'time') {
          if (this.step === 6) return;
          this.x.time = e.target.value;
          this.d.querySelector('[data-a=next]').disabled = !this.ready();
        }
      };
    }
    async open(card) {
      this.card = card;
      this.area = card._cfg.area;
      this.room = esc(card._title());
      this.shade = card._cfg.shade;
      this.d.setAttribute('aria-label', this.shade ? 'Shade routines' : 'Lighting routines');
      this.user = this.h.user.id;
      this.lights = inventory(card);
      this.idPrefix = this.shade ? 'osc_cover_' : 'osc_light_';
      this.d.showModal();
      this.d.oncancel = (e) => {
        if (this.busy) e.preventDefault();
      };
      if (!this.h.user?.is_admin) return this.d.close();
      await this.load();
    }
    get h() {
      return this.card._hass;
    }
    async run(fn) {
      if (this.busy) return;
      this.busy = true;
      this.d.innerHTML = '<p role="status">One moment…</p>';
      try {
        check(this.h.user?.is_admin, 'An administrator can manage lighting routines.');
        await fn();
      } catch (e) {
        this.d.innerHTML = `<p role="alert">${esc(e instanceof Warning ? e.message : 'Could not confirm the change. Reopen and check before trying again.')}</p>${btn('close', 'Close')}`;
      } finally {
        this.busy = false;
      }
    }
    states() {
      return Object.values(this.h.states).filter((s) => s.entity_id.startsWith('automation.'));
    }
    async read(st) {
      const h = this.h,
        key = st.entity_id + ':' + st.attributes.id;
      let cache = pool.get(h.connection);
      if (!cache || cache.user !== h.user.id) {
        cache = { user: h.user.id, map: new Map() };
        pool.set(h.connection, cache);
      }
      let item = cache.map.get(key);
      if (!item || item.until < Date.now()) {
        item = {
          until: Date.now() + 15000,
          p: h.callWS({ type: 'automation/config', entity_id: st.entity_id }).then((r) => r.config),
        };
        cache.map.set(key, item);
        setTimeout(() => {
          if (cache.map.get(key) === item) cache.map.delete(key);
        }, 15000);
      }
      try {
        return structuredClone(await item.p);
      } catch (e) {
        cache.map.delete(key);
        return h.callApi('GET', path(st.attributes.id));
      }
    }
    async discover(states) {
      const shade = this.shade;
      const h = this.h,
        arr = (x) => (x == null ? [] : [].concat(x)),
        ids = new Set([...this.lights.map((l) => l[1]), ...arr(this.card._cfg.master_lights)]);
      const reg = new Map(
          Object.values(h.entities || {})
            .filter((e) => e.id)
            .map((e) => [e.id, e.entity_id]),
        ),
        devices = new Set([...ids].map((k) => h.entities?.[k]?.device_id).filter(Boolean));
      function hit(k, seen = new Set()) {
        if (typeof k !== 'string' || seen.has(k)) return false;
        seen.add(k);
        const e = h.entities?.[k];
        return ids.has(k) || arr(h.states[k]?.attributes?.entity_id).some((x) => hit(x, seen));
      }
      function match(a) {
        if (!a || typeof a !== 'object') return false;
        if (Array.isArray(a)) return a.some(match);
        const svc = a.action || a.service || `${a.domain}.${a.type}`,
          t = a.target || a.data || a;
        if (
          shade
            ? /^cover\.(open_cover|close_cover|set_cover_position|toggle|stop_cover)$/.test(svc)
            : /^(light|homeassistant|switch|scene)\.(turn_on|turn_off|toggle|apply)$/.test(svc)
        ) {
          if (
            [...arr(t.entity_id), ...Object.keys(a.data?.entities || {})].some(
              (k) => hit(reg.get(k) || k) || (k === 'all' && svc.startsWith('light.')),
            )
          )
            return true;
          if (
            arr(t.device_id).some((k) => devices.has(k)) ||
            [...ids].some((k) => {
              const e = h.entities?.[k],
                area = e?.area_id || h.devices?.[e?.device_id]?.area_id;
              return (
                area && (arr(t.area_id).includes(area) || arr(t.floor_id).includes(h.areas?.[area]?.floor_id))
              );
            })
          )
            return true;
        }
        return ['choose', 'sequence', 'default', 'then', 'else', 'parallel', 'repeat'].some((k) =>
          match(a[k]),
        );
      }
      this.other = [];
      this.partial = false;
      const q = states.filter((st) => !this.rows.some((r) => r.entity === st.entity_id));
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (q.length && this.d.open) {
            const st = q.shift(),
              id = st.attributes.id;
            try {
              if (!/^[\w-]+$/.test(id || '')) throw Error();
              const c = await this.read(st);
              if (!c || String(c.id) !== String(id)) throw Error();
              if (!match(c.actions ?? c.action)) continue;
              if (this.managed(c, st)) continue;
              const ts = arr(c.triggers ?? c.trigger),
                clock = (t) => !!solar(t) || ['time', 'time_pattern'].includes(t?.trigger ?? t?.platform);
              if (!ts.some(clock)) continue;
              if (this.collect(c, st, match, ts)) continue;
              if (!ts.every(clock)) continue;
              const times = ts.map((t) => this.label(t));
              this.other.push({
                c,
                st,
                match,
                id,
                name: c.alias || st.attributes.friendly_name || st.entity_id,
                state: st.state,
                times: [...new Set(times)],
              });
            } catch {
              this.partial = true;
            }
          }
        }),
      );
      this.other.sort(
        (a, b) => b.times.length - a.times.length || String(a.name).localeCompare(String(b.name)),
      );
    }
    async load() {
      this.step = 0;
      this.rows = [];
      this.slots = [];
      this.other = [];
      this.loading = true;
      this.render();
      try {
        this.pending = this.discover(this.states());
        await this.pending;
      } catch {
        this.partial = true;
      } finally {
        this.loading = false;
        if (this.isConnected && this.d.open && !this.step) this.render();
      }
    }
    managed(raw, st) {
      if (!new RegExp('^' + this.idPrefix + '[a-f0-9]{24}$').test(raw.id)) return false;
      try {
        const data = JSON.parse(raw.description),
          x = { ...data.x, ids: data.x.ids.map((k) => this.lights.findIndex((l) => l[1] === k)) };
        if (!same(raw, { id: raw.id, ...this.body(x, raw.alias) })) return false;
        this.rows.push({ raw, x, entity: st.entity_id, state: st.state });
        return true;
      } catch {
        return false;
      }
    }
    collect(c, st, match, ts) {
      const actions = [].concat(c.actions ?? c.action ?? []),
        choose = actions.length === 1 ? actions[0]?.choose : null;
      let count = 0;
      for (const [i, t] of ts.entries()) {
        if (!solar(t) && !fixed(t)) continue;
        let branch = -1,
          seq = actions;
        if (Array.isArray(choose)) {
          if (typeof t.id !== 'string' || !t.id || ts.filter((v) => v.id === t.id).length !== 1) continue;
          const hits = choose.filter((b) =>
            []
              .concat(b.conditions || [])
              .some((v) => v.condition === 'trigger' && v.enabled !== false && same([].concat(v.id), [t.id])),
          );
          if (hits.length !== 1) continue;
          branch = choose.indexOf(hits[0]);
          seq = hits[0].sequence;
        } else if (!ts.every((v) => solar(v) || fixed(v))) continue;
        if (!Array.isArray(seq) || !seq.length || !seq.every((a) => this.local(a) && match(a))) continue;
        if (
          (t.enabled != null && typeof t.enabled !== 'boolean') ||
          (t.weekday && (!Array.isArray(t.weekday) || !t.weekday.every((k) => sets['Every day'].includes(k))))
        )
          continue;
        this.slots.push({
          c,
          st,
          i,
          b: true,
          branch,
          title: esc(c.alias || st.attributes.friendly_name || st.entity_id),
        });
        count++;
      }
      return count;
    }
    local(a) {
      const ids = [].concat(a.target?.entity_id || []);
      return (
        ids.length &&
        Object.keys(a.target).length === 1 &&
        !a.data_template &&
        !a.data?.entity_id &&
        ids.every((k) => this.lights.some((l) => l[1] === k)) &&
        /^(light\.(turn_on|turn_off)|switch\.(turn_on|turn_off)|cover\.(open_cover|close_cover|set_cover_position))$/.test(
          a.action ?? a.service,
        )
      );
    }
    label(t) {
      return fixed(t)
        ? `${+t.at.slice(0, 2) % 12 || 12}:${t.at.slice(3, 5)} ${+t.at.slice(0, 2) < 12 ? 'AM' : 'PM'}`
        : solar(t)
          ? (solar(t) === 'sunrise' ? 'Sunrise' : 'Sunset') +
            (t.offset ? ' ' + esc(typeof t.offset === 'object' ? JSON.stringify(t.offset) : t.offset) : '')
          : 'Timed schedule';
    }

    entry(key, title, sub, state, ico) {
      return `<button class="entry" data-a="${key}">${icon(ico)}<span>${title}<small>${sub}</small></span><em class="${state === 'on' ? 'active' : ''}">${state === 'on' ? 'Active' : state === 'off' ? 'Paused' : esc(state)}</em>${icon('chevron-right')}</button>`;
    }
    list() {
      if (!this.lights.length) return '<p>No matching devices on this card.</p>';
      return (
        btn('new', 'New routine', false, 'plus', 'primary create') +
        this.rows
          .map((r, i) => this.entry('mine:' + i, this.say(r.x), 'One Stop', r.state, 'pencil-outline'))
          .join('') +
        (this.loading
          ? '<small data-loading role="status">Checking existing routines…</small>'
          : this.slots
              .map(({ c, i, st, title }, n) => {
                let t = trigs(c)[i],
                  days =
                    Object.keys(sets).find((k) => same(sets[k], t.weekday || sets['Every day'])) ||
                    t.weekday.join(', ');
                return this.entry(
                  'slot:' + n,
                  this.label(t) + ' · ' + esc(days),
                  title,
                  t.enabled === false ? 'off' : st.state,
                  t.at ? 'clock-outline' : 'weather-sunset',
                );
              })
              .join('') +
            this.other
              .map((r, i) =>
                this.entry(
                  'info:' + i,
                  esc(r.name),
                  r.times.join(' · ') || 'Timed schedule',
                  r.state,
                  'lightning-bolt-outline',
                ),
              )
              .join('')) +
        (this.partial ? '<small>Some routines could not be checked.</small>' : '')
      );
    }
    async validate({ triggers, conditions = [], actions }) {
      const v = await this.h.callWS({ type: 'validate_config', triggers, conditions, actions });
      check(
        ['triggers', 'conditions', 'actions'].every((k) => v[k]?.valid),
        'Could not validate this change. Nothing saved.',
      );
    }

    startEdit(row) {
      this.selected = row;
      this.original = row.c;
      this.draft = structuredClone(row.c);
      this.step = 6;
      this.message = '';
    }
    fields() {
      const { i, b, match } = this.selected,
        c = this.draft,
        fields = (this.fields4 = []);
      let out = '';
      const field = (key, label, value, set, min = 0, max = 100, type = 'number') => {
        const j = fields.push({ key, label, value, set }) - 1;
        return `<label class="field">${esc(label)}<input data-index="${j}" data-field="${key}" aria-label="${esc(label)}" type="${type}" ${type === 'number' ? `min="${min}" max="${max}" step="1"` : ''} value="${esc(value)}" placeholder="Keep"></label>`;
      };
      if (b) {
        const t = trigs(c)[i];
        out += `<h3>${esc(this.selected.st.attributes.friendly_name)}</h3>`;
        if (fixed(t)) {
          out += field('time', 'Start time', t.at.slice(0, 5), (v) => (t.at = v + ':00'), 0, 0, 'time');
          out +=
            '<div class="days">' +
            sets['Every day']
              .map((k) =>
                btn(
                  'weekday:' + k,
                  k.slice(0, 1).toUpperCase() + k.slice(1),
                  !t.weekday || t.weekday.includes(k),
                ),
              )
              .join('') +
            '</div>';
        } else {
          out += `<p>${this.label(t)}</p>`;
          if (
            typeof t.offset === 'undefined' ||
            (typeof t.offset === 'string' && /^[+-]?\d\d:[0-5]\d:00$/.test(t.offset))
          ) {
            const [h, m] = (t.offset || '00:00:00').replace(/^[+-]/, '').split(':');
            out += field(
              'offset',
              'Minutes after sun event (negative for before)',
              (Number(h) * 60 + Number(m)) * (t.offset?.startsWith('-') ? -1 : 1),
              (v) =>
                (t.offset =
                  (v < 0 ? '-' : '') +
                  String(Math.floor(Math.abs(v) / 60)).padStart(2, '0') +
                  ':' +
                  String(Math.abs(v) % 60).padStart(2, '0') +
                  ':00'),
              -1439,
              1439,
            );
          }
        }
        out += btn(
          'enable',
          t.enabled === false ? 'Paused' : 'Enabled',
          t.enabled !== false,
          'clock-outline',
          'row',
        );
      } else return `<h3>${esc(this.selected.name)}</h3><p>${this.selected.times.join(' · ')}</p>`;
      const seq = this.selected.branch < 0 ? acts(c) : acts(c)[0].choose[this.selected.branch].sequence;
      for (const a of seq) {
        const key = a.action ? 'action' : 'service',
          target = this.lights
            .filter((l) => [].concat(a.target.entity_id).includes(l[1]))
            .map((l) => l[0])
            .join(', ');
        const first = fields.length;
        let html = '',
          data = a.data || {};
        if (typeof data !== 'object' || Array.isArray(data)) continue;

        if (
          this.shade &&
          ['cover.open_cover', 'cover.close_cover', 'cover.set_cover_position'].includes(a[key]) &&
          Object.keys(data).every((k) => k === 'position')
        ) {
          const pos =
            a[key] === 'cover.open_cover' ? 100 : a[key] === 'cover.close_cover' ? 0 : data.position;
          if (Number.isInteger(pos))
            html += field('position', 'Open (%)', pos, (v) => {
              a[key] =
                v === 100 ? 'cover.open_cover' : v === 0 ? 'cover.close_cover' : 'cover.set_cover_position';
              a.data = v === 100 || v === 0 ? {} : { position: v };
            });
        }
        if (
          a[key] === 'light.turn_on' &&
          !Object.keys(data).some((k) =>
            ['brightness', 'brightness_step', 'brightness_step_pct', 'profile'].includes(k),
          ) &&
          (data.brightness_pct === undefined || Number.isInteger(data.brightness_pct))
        ) {
          html += field(
            'brightness',
            'Brightness (%)',
            data.brightness_pct ?? '',
            (v) => ((a.data ??= {}).brightness_pct = v),
            1,
          );
          if (
            Array.isArray(data.rgb_color) &&
            data.rgb_color.length === 3 &&
            data.rgb_color.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
          )
            html += field(
              'colour',
              'Colour',
              '#' + data.rgb_color.map((n) => n.toString(16).padStart(2, '0')).join(''),
              (v) =>
                (data.rgb_color = v
                  .slice(1)
                  .match(/../g)
                  .map((k) => parseInt(k, 16))),
              0,
              0,
              'color',
            );
        }
        if (['light.turn_on', 'light.turn_off'].includes(a[key]) && Number.isInteger(data.transition))
          html += field('fade', 'Fade (seconds)', data.transition, (v) => (data.transition = v), 0, 3600);
        if (html) out += `<article>${target}${html}</article>`;
      }
      return out;
    }

    editPanel() {
      const back = btn('cancel', 'Cancel');
      if (this.step === 7)
        return `<p>${this.changes.map(esc).join('<br>')}</p><small>This changes the automation. Action edits affect every trigger sharing those actions. Conditions stay as they are.</small><footer>${btn('revise', 'Back')}${btn('apply', 'Save changes', false, '', 'primary')}</footer>`;
      const body = this.fields();
      return (
        body +
        `<small role="status">${esc(this.message || (!this.fields4.length && !this.selected.b ? 'No safe room-specific edits for this rule.' : 'Other actions and conditions stay as they are.'))}</small><footer>${back}${this.fields4.length || this.selected.b ? btn('review4', 'Review changes', false, '', 'primary') : ''}</footer>`
      );
    }
    sync4() {
      for (const input of this.d.querySelectorAll('[data-index]')) {
        const f = this.fields4[input.dataset.index];
        if (!input.checkValidity() || (!input.value && f.value !== '')) {
          input.focus();
          this.d.querySelector('[role=status]').textContent = 'Check the highlighted value.';
          return false;
        }
        if (input.value !== String(f.value))
          f.set(input.type === 'number' ? Number(input.value) : input.value);
      }
      return true;
    }
    review4() {
      if (!this.sync4()) return;
      this.changes = [];
      const after = this.draft;
      this.draft = this.original;
      this.fields();
      const old = this.fields4;
      this.draft = after;
      this.fields();
      this.fields4.forEach((f, i) => {
        if (old[i]?.value !== f.value)
          this.changes.push(`${f.context || ''} ${f.label}: ${old[i]?.value || 'Keep'} → ${f.value}`);
      });
      if (this.selected.b) {
        const i = this.selected.i,
          t = trigs(after)[i],
          u = trigs(this.original)[i];
        if (!same(t.weekday, u.weekday)) this.changes.push('Days: ' + t.weekday.join(', '));
        if (t.enabled !== u.enabled) this.changes.push(t.enabled ? 'Enable schedule' : 'Pause schedule');
      }
      if (!this.changes.length) {
        this.d.querySelector('[role=status]').textContent = 'Make a change first.';
        return;
      }
      this.step = 7;
      this.render();
    }
    async apply() {
      check(this.step === 7 && this.changes.length);
      const { id, ...next } = this.draft;
      await this.validate({
        triggers: trigs(next),
        conditions: [].concat(next.conditions ?? next.condition ?? []),
        actions: acts(next),
      });
      const st = this.selected.st;
      return this.write('save', { entity: st.entity_id, state: st.state, raw: this.original }, id, next);
    }
    async fresh(id) {
      try {
        return await this.h.callApi('GET', path(id));
      } catch (e) {
        if (e.status_code === 404) return null;
        throw e;
      }
    }
    body(x, alias) {
      return {
        alias,
        description: JSON.stringify({
          owner: 'One Stop Routines',
          kind: this.shade ? 'cover' : 'light',
          x: { ...x, ids: x.ids.map((i) => this.lights[i][1]) },
        }),
        mode: 'single',
        ...this.build(x),
      };
    }
    async commit(op, index) {
      await this.pending;
      const old = this.rows[index];
      check(old || (op === 'save' && index === -1));
      const id =
        old?.raw.id ||
        this.idPrefix +
          Array.from(crypto.getRandomValues(new Uint8Array(12)), (v) => v.toString(16).padStart(2, '0')).join(
            '',
          );
      let next;
      if (op === 'save') {
        next = this.body(this.x, old?.raw.alias || `One Stop · ${this.card._title()} · ${id.slice(-5)}`);
        await this.validate(next);
      }
      return this.write(op, old, id, next);
    }
    async live() {
      return (await this.h.callApi('GET', 'states')).filter((s) => s.entity_id.startsWith('automation.'));
    }
    async write(op, old, id, next) {
      check(typeof id === 'string' && /^[\w-]+$/.test(id));
      check(same(await this.fresh(id), old?.raw ?? null));
      const states = await this.live();
      const current = states.find((s) => s.attributes.id === id);
      if (old) {
        check(
          current?.entity_id === old.entity &&
            current.state === old.state &&
            ['on', 'off'].includes(old.state),
        );
        check(current.attributes.current === 0, 'Wait for this routine to finish.');
      } else check(!current);
      check(
        this.h.user.is_admin &&
          this.user === this.h.user.id &&
          this.card.isConnected &&
          this.d.open &&
          same(inventory(this.card), this.lights),
      );
      pool.delete(this.h.connection);
      if (op === 'toggle') {
        await this.h.callService('automation', old.state === 'on' ? 'turn_off' : 'turn_on', {
          entity_id: old.entity,
          ...(old.state === 'on' ? { stop_actions: false } : {}),
        });
      } else {
        check(
          !states.some((s) => s.attributes.current > 0),
          'An automation is running. Wait for it to finish before saving or deleting.',
        );
        if (op === 'save') await this.h.callApi('POST', path(id), next);
        else {
          check(op === 'delete' && old);
          await this.h.callApi('DELETE', path(id));
        }
      }
      const expected = op === 'delete' ? null : op === 'toggle' ? old.raw : { id, ...next };
      const caution = 'Change not confirmed. Reopen and check before retrying.';
      check(same(await this.fresh(id), expected), caution);
      const want = op === 'toggle' ? (old.state === 'on' ? 'off' : 'on') : old?.state || 'on';
      for (let i = 0; i < 12; i++) {
        const s = (await this.live()).find((s) => s.attributes.id === id);
        if (op === 'delete' ? !s : s?.state === want) {
          pool.delete(this.h.connection);
          await this.load();
          return;
        }
        await delay(250);
      }
      throw new Warning(caution);
    }

    detail() {
      const back = btn('cancel', 'Back');
      if (this.step === 6 || this.step === 7) return this.editPanel();

      let i = this.index;
      return `<p>${this.say(this.rows[i].x)}</p><div class="group">${btn('edit:' + i, 'Edit')}${btn('toggle:' + i, this.rows[i].state === 'off' ? 'Resume' : 'Pause')}${btn('remove:' + i, 'Remove')}</div><footer>${back}</footer>`;
    }

    build(x) {
      const lights = this.lights;
      check(
        valid({ ...x, level: this.shade ? 70 : x.level }) &&
          (this.shade ? [0, 25, 50, 75, 100].includes(x.level) : valid(x)) &&
          x.ids.every((i) => Number.isInteger(i) && lights[i]),
      );
      const triggers = [
        x.when === 'Time'
          ? { trigger: 'time', at: x.time + ':00' }
          : { trigger: 'sun', event: x.when.toLowerCase() },
      ];
      const conditions = x.days.length === 7 ? [] : [{ condition: 'time', weekday: x.days }];
      const actions = [];
      if (this.shade) {
        check(
          x.ids.every((i) => lights[i][5] & (x.level === 100 ? 1 : x.level === 0 ? 2 : 4)),
          'This position is not supported.',
        );
        const action =
          x.level === 0
            ? 'cover.close_cover'
            : x.level === 100
              ? 'cover.open_cover'
              : 'cover.set_cover_position';
        return {
          triggers,
          conditions,
          actions: [
            {
              action,
              target: { entity_id: x.ids.map((i) => lights[i][1]) },
              ...(x.level % 100 ? { data: { position: x.level } } : {}),
            },
          ],
        };
      }
      const apply = (on) => {
        for (const i of x.ids) {
          const [, id, , dim, rgb] = lights[i];
          const a = {
            action: id.split('.')[0] + (on ? '.turn_on' : '.turn_off'),
            target: { entity_id: [id] },
            continue_on_error: true,
          };
          if (on && dim)
            a.data = {
              brightness_pct: x.level,
              ...(rgb && palette[x.color] ? { rgb_color: palette[x.color] } : {}),
            };
          if (x.fade && lights[i][5]) a.data = { ...a.data, transition: x.fade };
          actions.push(a);
        }
      };
      apply(x.power === 'Turn on');
      if (x.power === 'Turn on' && x.minutes) {
        actions.push({ delay: { minutes: x.minutes } });
        apply(false);
      }
      return { triggers, conditions, actions };
    }

    say(x) {
      return (
        this.describe(x) +
        (x.fade && x.ids.some((i) => this.lights[i][5])
          ? ` Fade over ${x.fade} seconds where supported.`
          : ``)
      );
    }
    describe(x) {
      const [hh, mm] = x.time.split(':');
      const when =
        x.when === 'Time' ? `${+hh % 12 || 12}:${mm} ${+hh < 12 ? 'AM' : 'PM'}` : x.when.toLowerCase();
      let days =
        Object.keys(sets).find((k) => sets[k].join() === x.days.join()) ||
        'On ' + x.days.map((s) => s[0].toUpperCase() + s.slice(1)).join(', ');
      if (['Weekdays', 'Weekends'].includes(days)) days = 'On ' + days.toLowerCase();
      const on = x.power === 'Turn on';
      const names = x.ids.map((i) => this.lights[i][0]);
      if (this.shade)
        return `${days} at ${when}, ${x.level === 100 ? 'open' : x.level === 0 ? 'close' : 'set'} ${names.join(' and ')}${x.level % 100 ? ' to ' + x.level + '% open' : ''}.`;
      if (names.length === 1 && on) {
        const [, id, , dim, rgb] = this.lights[x.ids[0]];
        return `${days} at ${when}, turn on ${names[0]}${dim ? ` at ${x.level}% brightness` : ``}${rgb && palette[x.color] ? (x.color === `Warm` ? ` with a warm glow` : ` in ${x.color.toLowerCase()}`) : ``}${x.minutes ? `, then turn it off after ${x.minutes} minutes` : ``}.`;
      }
      let text = `${days} at ${when}, turn ${on ? 'on' : 'off'} ${names.join(', ')}.`;
      if (on && x.ids.some((i) => this.lights[i][3])) text += ` Set dimmable lights to ${x.level}%.`;
      if (on && palette[x.color] && x.ids.some((i) => this.lights[i][4]))
        text += ` Use ${x.color === 'Warm' ? 'a warm glow' : x.color.toLowerCase()} on colour lights.`;
      if (on && x.minutes)
        text += ` Turn ${names.length === 1 ? 'it' : 'them'} off after ${x.minutes} minutes.`;
      return text;
    }

    ready() {
      const x = this.x;
      if (this.step === 3 && this.shade)
        return x.ids.every((i) => this.lights[i][5] & (x.level === 100 ? 1 : x.level === 0 ? 2 : 4));
      return this.step === 1
        ? x.ids.length > 0
        : x.days.length > 0 && (x.when !== 'Time' || /^\d\d:\d\d$/.test(x.time));
    }

    act(a) {
      if (this.busy) return;
      let x = this.x;
      const [k, v] = a.split(':');
      if (k === 'close') return this.d.close();
      if (k === 'toggle') return this.run(() => this.commit(k, +v));
      if (k === 'new' || k === 'edit') {
        this.index = k === 'edit' ? +v : -1;
        this.x =
          k === 'edit'
            ? structuredClone(this.rows[+v].x)
            : {
                ids: [],
                when: 'Time',
                time: '19:00',
                days: [...sets['Every day']],
                power: 'Turn on',
                level: this.shade ? 100 : 70,
                color: 'Keep',
                minutes: 0,
                fade: 0,
              };
        this.step = 1;
      } else if (k === 'slot') this.startEdit(this.slots[+v]);
      else if (k === 'enable' || k === 'weekday') {
        if (!this.sync4()) return;
        const t = trigs(this.draft)[this.selected.i];
        if (k === 'enable') t.enabled = t.enabled === false;
        else {
          let days = t.weekday || sets['Every day'];
          let next = sets['Every day'].filter((d) => days.includes(d) !== (d === v));
          if (next.length) t.weekday = next;
        }
      } else if (k === 'review4') return this.review4();
      else if (k === 'revise') this.step = 6;
      else if (k === 'apply') return this.run(() => this.apply());
      else if (k === 'info') this.startEdit(this.other[+v]);
      else if (k === 'mine') {
        this.index = +v;
        this.step = 8;
      } else if (k === 'remove') {
        this.index = +v;
        this.step = 5;
      } else if (k === 'cancel') this.step = 0;
      else if (k === 'back') this.step--;
      else if (k === 'next' && this.ready()) this.step++;
      else if (k === 'all') x.ids = this.lights.map((_, i) => i);
      else if (k === 'light') {
        x.ids = x.ids.includes(+v) ? x.ids.filter((i) => i !== +v) : [...x.ids, +v].sort();
      } else if (k === 'days') x.days = [...sets[v]];
      else if (k === 'day') x.days = sets['Every day'].filter((t) => x.days.includes(t) !== (t === v));
      else if (['when', 'power', 'color', 'level', 'minutes', 'fade'].includes(k))
        x[k] = ['level', 'minutes', 'fade'].includes(k) ? +v : v;
      else if (k === 'save' || k === 'delete') return this.run(() => this.commit(k, this.index));
      this.render();
    }
    render() {
      const lights = this.lights,
        x = this.x,
        s = this.step;
      let body = '';
      const choices = (k, opts) =>
        `<div class="group">${opts.map(([v, label, i]) => btn(k + ':' + v, label || v, x[k] === v, i)).join('')}</div>`;
      if (!s) body = this.list();
      if (s >= 6) body = this.detail();
      if (s === 1)
        body =
          btn(
            'all',
            this.shade ? 'All shades' : 'All lights',
            x.ids.length === lights.length,
            this.shade ? 'blinds-horizontal' : 'lightbulb-group-outline',
            'row',
          ) +
          lights.map(([name, id, i], n) => btn('light:' + n, name, x.ids.includes(n), i, 'row')).join('') +
          '<small>Pick one or several.</small>';
      if (s === 2)
        body =
          choices('when', [
            ['Time', null, 'clock-outline'],
            ['Sunrise', null, 'weather-sunset-up'],
            ['Sunset', null, 'weather-sunset-down'],
          ]) +
          (x.when === 'Time'
            ? `<input aria-label="Start time" type="time" value="${x.time}">`
            : `<small>Follows ${x.when.toLowerCase()} as the seasons change.</small>`) +
          `<h3>Which days?</h3><div class="group">${Object.keys(sets)
            .map((k) => btn('days:' + k, k, sets[k].join() === x.days.join()))
            .join(
              '',
            )}</div><div class="days">${sets['Every day'].map((k) => btn('day:' + k, k[0].toUpperCase() + k.slice(1), x.days.includes(k))).join('')}</div>`;
      if (s === 3 && this.shade)
        body =
          choices(
            'level',
            [
              [100, 'Open', 'blinds-open'],
              [75, '75%'],
              [50, '50%'],
              [25, '25%'],
              [0, 'Close', 'blinds'],
            ].filter(([v]) => x.ids.every((i) => lights[i][5] & (v === 100 ? 1 : v === 0 ? 2 : 4))),
          ) + '<small>Percentages show how far open the shades will be.</small>';
      else if (s === 3) {
        body = choices('power', [
          ['Turn on', null, 'lightbulb-on-outline'],
          ['Turn off', null, 'lightbulb-off-outline'],
        ]);
        if (x.power === 'Turn on') {
          if (x.ids.some((i) => lights[i][3]))
            body +=
              `<h3>How bright? · ${x.level}%</h3>` +
              choices('level', [
                [10, 'Night'],
                [30, 'Soft'],
                [70, 'Normal'],
                [100, 'Bright'],
              ]);
          if (x.ids.some((i) => lights[i][4]))
            body +=
              `<h3>Colour</h3><div class="group">` +
              ['Keep', ...Object.keys(palette)]
                .map((c) =>
                  btn('color:' + c, c, c === x.color, '', palette[c] ? 'colour' : '').replace(
                    '<span>',
                    `<span style="--sw:rgb(${palette[c] || [0, 0, 0]})">`,
                  ),
                )
                .join('') +
              '</div>';
          if (x.ids.some((i) => !lights[i][3]))
            body += '<small>Non-dimmable lights will just turn on.</small>';
          body +=
            '<h3>Turn off later?</h3>' +
            choices('minutes', [
              [0, 'No'],
              [5, '5 min'],
              [15, '15 min'],
              [30, '30 min'],
              [60, '1 hour'],
            ]);
        }
      }
      if (s === 3 && !this.shade && x.ids.some((i) => lights[i][5]))
        body +=
          '<h3>Fade</h3>' +
          choices('fade', [
            [0, 'None'],
            [5, '5 sec'],
            [15, '15 sec'],
            [30, '30 sec'],
          ]);
      if (s === 4) body = `<p>${this.say(x)}</p>`;
      if (s === 5)
        body = `<p>${this.say(this.rows[this.index].x)}</p><footer>${btn('cancel', 'Cancel')}${btn('delete', 'Delete', false, '', 'danger')}</footer>`;
      this.d.innerHTML = `<header><b>${icon(this.shade ? 'blinds-horizontal' : 'lightbulb-outline')} ${this.room}</b>${btn('close', '×', false, '', 'close')}</header>${s > 0 && s < 5 ? `<div class="dots">${[1, 2, 3, 4].map((i) => `<i class="${i <= s ? 'lit' : ''}"></i>`).join('')}</div>` : ''}<h2 tabindex="-1">${[this.shade ? 'Shade routines' : 'Lighting routines', this.shade ? 'Which shades?' : 'Which lights?', 'When?', 'What should they do?', 'Does this look right?', 'Delete this routine?', 'Edit routine', 'Review changes', 'Your routine'][s]}</h2>${body}${s > 0 && s < 5 ? `<footer>${btn('back', 'Back')}${btn(s === 4 ? 'save' : 'next', s === 4 ? (this.index < 0 ? 'Create routine' : 'Save changes') : s === 3 ? 'Review' : 'Next', false, '', 'primary')}</footer>` : ''}`;
      if (s > 0 && s < 4) this.d.querySelector('[data-a=next]').disabled = !this.ready();
      if (this.last !== s) {
        this.d.scrollTop = 0;
        this.d.querySelector('h2').focus({ preventScroll: true });
        this.last = s;
      }
    }
  }
  customElements.define(sheet, Sheet);
  window.OneStopRoutines = {
    clock(slot, host, shade = false) {
      const cfg = shade ? host.c : host._cfg;
      if (!cfg.show_routines) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.schedule = '';
      button.setAttribute('aria-label', 'Routines');
      button.innerHTML = icon('clock-outline');
      button.style.cssText =
        'color:inherit;background:transparent;border:0;min-width:40px;min-height:42px;cursor:pointer';
      button.onkeydown = (e) => e.stopPropagation();
      button.onclick = (e) => {
        e.stopPropagation();
        const card = {
          get _hass() {
            return shade ? host.h : host._hass;
          },
          get _cfg() {
            return { ...(shade ? host.c : host._cfg), shade };
          },
          get _members() {
            return host._members;
          },
          get isConnected() {
            return host.isConnected;
          },
          _title() {
            return shade ? host.c.name || 'Shades' : host._title();
          },
        };
        if (!card._hass?.user?.is_admin) {
          button.title = 'Administrator access required';
          button.textContent = 'Admin only';
          return;
        }
        const el = document.createElement(sheet);
        document.body.append(el);
        el.open(card);
      };
      slot.append(button);
    },
  };
})();
