import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } }),
    errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><body style="--ha-card-background:rgba(30,30,30,.9)"></body>',
    }),
  );
  await p.goto('http://localhost/');
  await p.addScriptTag({ path: 'dist/one-stop-cards.js' });
  await p.waitForTimeout(600);
  const result = await p.evaluate(async () => {
    const check = (ok, msg) => {
      if (!ok) throw Error(msg);
    };
    const h = {
      user: { is_admin: true, id: 'test' },
      connection: { subscribeEvents: async () => () => {} },
      states: {},
      entities: {},
      devices: {},
      areas: { example: { name: 'Example' } },
      config: { unit_system: {} },
      locale: { language: 'en' },
      localize: () => '',
      callService() {
        throw Error('unexpected service');
      },
      callWS: async () => [],
    };
    const cards = customCards.filter((c) => c.type.startsWith('one-stop-'));
    for (const { type } of cards) {
      const C = customElements.get(type);
      const ed = await C.getConfigElement();
      check(ed.surfaceForm, type + ' missing background');
      const cfg = { type: 'custom:' + type, area: 'example', entities: [], show_routines: true };
      document.body.append(ed);
      ed.setConfig(cfg);
      let saved;
      ed.addEventListener('config-changed', (e) => (saved = e.detail.config));
      ed.surfaceForm.dispatchEvent(
        new CustomEvent('value-changed', { detail: { value: { surface_preset: 'dark' } } }),
      );
      check(saved.surface_preset === 'dark' && saved.area === 'example', type + ' save');
      ed.setConfig(saved);
      ed.inner.dispatchEvent(
        new CustomEvent('config-changed', { detail: { config: { ...cfg, name: 'New' } } }),
      );
      check(saved.surface_preset === 'dark' && saved.name === 'New', type + ' retain');
      ed.remove();
    }
    for (const theme of ['rgba(30,30,30,.9)', 'rgb(253,253,253)']) {
      document.body.style.setProperty('--ha-card-background', theme);
      for (const type of ['one-stop-shade-card', 'one-stop-room-lights-card']) {
        const c = document.createElement(type);
        document.body.append(c);
        const cfg = {
          area: 'example',
          entities: ['cover.example'],
          master_lights: ['light.example'],
          extra_lights: ['light.example'],
          animations: false,
        };
        const update = (on) => {
          const states = { ...h.states };
          for (const domain of ['light', 'cover']) {
            const key = domain + '.example';
            states[key] = {
              entity_id: key,
              state: domain === 'light' ? (on ? 'on' : 'off') : on ? 'open' : 'closed',
              attributes: { current_position: on ? 100 : 0, brightness: 150, supported_features: 15 },
            };
          }
          c.hass = { ...h, states };
        };
        c.setConfig(cfg);
        update(false);
        const style = () => getComputedStyle(c.shadowRoot.querySelector('ha-card'));
        await new Promise((r) => setTimeout(r, 450));
        const color = style().backgroundColor;
        const alpha = Number(color.split('/')[1]?.replace(')', '') || color.split(',')[3]?.replace(')', ''));
        check(alpha > 0 && alpha <= 0.61, type + ' opacity ' + color);
        update(true);
        await new Promise((r) => setTimeout(r, 450));
        check(style().backgroundImage.includes('gradient'), type + ' active ' + style().backgroundImage);
        c.setConfig({ ...cfg, surface_preset: 'custom', surface_rgb: [11, 22, 33], surface_glow: 'none' });
        update(true);
        await new Promise((r) => setTimeout(r, 450));
        check(style().backgroundColor.includes('11, 22, 33'), type + ' custom ' + style().backgroundColor);
        c.remove();
      }
    }
    for (const shade of [true, false]) {
      const c = document.createElement(shade ? 'one-stop-shade-card' : 'one-stop-room-lights-card');
      document.body.append(c);
      const target = shade ? 'cover.example' : 'light.example',
        action = { action: shade ? 'cover.open_cover' : 'light.turn_on', target: { entity_id: target } };
      const cfg = {
        area: 'example',
        entities: ['cover.example'],
        master_lights: ['light.example'],
        extra_lights: ['light.example'],
        show_routines: true,
      };
      const branch = (id) => ({ conditions: [{ condition: 'trigger', id }], sequence: [action] });
      const db = {
        mixed: {
          id: 'mixed',
          alias: 'Sample',
          triggers: [
            { id: 'morning', trigger: 'time', at: '08:00:00' },
            { id: 'event', trigger: 'state', entity_id: 'sensor.example' },
          ],
          conditions: [],
          actions: [{ choose: [branch('morning'), branch('event')] }],
        },
        event: { id: 'event', trigger: { platform: 'state' }, action: [action] },
        solar: { id: 'solar', trigger: { platform: 'sun', event: 'sunset' }, action: [action] },
      };
      const states = {
        [target]: {
          entity_id: target,
          state: 'off',
          attributes: { supported_features: 47, supported_color_modes: ['rgb'] },
        },
      };
      function add(id) {
        const entity_id = 'automation.' + id;
        states[entity_id] = { entity_id, state: 'on', attributes: { id, current: 0 } };
      }
      Object.keys(db).forEach(add);
      let writes = 0;
      c.setConfig(cfg);
      c.hass = {
        ...h,
        connection: { subscribeEvents: async () => () => {} },
        states,
        callWS: async (v) =>
          v.type === 'validate_config'
            ? { triggers: { valid: true }, conditions: { valid: true }, actions: { valid: true } }
            : { config: db[states[v.entity_id].attributes.id] },
        callApi: async (m, p, b) => {
          if (p === 'states') return Object.values(states);
          const id = p.split('/').pop();
          if (m === 'POST') {
            writes++;
            db[id] = { id, ...structuredClone(b) };
            add(id);
          }
          if (m === 'DELETE') {
            delete db[id];
            delete states['automation.' + id];
            return;
          }
          if (!db[id]) throw { status_code: 404 };
          return structuredClone(db[id]);
        },
        callService: async (d, s, b) => {
          check(d === 'automation', 'service');
          states[b.entity_id].state = s === 'turn_on' ? 'on' : 'off';
        },
      };
      const wait = () => new Promise((r) => setTimeout(r, 40));
      await wait();
      const open = async () => {
        c.shadowRoot.querySelector('[data-schedule]')?.click();
        await wait();
        const d = document.querySelector('one-stop-routines')?.shadowRoot.querySelector('dialog[open]');
        check(d, 'guided popup ' + target);
        return d;
      };
      let d = await open();
      const tap = async (a) => {
        const b = d.querySelector(`[data-a="${a}"]`);
        check(b && !b.disabled, a + ' ' + d.innerText);
        b.click();
        await wait();
      };
      check(
        d.querySelectorAll('.entry').length === 2 && /sunset/i.test(d.innerText),
        'filter ' + d.innerText,
      );
      check(d.scrollWidth <= d.clientWidth + 1, 'dialog overflow');
      const expected = structuredClone(db.mixed);
      expected.triggers[0].at = '10:30:00';
      await tap('slot:0');
      d.querySelector('[type=time]').value = '10:30';
      await tap('review4');
      await tap('apply');
      check(JSON.stringify(db.mixed) === JSON.stringify(expected), 'isolated edit ' + d.innerText);
      for (const a of [
        'new',
        'all',
        'next',
        'when:Sunrise',
        'next',
        shade ? 'level:50' : 'fade:5',
        'next',
        'save',
        'mine:0',
        'toggle:0',
        'mine:0',
        'toggle:0',
        'mine:0',
        'remove:0',
        'delete',
      ])
        await tap(a);
      check(writes === 2 && Object.keys(db).length === 3, 'lifecycle ' + d.innerText);
      await tap('slot:0');
      d.querySelector('[type=time]').value = '11:30';
      await tap('review4');
      db.mixed.alias = 'changed';
      await tap('apply');
      check(writes === 2 && d.querySelector('[role=alert]'), 'stale');
      await tap('close');
      c.remove();
    }
    check(cards.length === 19 && new Set(cards.map((c) => c.type)).size === 19, 'picker');
    return cards.map((c) => c.type);
  });
  assert.deepEqual(errors, []);
  console.log(result.length, result, 'editor round trips, clocks and schedule checks passed');
} finally {
  await browser.close();
}
