// Popup of the extension. All numbers come from the core package copied to ./lib by scripts/build-extension.mjs.
// Nothing is sent anywhere. Only the chosen language and the last open calculator are kept, in localStorage.
import { CELL_NOMINAL_V, LABELS, LIGHT_EV100, LIPO_CELL, TOOL_TEXTS, cameraPresets, report } from './lib/index.js';
import { PAGE as LOS } from './lib/los/page.js';
import * as imd from './panel-imd.js';
import * as noise from './panel-noise.js';
import { el } from './ui.js';

/** Calculators with a form of their own; the others share the field list below. */
const PANELS = { imd, noise };
const TOOLS = ['nd', 'gsd', 'range', 'flight', 'kv', 'lipo', 'thrust', 'fresnel', 'antenna', 'vswr', 'imd', 'noise'];
const TAB = {
  en: { nd: 'ND', gsd: 'GSD', range: 'Range', flight: 'Time', kv: 'KV', lipo: 'LiPo', thrust: 'Thrust', fresnel: 'Fresnel', antenna: 'Antenna', vswr: 'VSWR', imd: 'Channels', noise: 'Noise' },
  ro: { nd: 'ND', gsd: 'GSD', range: 'Rază', flight: 'Timp', kv: 'KV', lipo: 'LiPo', thrust: 'Tracțiune', fresnel: 'Fresnel', antenna: 'Antenă', vswr: 'VSWR', imd: 'Canale', noise: 'Zgomot' },
};
const STRONG = {
  nd: ['recommended'], gsd: ['gsdResult', 'heightResult', 'missionTime', 'batteries'], range: ['range'], flight: ['time', 'timeClock'], kv: ['rpm', 'tipMs'],
  lipo: ['chargeCurrent', 'maxCurrent', 'storageVoltage', 'energy'], thrust: ['ratio', 'verdict'],
  fresnel: ['midRadius', 'minDrone'], antenna: ['quarter', 'resonant'], vswr: [],
};
const CUSTOM = 'custom';
const VERDICT_FIRST = ['fresnel', 'vswr'];
const UTM = '?utm_source=chrome_extension&utm_medium=referral';

/** Typed number; a decimal comma is accepted. NaN when empty or not a number. */
const num = (raw) => { const s = String(raw ?? '').trim().replace(',', '.'); return s === '' ? NaN : Number(s); };
const opts = (values, label = String) => values.map((v) => ({ value: String(v), label: label(v) }));
const cells = opts([1, 2, 3, 4, 5, 6, 7, 8], (n) => `${n}S`);
const first = cameraPresets[0];
const ANTENNA_PRESETS = [
  { value: '868', label: 'ELRS / Crossfire 868 MHz' }, { value: '915', label: 'ELRS / Crossfire 915 MHz' }, { value: '2440', label: 'ELRS / control 2.4 GHz' },
  { value: '5800', label: 'FPV video 5.8 GHz' }, { value: '433', label: '433 MHz' }, { value: '1280', label: '1.2 / 1.3 GHz (1280 MHz)' },
];

