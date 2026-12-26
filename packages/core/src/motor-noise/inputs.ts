import { MOTOR_POLES_MIN } from "./bf-defaults.js";
import { noLoadRpm, throttleRpm } from "./rpm.js";
import { harmonicBands, type HarmonicBand } from "./spectrum.js";

export const LOOP_RATES = [8000, 4000, 3200, 2000, 1600];

export interface NoiseInputs {
  kv: string;
  cells: string;
  cellV: string;
  load: number;
  maxRpm: string;
  idle: string;
  blades: number;
  poles: string;
  loop: number;
  rpmFilter: boolean;
  harmonics: number;
  throttle: number;
}
export const DEFAULTS: NoiseInputs = { kv: "1950", cells: "6", cellV: "4.2", load: 0.75, maxRpm: "", idle: "3000", blades: 3, poles: "14", loop: 4000, rpmFilter: true, harmonics: 3, throttle: 40 };

export const LIMITS = { kv: [100, 30_000], cells: [1, 12], cellV: [3, 4.35], maxRpm: [1000, 150_000], idle: [500, 15_000], poles: [MOTOR_POLES_MIN, 28] } as const;
export type NumericField = keyof typeof LIMITS;

export const num = (raw: string): number => (raw.trim() === "" ? NaN : Number(raw.trim().replace(",", ".")));

export type FieldError = "range" | "integer" | "even" | "idle";

export function validate(i: NoiseInputs): Partial<Record<NumericField, FieldError>> {
  const errors: Partial<Record<NumericField, FieldError>> = {};
  const override = i.maxRpm.trim() !== "";
  const outside = (field: NumericField) => !(num(i[field]) >= LIMITS[field][0] && num(i[field]) <= LIMITS[field][1]);
  for (const field of ["idle", "poles", ...(override ? (["maxRpm"] as const) : (["kv", "cells", "cellV"] as const))] as NumericField[]) if (outside(field)) errors[field] = "range";
  if (!errors.poles && num(i.poles) % 2 !== 0) errors.poles = "even";
  if (!override && !errors.cells && !Number.isInteger(num(i.cells))) errors.cells = "integer";
  const maxKnown = override ? !errors.maxRpm : !errors.kv && !errors.cells && !errors.cellV;
  // Also when the idle value is outside its own range: this message explains more.
  if (maxKnown && num(i.idle) >= maxRpmOf(i)) errors.idle = "idle";
  return errors;
}

export const maxRpmOf = (i: NoiseInputs): number => (i.maxRpm.trim() !== "" ? num(i.maxRpm) : noLoadRpm(num(i.kv), num(i.cells), num(i.cellV)) * i.load);

export interface NoiseResult {
  noLoad: number | null; // not known with an RPM override
  maxRpm: number;
  idleRpm: number;
  markerRpm: number;
  bands: HarmonicBand[];
}

export function calculate(i: NoiseInputs): NoiseResult | null {
  if (Object.keys(validate(i)).length) return null;
  const maxRpm = maxRpmOf(i);
  const idleRpm = num(i.idle);
  const markerRpm = throttleRpm(idleRpm, maxRpm, i.throttle / 100);
  return {
    noLoad: i.maxRpm.trim() !== "" ? null : noLoadRpm(num(i.kv), num(i.cells), num(i.cellV)),
    maxRpm,
    idleRpm,
    markerRpm,
    bands: harmonicBands({ idleRpm, markerRpm, maxRpm, blades: i.blades, loopHz: i.loop, rpmFilter: i.rpmFilter, filterHarmonics: i.harmonics }),
  };
}

export function toHash(i: NoiseInputs): string {
  return new URLSearchParams({ kv: i.kv, s: i.cells, v: i.cellV, lf: String(i.load), max: i.maxRpm, idle: i.idle, b: String(i.blades), p: i.poles, loop: String(i.loop), rf: i.rpmFilter ? "1" : "0", h: String(i.harmonics), t: String(i.throttle) }).toString();
}

export function fromHash(q: URLSearchParams): NoiseInputs {
  const text = (key: string, fallback: string) => {
    const v = q.get(key);
    return v !== null && /^[\d.,]{0,8}$/.test(v) ? v : fallback;
  };
  const pick = (key: string, min: number, max: number, fallback: number) => {
    const v = q.get(key);
    const n = Number(v);
    return v && n >= min && n <= max ? n : fallback;
  };
  const loop = Number(q.get("loop"));
  return {
    kv: text("kv", DEFAULTS.kv),
    cells: text("s", DEFAULTS.cells),
    cellV: text("v", DEFAULTS.cellV),
    load: pick("lf", 0.5, 0.95, DEFAULTS.load),
    maxRpm: text("max", DEFAULTS.maxRpm),
    idle: text("idle", DEFAULTS.idle),
    blades: Math.round(pick("b", 2, 6, DEFAULTS.blades)),
    poles: text("p", DEFAULTS.poles),
    loop: LOOP_RATES.includes(loop) ? loop : DEFAULTS.loop,
    rpmFilter: q.get("rf") !== "0",
    harmonics: Math.round(pick("h", 1, 3, DEFAULTS.harmonics)),
    throttle: Math.round(pick("t", 0, 100, DEFAULTS.throttle)),
  };
}
