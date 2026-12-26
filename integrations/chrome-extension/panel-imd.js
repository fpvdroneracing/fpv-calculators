// FPV frequency and IMD calculator. All results come from lib/imd (packages/core/src/imd).
import { ANALOG_BAND_IDS, CHANNELS_CHECKED, LIMITS, MAX_ROWS, ONBOARD_SYSTEMS, PAGE, PILOT_COUNTS, VIDEO_SYSTEMS, defaultState, formatSets, getSystem, imdReport, imdText, inLimits, isCustom, newRow, searchRequest } from './lib/imd/index.js';
import { button, check, el, input, list, modes, select, setError, table } from './ui.js';

export { PAGE };
let state = defaultState();
let worker = null;
const ORDER = ['R1', 'R3', 'R6', 'R8', 'R2', 'R4', 'R5', 'R7'];

export function render(form, result, locale) {
  const t = imdText(locale), find = state.mode === 'find';
  const again = () => render(form, result, locale);
  const show = () => (find ? showSets(result, locale, again) : showResult(result, locale));
  const set = (patch, rebuild = true) => { state = { ...state, ...patch }; if (rebuild) again(); else show(); };
  const setRow = (i, patch, rebuild) => set({ rows: state.rows.map((r, k) => (k === i ? { ...r, ...patch } : r)) }, rebuild);
  const toggle = (all, item, on) => (on ? [...all, item] : all.filter((x) => x !== item));
  // Number field with limits: the message changes while typing, the field itself stays.
  const limited = (label, limit, value, apply, extra) => {
    const message = (v) => (inLimits(limit, v) ? null : t.range(...LIMITS[limit]));
    const node = input(label, value, (v) => { setError(node, message(v)); apply(v); }, { ...extra, error: message(value) });
    return node;
  };

  const parts = [modes(t.mode, state.mode, [{ value: 'evaluate', label: t.modeEvaluate }, { value: 'find', label: t.modeFind }], (mode) => set({ mode }))];
  if (find) {
    parts.push(select(t.pilots, state.pilots, PILOT_COUNTS.map((n) => ({ value: n, label: String(n) })), (v) => set({ pilots: Number(v) }), { hint: t.pilotsHint }));
    parts.push(el('fieldset', {}, el('legend', { textContent: t.bands }), el('div', { className: 'checks' },
      ...ANALOG_BAND_IDS.map((b) => check(b, state.bands.includes(b), (on) => { const bands = toggle(state.bands, b, on); set({ bands: bands.length ? bands : state.bands }); })))));
  }
  parts.push(el('p', { className: 'help', textContent: find ? t.findHelp : t.evaluateHelp }));
  state.rows.forEach((row, i) => {
    const system = getSystem(row.system);
    const channel = isCustom(row)
      ? limited(t.frequency, 'custom', row.channel, (v) => setRow(i, { channel: v }, false))
      : select(t.channel, row.channel, system.channels.map((c) => ({ value: c.id, label: `${c.id} · ${t.n(c.mhz)}` })), (v) => setRow(i, { channel: v }));
    const remove = button('×', () => set({ rows: state.rows.filter((_, k) => k !== i) }), { disabled: state.rows.length === 1, title: t.removePilot(i + 1), className: 'remove' });
    remove.setAttribute('aria-label', t.removePilot(i + 1));
    const node = el('div', { className: 'pilot' },
      select(t.systemLabel(i + 1), row.system, VIDEO_SYSTEMS.map((s) => ({ value: s.id, label: t.systems[s.id] ?? s.name })), (v) => setRow(i, { ...newRow(v), locked: row.locked })),
      channel, limited(t.width, 'bandwidth', row.bandwidth, (v) => setRow(i, { bandwidth: v }, false)), remove);
    if (find) node.append(check(t.locked, row.locked, (locked) => setRow(i, { locked })));
    parts.push(node);
  });
  if (state.rows.some((r) => getSystem(r.system).kind === 'digital')) parts.push(el('p', { className: 'help', textContent: t.digitalHint }));
  parts.push(el('div', { className: 'actions' },
    button(t.addPilot, () => set({ rows: [...state.rows, newRow('an', ORDER.find((c) => !state.rows.some((r) => r.channel === c)))] }), { disabled: state.rows.length >= MAX_ROWS }),
    button(t.reset, () => set(defaultState()))));
  if (!find) {
    parts.push(el('fieldset', {}, el('legend', { textContent: t.otherSystems }), el('div', { className: 'checks two' },
      ...ONBOARD_SYSTEMS.map((s) => check(`${t.onboard[s.id] ?? s.name}${s.transmits ? '' : ` ${t.receiver}`}`, state.onboard.includes(s.id), (on) => set({ onboard: toggle(state.onboard, s.id, on) }))),
      check(t.lowVideo, state.lowVideo, (lowVideo) => set({ lowVideo })))));
    if (state.lowVideo) parts.push(limited(t.lowVideoFrequency, 'lowVideo', state.lowVideoMhz, (v) => set({ lowVideoMhz: v }, false), { wide: true }));
  }
  const open = form.querySelector('details.advanced')?.open ?? false;
  parts.push(el('details', { className: 'advanced', open }, el('summary', { textContent: t.advanced }),
    limited(t.threshold, 'threshold', state.threshold, (v) => set({ threshold: v }, false), { hint: t.thresholdHint }),
    limited(t.spacing, 'spacing', state.spacing, (v) => set({ spacing: v }, false), { hint: t.spacingHint }),
    limited(t.guard, 'guard', state.guard, (v) => set({ guard: v }, false), { hint: t.guardHint })));
  parts.push(el('p', { className: 'help', textContent: t.tablesNote(CHANNELS_CHECKED) }));
  form.replaceChildren(...parts);
  show();
}