/** Form fields per calculator: the same fields, options and defaults as on the web pages. */
const FORMS = {
  nd: {
    defaults: { fps: '30', angle: '180', mode: 'known', denominator: '2000', light: 'sun', aperture: '2.8', iso: '100' },
    fields: (t) => [
      { key: 'fps', label: t.fps, select: opts([24, 25, 30, 48, 50, 60, 100, 120]) },
      { key: 'angle', label: t.angle, hint: t.angleHint },
      { key: 'mode', label: t.inputMode, modes: [{ value: 'known', label: t.modeKnown }, { value: 'light', label: t.modeLight }] },
      { key: 'denominator', label: t.shutterLabel, hint: t.shutterHint, prefix: '1/', wide: true, show: (s) => s.mode === 'known' },
      { key: 'light', label: t.light, wide: true, select: Object.keys(LIGHT_EV100).map((k) => ({ value: k, label: t.lightOptions[k] })), show: (s) => s.mode === 'light' },
      { key: 'aperture', label: t.aperture, hint: t.apertureHint, prefix: 'f/', show: (s) => s.mode === 'light' },
      { key: 'iso', label: t.iso, select: opts([100, 200, 400, 800]), show: (s) => s.mode === 'light' },
    ],
    input: (s) => (s.mode === 'known'
      ? { mode: 'known', fps: Number(s.fps), angle: num(s.angle), shutterDenominator: num(s.denominator) }
      : { mode: 'light', fps: Number(s.fps), angle: num(s.angle), light: s.light, aperture: num(s.aperture), iso: Number(s.iso) }),
  },
  gsd: {
    defaults: {
      camera: first.id, sw: String(first.sensorWidthMm), sh: String(first.sensorHeightMm), focal: String(first.focalMm), iw: String(first.imageWidthPx), ih: String(first.imageHeightPx),
      mode: 'height', height: '100', targetGsd: '2', front: '75', side: '65', area: '1', speed: '8', batteryMin: '25',
    },
    fields: (t) => [
      { key: 'camera', label: t.camera, wide: true, select: [...cameraPresets.map((p) => ({ value: p.id, label: p.name })), { value: CUSTOM, label: t.custom }] },
      { key: 'sw', label: t.sensorWidth, spec: true },
      { key: 'sh', label: t.sensorHeight, spec: true },
      { key: 'focal', label: t.focal, hint: t.focalHint, spec: true, wide: true },
      { key: 'iw', label: t.imageWidth, spec: true },
      { key: 'ih', label: t.imageHeight, spec: true },
      { key: 'mode', label: t.inputMode, modes: [{ value: 'height', label: t.modeHeight }, { value: 'gsd', label: t.modeGsd }] },
      { key: 'height', label: t.height, hint: t.heightHint, wide: true, show: (s) => s.mode === 'height' },
      { key: 'targetGsd', label: t.targetGsd, wide: true, show: (s) => s.mode === 'gsd' },
      { key: 'front', label: t.frontOverlap, hint: t.overlapHint },
      { key: 'side', label: t.sideOverlap, hint: t.overlapHint },
      { key: 'area', label: t.area, wide: true },
      { key: 'speed', label: t.speed, hint: t.speedHint },
      { key: 'batteryMin', label: t.batteryMin, hint: t.batteryMinHint },
    ],
    // Choosing a camera fills its numbers in; editing a number switches the list to "Custom camera".
    onChange(s, key) {
      if (key === 'camera') {
        const p = cameraPresets.find((x) => x.id === s.camera);
        if (p) Object.assign(s, { sw: String(p.sensorWidthMm), sh: String(p.sensorHeightMm), focal: String(p.focalMm), iw: String(p.imageWidthPx), ih: String(p.imageHeightPx) });
        return true;
      }
      if (['sw', 'sh', 'focal', 'iw', 'ih'].includes(key) && s.camera !== CUSTOM) { s.camera = CUSTOM; return true; }
      return false;
    },
    input: (s) => ({
      camera: s.camera !== CUSTOM ? s.camera : { sensorWidthMm: num(s.sw), sensorHeightMm: num(s.sh), focalMm: num(s.focal), imageWidthPx: num(s.iw), imageHeightPx: num(s.ih) },
      mode: s.mode, heightM: num(s.height), targetGsdCm: num(s.targetGsd), frontOverlapPct: num(s.front), sideOverlapPct: num(s.side), areaHa: num(s.area), speedMs: num(s.speed), minutesPerBattery: num(s.batteryMin),
    }),
  },
  range: {
    defaults: { freq: '5800', freqCustom: '5800', power: '25', powerCustom: '25', txGain: '2', rxGain: '2', sensitivity: '-90', fade: '10' },
    fields: (t) => [
      { key: 'freq', label: t.frequency, select: [{ value: '5800', label: t.freq58 }, { value: '2400', label: t.freq24 }, { value: '915', label: '915 MHz' }, { value: '868', label: '868 MHz' }, { value: CUSTOM, label: t.custom }] },
      { key: 'freqCustom', label: t.frequencyCustom, show: (s) => s.freq === CUSTOM },
      { key: 'power', label: t.txPower, select: [...opts([25, 100, 200, 400, 600, 1000], (v) => `${v} mW`), { value: CUSTOM, label: t.custom }] },
      { key: 'powerCustom', label: t.txPowerCustom, show: (s) => s.power === CUSTOM },
      { key: 'txGain', label: t.txGain },
      { key: 'rxGain', label: t.rxGain },
      { key: 'sensitivity', label: t.sensitivity, hint: t.sensitivityHint },
      { key: 'fade', label: t.fade, hint: t.fadeHint },
    ],
    input: (s) => ({
      freqMhz: s.freq === CUSTOM ? num(s.freqCustom) : Number(s.freq), txPowerMw: s.power === CUSTOM ? num(s.powerCustom) : Number(s.power),
      txGainDbi: num(s.txGain), rxGainDbi: num(s.rxGain), rxSensitivityDbm: num(s.sensitivity), fadeMarginDb: num(s.fade),
    }),
  },
  flight: {
    defaults: { capacity: '1300', cells: '6', chem: 'lipo', usable: '80', mode: 'current', current: '20', weight: '650', eff: '' },
    fields: (t, fmt) => [
      { key: 'capacity', label: t.capacity },
      { key: 'cells', label: t.cells, select: cells },
      { key: 'chem', label: t.chemistry, select: Object.keys(CELL_NOMINAL_V).map((c) => ({ value: c, label: `${t.chem[c]} (${fmt(CELL_NOMINAL_V[c], 1)} V)` })) },
      { key: 'usable', label: t.usable, hint: t.usableHint },
      { key: 'mode', label: t.inputMode, modes: [{ value: 'current', label: t.modeCurrent }, { value: 'weight', label: t.modeWeight }] },
      { key: 'current', label: t.current, hint: t.currentHint, wide: true, show: (s) => s.mode === 'current' },
      { key: 'weight', label: t.weight, show: (s) => s.mode === 'weight' },
      { key: 'eff', label: t.efficiency, hint: t.efficiencyHint, placeholder: t.efficiencyPlaceholder, show: (s) => s.mode === 'weight' },
    ],
    input: (s) => ({
      capacityMah: num(s.capacity), cells: Number(s.cells), chemistry: s.chem, usablePct: num(s.usable), mode: s.mode,
      ...(s.mode === 'current' ? { avgCurrentA: num(s.current) } : { weightG: num(s.weight), efficiencyGPerW: num(s.eff) }),
    }),
  },
  kv: {
    defaults: { kv: '1950', cells: '6', cellV: '4.2', cellCustom: '4.2', prop: '5' },
    fields: (t) => [
      { key: 'kv', label: t.kv, hint: t.kvHint },
      { key: 'cells', label: t.cells, select: cells },
      { key: 'cellV', label: t.cellVoltage, select: [{ value: '4.2', label: t.cellLipoFull }, { value: '4.35', label: t.cellLihvFull }, { value: '3.7', label: t.cellLipoNominal }, { value: CUSTOM, label: t.custom }] },
      { key: 'cellCustom', label: t.cellVoltageCustom, show: (s) => s.cellV === CUSTOM },
      { key: 'prop', label: t.prop, wide: true, chips: ['2.5', '3', '3.5', '5', '7', '10'], chipsLabel: t.propPresets, chipSuffix: '″' },
    ],
    input: (s) => ({ kv: num(s.kv), cells: Number(s.cells), cellVoltage: s.cellV === CUSTOM ? num(s.cellCustom) : Number(s.cellV), propInch: num(s.prop) }),
  },
  lipo: {
    defaults: { capacity: '1500', cells: '6', chem: 'lipo', cRating: '100', chargeRate: '1', packs: '1' },
    fields: (t) => [
      { key: 'capacity', label: t.capacity, hint: t.capacityHint },
      { key: 'cells', label: t.cells, select: opts([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14], (n) => `${n}S`) },
      { key: 'chem', label: t.chemistry, select: Object.keys(LIPO_CELL).map((c) => ({ value: c, label: t.chem[c] })) },
      { key: 'cRating', label: t.cRating, hint: t.cRatingHint },
      { key: 'chargeRate', label: t.chargeRate, hint: t.chargeRateHint },
      { key: 'packs', label: t.packs, hint: t.packsHint },
    ],
    input: (s) => ({ capacityMah: num(s.capacity), cells: Number(s.cells), chemistry: s.chem, cRating: num(s.cRating), chargeRateC: num(s.chargeRate), packs: num(s.packs) }),
  },
  thrust: {
    defaults: { thrust: '1500', motors: '4', weight: '650' },
    fields: (t) => [
      { key: 'thrust', label: t.thrust, hint: t.thrustHint, wide: true },
      { key: 'motors', label: t.motors, select: opts([3, 4, 6, 8]) },
      { key: 'weight', label: t.weight, hint: t.weightHint },
    ],
    input: (s) => ({ thrustPerMotorG: num(s.thrust), motors: Number(s.motors), weightG: num(s.weight) }),
  },
  fresnel: {
    defaults: { freq: '5800', freqCustom: '5800', distance: '2', at: '1', antenna: '2', drone: '60', obstacle: '20' },
    fields: (t) => [
      { key: 'freq', label: t.frequency, wide: true, select: [{ value: '5800', label: '5.8 GHz' }, { value: '2400', label: '2.4 GHz' }, { value: '915', label: '915 MHz' }, { value: '868', label: '868 MHz' }, { value: CUSTOM, label: t.custom }] },
      { key: 'freqCustom', label: t.frequencyCustom, wide: true, show: (s) => s.freq === CUSTOM },
      { key: 'distance', label: t.distance },
      { key: 'at', label: t.obstacleAt, hint: t.obstacleAtHint },
      { key: 'antenna', label: t.antennaHeight },
      { key: 'drone', label: t.droneHeight },
      { key: 'obstacle', label: t.obstacleHeight, hint: t.obstacleHeightHint, wide: true },
    ],
    input: (s) => ({
      freqMhz: s.freq === CUSTOM ? num(s.freqCustom) : Number(s.freq), distanceKm: num(s.distance), obstacleAtKm: num(s.at),
      antennaHeightM: num(s.antenna), droneHeightM: num(s.drone), obstacleHeightM: num(s.obstacle),
    }),
  },
  antenna: {
    defaults: { mode: 'length', preset: '868', freq: '868', leg: '82', factor: '0.95' },
    fields: (t) => [
      { key: 'mode', label: t.mode, modes: [{ value: 'length', label: t.modeLength }, { value: 'frequency', label: t.modeFrequency }] },
      { key: 'preset', label: t.preset, wide: true, show: (s) => s.mode === 'length', select: [...ANTENNA_PRESETS, { value: CUSTOM, label: t.custom }] },
      { key: 'freq', label: t.frequency, wide: true, show: (s) => s.mode === 'length' && s.preset === CUSTOM },
      { key: 'leg', label: t.leg, hint: t.legHint, wide: true, show: (s) => s.mode === 'frequency' },
      { key: 'factor', label: t.factor, hint: t.factorHint, wide: true },
    ],
    input: (s) => (s.mode === 'length'
      ? { mode: 'length', freqMhz: s.preset === CUSTOM ? num(s.freq) : Number(s.preset), factor: num(s.factor) }
      : { mode: 'frequency', legMm: num(s.leg), factor: num(s.factor) }),
  },
  vswr: {
    defaults: { mode: 'vswr', vswr: '1.5', rl: '14', forward: '400', reflected: '16', best: '5800' },
    fields: (t) => [
      { key: 'mode', label: t.mode, modes: [{ value: 'vswr', label: t.modeVswr }, { value: 'rl', label: t.modeRl }, { value: 'power', label: t.modePower }] },
      { key: 'vswr', label: t.vswr, hint: t.vswrHint, wide: true, show: (s) => s.mode === 'vswr' },
      { key: 'rl', label: t.returnLoss, wide: true, show: (s) => s.mode === 'rl' },
      { key: 'forward', label: t.forward, show: (s) => s.mode === 'power' },
      { key: 'reflected', label: t.reflected, show: (s) => s.mode === 'power' },
      { key: 'best', label: t.bestFrequency, hint: t.bestFrequencyHint, wide: true },
    ],
    input: (s) => ({
      ...(s.mode === 'vswr' ? { mode: 'vswr', vswr: num(s.vswr) } : s.mode === 'rl' ? { mode: 'rl', returnLossDb: num(s.rl) } : { mode: 'power', forwardMw: num(s.forward), reflectedMw: num(s.reflected) }),
      bestMhz: num(s.best),
    }),
  },
};

