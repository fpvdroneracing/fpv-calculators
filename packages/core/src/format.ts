// Result lines with the rounding and wording of fpvdrone.racing/tools (English and Romanian),
// and `report`, which returns them together with the factors and the no-liability note.
import { formatShutter, ndStops } from "./nd.js";
import { BAND_NOTES } from "./range.js";
import { LABELS } from "./labels.js";
import { TOOL_TEXTS, type Locale, type ToolKey } from "./texts.js";
import {
  computeFlight, computeGsd, computeKv, computeNd, computeRange,
  type Computed, type FlightInput, type FlightResult, type GsdInput, type GsdResult, type KvInput, type KvResult,
  type NdInput, type NdResult, type RangeInput, type RangeResult,
} from "./compute.js";

export interface Row { label: string; value: string }
export interface Lines { rows: Row[]; notes: string[] }

const tag = (l: Locale) => (l === "ro" ? "ro-RO" : "en-GB");
const fmt = (l: Locale, n: number, digits: number) =>
  new Intl.NumberFormat(tag(l), { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

/** Fills "{name}" and "{name, plural, one {# x} other {# y}}" placeholders. */
export function fill(template: string, values: Record<string, number>, locale: Locale): string {
  const plural = template.replace(/\{(\w+), plural, ((?:\w+ \{[^{}]*\}\s*)+)\}/g, (_, name: string, forms: string) => {
    const n = values[name];
    const map: Record<string, string> = {};
    for (const m of forms.matchAll(/(\w+) \{([^{}]*)\}/g)) map[m[1]] = m[2];
    const form = map[new Intl.PluralRules(tag(locale)).select(n)] ?? map.other ?? "";
    return form.replace(/#/g, String(n));
  });
  return plural.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
}

export function ndLines(r: NdResult, l: Locale): Lines {
  const t = LABELS[l].nd;
  const filter = (factor: number) => fill(t.filterLabel, { factor, stops: Math.round(ndStops(factor)) }, l);
  const rows: Row[] = [{ label: t.target, value: formatShutter(r.targetS) }];
  if (r.mode === "light") rows.push({ label: t.metered, value: formatShutter(r.meteredS) });
  rows.push({ label: t.stopsNeeded, value: `${fmt(l, r.stopsToRemove, 1)} ${t.stopsUnit}` });
  const notes: string[] = [];
  if (r.noFilter) notes.push(t.noFilter);
  else if (r.tooStrong) notes.push(t.tooStrong);
  else {
    rows.push({ label: t.recommended, value: filter(r.pick.factor!) });
    rows.push({ label: t.withFilter, value: formatShutter(r.pick.resultShutterS) });
    if (r.pick.weaker) rows.push({ label: t.weaker, value: filter(r.pick.weaker) });
    if (r.pick.stronger) rows.push({ label: t.stronger, value: filter(r.pick.stronger) });
  }
  return { rows, notes };
}

export function gsdLines(r: GsdResult, l: Locale): Lines {
  const t = LABELS[l].gsd;
  return {
    rows: [
      { label: t.gsdResult, value: `${fmt(l, r.gsdCm, 2)} ${t.gsdUnit}` },
      { label: t.heightResult, value: `${fmt(l, r.heightM, 1)} m` },
      { label: t.footprint, value: `${fmt(l, r.footprint.widthM, 1)} × ${fmt(l, r.footprint.heightM, 1)} m` },
      { label: t.photoSpacing, value: `${fmt(l, r.plan.photoSpacingM, 1)} m` },
      { label: t.lineSpacing, value: `${fmt(l, r.plan.lineSpacingM, 1)} m` },
      { label: t.perHectare, value: fmt(l, Math.round(r.plan.photosPerHectare), 0) },
      { label: t.photosTotal, value: fmt(l, r.photosTotal, 0) },
    ],
    notes: r.approximatePreset ? [t.approximate] : [],
  };
}

export function rangeLines(r: RangeResult, l: Locale): Lines {
  const t = LABELS[l].range;
  const km = `${fmt(l, r.rangeKm, 2)} km`;
  return {
    rows: [
      { label: t.allowedLoss, value: `${fmt(l, r.allowedLossDb, 1)} dB` },
      { label: t.range, value: r.rangeKm < 1 ? `${km} (≈ ${fmt(l, r.rangeKm * 1000, 0)} m)` : km },
      { label: t.fresnel, value: `${fmt(l, r.fresnelM, 1)} m` },
      { label: t.fresnel60, value: `${fmt(l, r.fresnel60M, 1)} m` },
      { label: t.eirp, value: `${fmt(l, r.eirpMw, r.eirpMw < 100 ? 1 : 0)} mW` },
    ],
    notes: [BAND_NOTES[r.band][l]],
  };
}

export function flightLines(r: FlightResult, l: Locale): Lines {
  const t = LABELS[l].flight;
  return {
    rows: [
      { label: t.time, value: `${fmt(l, r.minutes, 1)} min` },
      { label: t.timeClock, value: `${r.clock} ${t.clockUnit}` },
      { label: t.voltage, value: `${fmt(l, r.voltage, 1)} V` },
      { label: t.energy, value: `${fmt(l, r.wh, 1)} Wh` },
      { label: t.currentUsed, value: `${fmt(l, r.amps, 1)} A` },
    ],
    notes: [],
  };
}

export function kvLines(r: KvResult, l: Locale): Lines {
  const t = LABELS[l].kv;
  return {
    rows: [
      { label: t.packVoltage, value: `${fmt(l, r.packV, 2)} V` },
      { label: t.rpm, value: `${fmt(l, Math.round(r.rpm), 0)} RPM` },
      { label: t.tipMs, value: `${fmt(l, r.tipMs, 1)} m/s` },
      { label: t.tipKmh, value: `${fmt(l, r.tipKmh, 0)} km/h` },
      { label: t.mach, value: `${fmt(l, r.machPct, 1)} %` },
    ],
    notes: [],
  };
}

export interface InputMap { nd: NdInput; gsd: GsdInput; range: RangeInput; flight: FlightInput; kv: KvInput }
export interface ResultMap { nd: NdResult; gsd: GsdResult; range: RangeResult; flight: FlightResult; kv: KvResult }

export interface Report<K extends ToolKey = ToolKey> {
  tool: K;
  title: string;
  ok: boolean;
  /** Present when ok is false: what to fix. */
  message?: string;
  values?: ResultMap[K];
  rows: Row[];
  notes: string[];
  factorsTitle: string;
  factors: readonly string[];
  disclaimer: string;
  url: string;
}

const RUN: { [K in ToolKey]: (i: InputMap[K]) => Computed<ResultMap[K]> } = {
  nd: computeNd, gsd: computeGsd, range: computeRange, flight: computeFlight, kv: computeKv,
};
const LINES: { [K in ToolKey]: (r: ResultMap[K], l: Locale) => Lines } = {
  nd: ndLines, gsd: gsdLines, range: rangeLines, flight: flightLines, kv: kvLines,
};

/** One call per calculator: values, formatted lines, the factors that change real results and the no-liability note. */
export function report<K extends ToolKey>(tool: K, input: InputMap[K], locale: Locale = "en"): Report<K> {
  const text = TOOL_TEXTS[tool][locale];
  const base = {
    tool,
    title: text.title,
    factorsTitle: text.factorsTitle,
    factors: text.factors,
    disclaimer: text.disclaimer,
    url: TOOL_TEXTS[tool].url[locale],
  };
  const c: Computed<ResultMap[K]> = typeof input === "object" && input !== null ? RUN[tool](input) : { ok: false, error: "invalid" };
  if (!c.ok) {
    const L = LABELS[locale];
    const message = c.error === "overlapInvalid" ? L.gsd.overlapInvalid : c.error === "usableInvalid" ? L.flight.usableInvalid : L.invalid;
    return { ...base, ok: false, message, rows: [], notes: [] };
  }
  return { ...base, ok: true, values: c.value, ...LINES[tool](c.value, locale) };
}