function showResult(result, locale) {
  stop();
  const t = imdText(locale), r = imdReport(state, locale);
  if (!r.ok) { result.replaceChildren(el('p', { className: 'message', textContent: r.message })); return; }
  const parts = [
    el('p', { className: `headline ${r.evaluation.status.toLowerCase()}`, textContent: r.headline }),
    el('p', { className: 'message', textContent: r.verdict }), el('p', { className: 'message', textContent: r.harmonicsSummary }),
  ];
  if (r.changes.length) parts.push(el('h3', { textContent: t.whatToChange }), list(r.changes));
  if (r.products.length) parts.push(el('h3', { textContent: t.intermodulation }), table(t.intermodulation, t.productHead, r.products));
  if (r.harmonics.length) parts.push(el('h3', { textContent: t.harmonics }), table(t.harmonics, t.harmonicHead, r.harmonics));
  parts.push(el('p', { className: 'note', textContent: r.modelNote }));
  result.replaceChildren(...parts);
}

/** Ends a running search, also when the user leaves this calculator. */
export function stop() { worker?.terminate(); worker = null; }

// The search tries every combination, up to about a second for six pilots, so it runs in a worker.
function showSets(result, locale, again) {
  stop();
  const t = imdText(locale), asked = searchRequest(state, locale), current = state;
  const say = (text) => result.replaceChildren(el('h2', { textContent: t.bestSets(state.pilots) }), el('p', { className: 'message', textContent: text }));
  if (asked.message) { say(asked.message); return; }
  say(t.searching);
  worker = new Worker(new URL('./search-worker.js', import.meta.url), { type: 'module' });
  worker.onerror = () => say(t.searchFailed);
  worker.onmessage = (e) => {
    stop();
    if (!e.data.length) { say(t.noSet); return; }
    const locked = current.rows.filter((r) => r.locked);
    result.replaceChildren(el('h2', { textContent: t.bestSets(current.pilots) }), ...formatSets(current, e.data, locale).map((s, i) => el('div', { className: 'set' },
      el('p', { className: 'channels', textContent: s.channels }), el('p', { textContent: s.frequencies }), el('p', { textContent: s.result }),
      button(t.useSet, () => { state = { ...current, mode: 'evaluate', rows: [...locked, ...e.data[i].free.map((c) => newRow('an', c.id))] }; again(); }))));
  };
  worker.postMessage(asked.request);
}
