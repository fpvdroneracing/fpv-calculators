// The result as fpvdrone.racing/tools/motor-noise-filter-calculator shows it: table, values, checks and CLI lines.
import { BF_VERSION } from "./bf-defaults.js";
import { calculate, DEFAULTS, LIMITS, LOOP_RATES, num, validate, type FieldError, type NoiseInputs, type NoiseResult, type NumericField } from "./inputs.js";
import { PAGE } from "./page.js";
import { erpm, rpmFromErpm, telemetryValue } from "./rpm.js";
import { applyRules, cliSnippet, type RuleId } from "./rules.js";
import { noiseText, type NoiseText } from "./text.js";

export type Locale = "en" | "ro";
export interface Row {
  label: string;
  value: string;
}
/** Same fields as the form. Text fields also take numbers. */
export type NoiseInput = Partial<{ [K in keyof NoiseInputs]: NoiseInputs[K] extends string ? string | number : NoiseInputs[K] }>;

export interface NoiseReport {
  title: string;
  ok: boolean;
  /** Present when ok is false: what to fix. */
  message?: string;
  /** Message for every field that needs a correction. */
  fields: Partial<Record<NumericField, string>>;
  values?: NoiseResult;
  tableHead: string[];
  /** One line per harmonic, in the order of tableHead. */
  table: string[][];
  rows: Row[];
  checks: { id: RuleId; warning: boolean; text: string }[];
  /** Lines for the Betaflight CLI, null when the RPM filter is off. */
  cli: string | null;
  cliTitle: string;
  estimate: string;
  limitations: readonly string[];
  disclaimer: string;
  url: string;
}

const WARNINGS = new Set<RuleId>(["R3", "R4", "R5", "R6", "R7"]);

function errorText(t: NoiseText, field: NumericField, error: FieldError): string {
  if (error !== "range") return t.errors[error];
  const [lo, hi] = LIMITS[field].map((n) => (Number.isInteger(n) ? t.int(n) : t.dec(n, 2)));
  return t.range(lo, hi);
}

/** Missing fields take the defaults of the page. Returns null when a choice field is outside its options. */
export function completeInputs(input: NoiseInput): NoiseInputs | null {
  if (typeof input !== "object" || input === null) return null;
  const s = { ...DEFAULTS, ...input };
  const i = { ...s, kv: String(s.kv), cells: String(s.cells), cellV: String(s.cellV), maxRpm: String(s.maxRpm), idle: String(s.idle), poles: String(s.poles) } as NoiseInputs;
  const within = (n: number, lo: number, hi: number) => Number.isFinite(n) && n >= lo && n <= hi;
  const whole = (n: number, lo: number, hi: number) => Number.isInteger(n) && within(n, lo, hi);
  return within(i.load, 0.5, 0.95) && whole(i.blades, 2, 6) && whole(i.harmonics, 1, 3) && within(i.throttle, 0, 100) && LOOP_RATES.includes(i.loop) && typeof i.rpmFilter === "boolean" ? i : null;
}

/** noiseReport({ kv: 1950, cells: 6 }) */
export function noiseReport(input: NoiseInput = {}, locale: Locale = "en"): NoiseReport {
  const t = noiseText(locale);
  const page = PAGE[locale];
  const base = { title: page.title, cliTitle: t.cliTitle(BF_VERSION), estimate: t.estimate, limitations: page.limitations, disclaimer: page.disclaimer, url: PAGE.url[locale] };
  const i = completeInputs(input);
  const result = i && calculate(i);
  if (!i || !result) {
    const errors = i ? validate(i) : {};
    const fields = Object.fromEntries(Object.entries(errors).map(([f, e]) => [f, errorText(t, f as NumericField, e)]));
    return { ...base, ok: false, message: t.fixToSee, fields, tableHead: [], table: [], rows: [], checks: [], cli: null };
  }
  const poles = num(i.poles);
  const row = (label: string, value: number): Row => ({ label, value: t.int(value) });
  return {
    ...base,
    ok: true,
    fields: {},
    values: result,
    tableHead: t.tableHead(i.throttle),
    table: result.bands.map((b) => [
      `${b.order}×${b.order === 1 ? ` (${t.fundamental})` : ""}${b.bladePass ? ` · ${t.bladePass}` : ""}`,
      t.int(b.idleHz),
      t.int(b.markerHz),
      t.int(b.maxHz),
      b.tracked ? t.yes : t.no,
      b.status === "OK" ? t.ok : b.status === "ALIAS" ? t.alias(t.int(b.aliasHz as number)) : t.limit,
    ]),
    rows: [
      ...(result.noLoad !== null ? [row(t.noLoad, result.noLoad)] : []),
      row(t.maxResult, result.maxRpm),
      row(t.idleResult, result.idleRpm),
      row(t.erpmMax, erpm(result.maxRpm, poles)),
      row(t.telemetry, telemetryValue(erpm(result.maxRpm, poles))),
    ],
    checks: applyRules({ bands: result.bands, rpmFilter: i.rpmFilter, loopHz: i.loop }).map((r) => ({ id: r.id, warning: WARNINGS.has(r.id), text: `${WARNINGS.has(r.id) ? t.warning : ""}${t.rules[r.id](r.values)}` })),
    cli: cliSnippet(i.rpmFilter, poles, i.harmonics),
  };
}

/** eRPM converter: "36,855 RPM = 614 Hz", or what to fix. */
export function erpmLine(value: string | number, poles: string | number, locale: Locale = "en"): { ok: boolean; text: string } {
  const t = noiseText(locale);
  const v = num(String(value)), p = num(String(poles));
  if (!(v > 0 && p >= 2 && p % 2 === 0)) return { ok: false, text: t.converterError };
  const rpm = rpmFromErpm(v, p);
  return { ok: true, text: `${t.int(rpm)} RPM = ${t.int(rpm / 60)} Hz` };
}