const stored = (k, allowed, fallback) => { try { const v = localStorage.getItem(k); return allowed.includes(v) ? v : fallback; } catch { return fallback; } };
const remember = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage can be unavailable; the popup still works */ } };

const state = { locale: stored('locale', ['en', 'ro'], 'en'), tool: stored('tool', TOOLS, 'nd'), values: Object.fromEntries(Object.keys(FORMS).map((k) => [k, { ...FORMS[k].defaults }])) };
const $ = (id) => document.getElementById(id);
/** Title, factors, note and address of a calculator in the chosen language. */
const textOf = (tool, locale) => {
  if (!PANELS[tool]) return { ...TOOL_TEXTS[tool][locale], url: TOOL_TEXTS[tool].url[locale] };
  const page = PANELS[tool].PAGE, p = page[locale];
  return { title: p.title, factorsTitle: p.limitationsTitle, factors: p.limitations, disclaimer: p.disclaimer, url: page.url[locale] };
};
let fieldNodes = [];

function renderTabs() {
  $('tabs').replaceChildren(...TOOLS.map((k) => {
    const b = el('button', { type: 'button', id: `tab-${k}`, textContent: TAB[state.locale][k], title: textOf(k, state.locale).title });
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(k === state.tool));
    b.setAttribute('aria-controls', 'panel');
    b.tabIndex = k === state.tool ? 0 : -1;
    b.addEventListener('click', () => { state.tool = k; remember('tool', k); render(); });
    b.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      state.tool = TOOLS[(TOOLS.indexOf(k) + step + TOOLS.length) % TOOLS.length];
      remember('tool', state.tool);
      render();
      $(`tab-${state.tool}`).focus();
    });
    return b;
  }));
}

