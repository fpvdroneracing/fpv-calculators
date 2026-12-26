// Motor noise and RPM filter calculator. All results come from lib/motor-noise (packages/core/src/motor-noise).
import { DEFAULTS, LOOP_RATES, PAGE, erpmLine, noiseReport, noiseText } from './lib/motor-noise/index.js';
import { button, el, input, modes, resultRows, select, setError, slider, table } from './ui.js';

export { PAGE };
let state = { ...DEFAULTS };
let converter = { value: '257985', poles: '14' };
const whole = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }));
export const stop = () => {};

export function render(form, result, locale) {
  const t = noiseText(locale), numeric = {};
  const update = (patch) => {
    state = { ...state, ...patch };
    const r = noiseReport(state, locale);
    for (const [key, node] of Object.entries(numeric)) setError(node, r.fields[key]);
    numeric.kv.querySelector('.hint').textContent = String(state.maxRpm).trim() ? t.kvUnused : t.kvHint;
    show(result, r, t);
  };
  const number = (key, label, hint, wide) => (numeric[key] = input(label, state[key], (v) => update({ [key]: v }), { hint, wide }));
  const again = (patch) => { state = { ...state, ...patch }; render(form, result, locale); };

  const out = el('p', { className: 'message' });
  out.setAttribute('aria-live', 'polite');
  const convert = (patch) => { converter = { ...converter, ...patch }; out.textContent = erpmLine(converter.value, converter.poles, locale).text; };
  const converterBox = el('details', { className: 'advanced', open: form.querySelector('details.advanced')?.open ?? false }, el('summary', { textContent: t.converterTitle }),
    el('p', { className: 'help', textContent: t.converterNote }), input('eRPM', converter.value, (value) => convert({ value })), input(t.poles, converter.poles, (poles) => convert({ poles })), out);
  convert({});

  form.replaceChildren(
    number('kv', t.kv, t.kvHint), number('cells', t.cells), number('cellV', t.cellV, t.cellVHint), number('idle', t.idle, t.idleHint),
    slider(t.load, state.load, { min: 0.5, max: 0.95, step: 0.01 }, (n) => t.dec(n, 2), (load) => update({ load }), { hint: t.loadHint, wide: true }),
    number('maxRpm', t.maxRpm, t.maxRpmHint, true),
    select(t.blades, state.blades, whole(2, 6), (v) => update({ blades: Number(v) })), number('poles', t.poles, t.polesHint),
    select(t.loop, state.loop, LOOP_RATES.map((n) => ({ value: n, label: `${t.dec(n / 1000, n % 1000 ? 1 : 0)} kHz` })), (v) => update({ loop: Number(v) }), { hint: t.loopHint }),
    select(t.harmonicsCount, state.harmonics, whole(1, 3), (v) => update({ harmonics: Number(v) })),
    modes(t.filter, state.rpmFilter ? 'on' : 'off', [{ value: 'on', label: t.on }, { value: 'off', label: t.off }], (v) => again({ rpmFilter: v === 'on' })),
    slider(t.throttle, state.throttle, { min: 0, max: 100, step: 1 }, (n) => `${n}%`, (throttle) => update({ throttle }), { hint: t.throttleHint, wide: true }),
    el('div', { className: 'actions' }, button(t.reset, () => again(DEFAULTS))), converterBox);
  update({});
}

function show(result, r, t) {
  if (!r.ok) { result.replaceChildren(el('p', { className: 'message', textContent: r.message }), el('p', { className: 'note', textContent: r.estimate })); return; }
  const parts = [el('h2', { textContent: t.chartTitle }), table(t.tableLabel, r.tableHead, r.table), resultRows(r.rows), el('h3', { textContent: t.check }),
    el('ul', { className: 'lines' }, ...r.checks.map((c) => { const li = el('li', { className: c.warning ? 'warning' : '', textContent: c.text }); li.dataset.rule = c.id; return li; }))];
  if (r.cli) {
    const copy = button(t.copyCli, async () => { try { await navigator.clipboard.writeText(r.cli); copy.textContent = '✓'; } catch { getSelection().selectAllChildren(pre); } });
    const pre = el('pre', { textContent: r.cli });
    parts.push(el('h3', { textContent: r.cliTitle }), pre, el('div', { className: 'actions' }, copy), el('p', { className: 'note', textContent: t.cliNote }));
  }
  parts.push(el('p', { className: 'note', textContent: r.estimate }));
  result.replaceChildren(...parts);
}