function renderForm() {
  const form = FORMS[state.tool], s = state.values[state.tool], t = LABELS[state.locale][state.tool];
  const fmt = (n, d) => new Intl.NumberFormat(state.locale === 'ro' ? 'ro-RO' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
  const change = (key, value, rebuild) => {
    s[key] = value;
    if (form.onChange?.(s, key) || rebuild) renderForm(); else refresh();
  };
  fieldNodes = form.fields(t, fmt).map((f) => {
    const id = `f-${state.tool}-${f.key}`;
    let node;
    if (f.modes) {
      const group = el('div', { className: 'modes' }, ...f.modes.map((m) => {
        const b = el('button', { type: 'button', textContent: m.label });
        b.dataset.key = f.key; b.dataset.value = m.value;
        b.setAttribute('aria-pressed', String(s[f.key] === m.value));
        b.addEventListener('click', () => change(f.key, m.value, true));
        return b;
      }));
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', id);
      node = el('div', { className: 'field wide' }, el('span', { className: 'legend', id, textContent: f.label }), group);
    } else {
      let control;
      if (f.select) {
        control = el('select', { id }, ...f.select.map((o) => el('option', { value: o.value, textContent: o.label })));
        control.value = s[f.key];
        control.addEventListener('change', () => change(f.key, control.value, true));
      } else {
        control = el('input', { id, type: 'text', inputMode: 'decimal', autocomplete: 'off', value: s[f.key], placeholder: f.placeholder ?? '' });
        control.addEventListener('input', () => {
          const before = s.camera;
          change(f.key, control.value, false);
          if (f.spec && before !== s.camera) $(id)?.focus(); // the form was rebuilt: keep typing in the same field
        });
      }
      control.dataset.key = f.key;
      const row = el('div', { className: 'control' }, ...(f.prefix ? [el('span', { className: 'prefix', textContent: f.prefix })] : []), control);
      node = el('div', { className: `field${f.wide ? ' wide' : ''}` }, el('label', { htmlFor: id, textContent: f.label }), row);
      if (f.hint) { const h = el('p', { className: 'hint', id: `${id}-hint`, textContent: f.hint }); control.setAttribute('aria-describedby', h.id); node.append(h); }
      if (f.chips) {
        const chips = el('div', { className: 'chips' }, ...f.chips.map((c) => {
          const b = el('button', { type: 'button', textContent: `${c}${f.chipSuffix ?? ''}` });
          b.dataset.chip = c;
          b.setAttribute('aria-pressed', String(num(s[f.key]) === Number(c)));
          b.addEventListener('click', () => change(f.key, c, true));
          return b;
        }));
        chips.setAttribute('role', 'group');
        chips.setAttribute('aria-label', f.chipsLabel);
        node.append(chips);
      }
    }
    node.hidden = f.show ? !f.show(s) : false;
    return node;
  });
  $('form').replaceChildren(...fieldNodes);
  refresh();
}

function refresh() {
  const { tool, locale } = state, s = state.values[tool], t = LABELS[locale][tool];
  const r = report(tool, FORMS[tool].input(s), locale);
  const strong = new Set(STRONG[tool].map((k) => t[k]));
  const parts = [el('h2', { textContent: t.resultsHeading })];
  if (!r.ok) parts.push(el('p', { className: 'message', textContent: r.message }));
  else {
    const list = el('dl', {}, ...r.rows.map((row) => el('div', { className: `row${strong.has(row.label) ? ' strong' : ''}${row.value.includes('; ') ? ' list' : ''}` }, el('dt', { textContent: row.label }), el('dd', { textContent: row.value }))));
    const notes = r.notes.map((n, i) => el('p', { className: `note${i === 0 && VERDICT_FIRST.includes(tool) ? ' verdict' : ''}`, textContent: n }));
    // For these the first note is the answer itself (clear or blocked, good or bad match): it goes above the numbers.
    if (VERDICT_FIRST.includes(tool)) parts.push(notes.shift(), list, ...notes); else parts.push(list, ...notes);
  }
  $('result').replaceChildren(...parts);
  for (const chip of $('form').querySelectorAll('[data-chip]')) chip.setAttribute('aria-pressed', String(num(s.prop) === Number(chip.dataset.chip)));
}

function render() {
  const { tool, locale } = state, text = textOf(tool, locale);
  document.documentElement.lang = locale;
  for (const b of document.querySelectorAll('[data-locale]')) b.setAttribute('aria-pressed', String(b.dataset.locale === locale));
  renderTabs();
  $('panel').setAttribute('aria-labelledby', `tab-${tool}`);
  $('title').textContent = text.title;
  $('factors').querySelector('summary').textContent = text.factorsTitle;
  $('factors').querySelector('ul').replaceChildren(...text.factors.map((f) => el('li', { textContent: f })));
  $('disclaimer').textContent = text.disclaimer;
  Object.assign($('open'), { href: text.url + UTM, textContent: `${LABELS[locale].openCalculator}: fpvdrone.racing` });
  Object.assign($('map'), { href: LOS.url[locale] + UTM, textContent: LOS[locale].title });
  for (const p of Object.values(PANELS)) p.stop();
  if (PANELS[tool]) PANELS[tool].render($('form'), $('result'), locale); else renderForm();
}

for (const b of document.querySelectorAll('[data-locale]')) b.addEventListener('click', () => { state.locale = b.dataset.locale; remember('locale', state.locale); render(); });
$('form').addEventListener('submit', (e) => e.preventDefault());
render();
