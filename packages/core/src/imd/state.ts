import { bandOf } from "./bands.js";
import { ANALOG_BAND_IDS, getSystem, LOW_VIDEO_BANDWIDTH, ONBOARD_SYSTEMS, type AnalogBand } from "./channels.js";
import type { Radio } from "./harmonics.js";
import { DEFAULT_PARAMS, type ImdParams, type Tx } from "./imd.js";

export const MAX_ROWS = 8;
export const PILOT_COUNTS = [2, 3, 4, 5, 6];

export interface Row {
  system: string;
  channel: string; // channel id, or the typed frequency for a custom system
  bandwidth: string;
  locked: boolean;
}
export interface ImdState {
  mode: "evaluate" | "find";
  rows: Row[];
  onboard: string[];
  lowVideo: boolean;
  lowVideoMhz: string;
  threshold: string;
  spacing: string;
  guard: string;
  pilots: number;
  bands: AnalogBand[];
}

export const newRow = (system: string, channel?: string, bandwidth?: number): Row => {
  const s = getSystem(system)!;
  return { system, channel: channel ?? s.channels[0]?.id ?? "5800", bandwidth: String(bandwidth ?? s.bandwidth), locked: false };
};

export const defaultState = (): ImdState => ({
  mode: "evaluate",
  rows: ["R1", "R3", "R6", "R8"].map((id) => newRow("an", id)),
  onboard: ["c24", "gnss"],
  lowVideo: false,
  lowVideoMhz: "1280",
  threshold: String(DEFAULT_PARAMS.thresholdMhz),
  spacing: String(DEFAULT_PARAMS.minSpacingMhz),
  guard: "10",
  pilots: 4,
  bands: ["R", "F"],
});

export const LIMITS = { custom: [5500, 6100], bandwidth: [5, 80], lowVideo: [1000, 1400], threshold: [10, 60], spacing: [20, 60], guard: [0, 50] } as const;
export type LimitKey = keyof typeof LIMITS;

export const num = (raw: string): number => (raw.trim() === "" ? NaN : Number(raw.trim().replace(",", ".")));
export const inLimits = (key: LimitKey, raw: string): boolean => num(raw) >= LIMITS[key][0] && num(raw) <= LIMITS[key][1];
export const isCustom = (row: Row): boolean => getSystem(row.system)!.channels.length === 0;

export function rowTx(row: Row): Tx | null {
  const system = getSystem(row.system)!;
  const custom = isCustom(row);
  const mhz = custom ? num(row.channel) : system.channels.find((c) => c.id === row.channel)?.mhz;
  if (mhz === undefined || (custom && !inLimits("custom", row.channel)) || !inLimits("bandwidth", row.bandwidth)) return null;
  return { mhz, bandwidth: num(row.bandwidth), kind: system.kind };
}

export const rowLabel = (row: Row): string => (isCustom(row) ? `${row.channel} MHz` : row.channel);

export function paramsOf(state: ImdState): ImdParams | null {
  if (!inLimits("threshold", state.threshold) || !inLimits("spacing", state.spacing)) return null;
  return { thresholdMhz: num(state.threshold), minSpacingMhz: num(state.spacing) };
}

export function radiosOf(state: ImdState, set: Tx[]): Radio[] {
  const radios: Radio[] = set.map((t, i) => ({ id: `p${i}`, name: `Pilot ${i + 1} (${rowLabel(state.rows[i])})`, band: bandOf(t.mhz, t.bandwidth), transmits: true, row: true }));
  for (const s of ONBOARD_SYSTEMS) if (state.onboard.includes(s.id)) radios.push({ id: s.id, name: s.name, band: { lo: s.lo, hi: s.hi }, transmits: s.transmits });
  if (state.lowVideo && inLimits("lowVideo", state.lowVideoMhz))
    radios.push({ id: "lv", name: `Video ${num(state.lowVideoMhz)} MHz`, band: bandOf(num(state.lowVideoMhz), LOW_VIDEO_BANDWIDTH), transmits: true });
  return radios;
}

export function serialize(s: ImdState): string {
  return new URLSearchParams({
    m: s.mode === "find" ? "f" : "e",
    r: s.rows.map((r) => [r.system, r.channel, r.bandwidth, r.locked ? 1 : 0].join("_")).join("~"),
    o: s.onboard.join("_"),
    ...(s.lowVideo ? { lv: s.lowVideoMhz } : {}),
    t: s.threshold,
    s: s.spacing,
    g: s.guard,
    n: String(s.pilots),
    b: s.bands.join(""),
  }).toString();
}

const NUMBER = /^[\d.,]{0,7}$/;

export function parse(q: URLSearchParams): ImdState {
  const base = defaultState();
  const text = (key: string, fallback: string) => {
    const v = q.get(key);
    return v !== null && NUMBER.test(v) ? v : fallback;
  };
  const rows = (q.get("r") ?? "")
    .split("~")
    .map((part) => part.split("_"))
    .filter(([system, channel, bw]) => {
      const s = getSystem(system);
      return s && channel !== undefined && NUMBER.test(bw ?? "") && (s.channels.length ? s.channels.some((c) => c.id === channel) : NUMBER.test(channel));
    })
    .slice(0, MAX_ROWS)
    .map(([system, channel, bandwidth, locked]) => ({ system, channel, bandwidth, locked: locked === "1" }));
  const pilots = Number(q.get("n"));
  const bands = ANALOG_BAND_IDS.filter((b) => q.get("b")?.includes(b));
  return {
    mode: q.get("m") === "f" ? "find" : "evaluate",
    rows: rows.length ? rows : base.rows,
    onboard: q.has("o") ? ONBOARD_SYSTEMS.map((s) => s.id).filter((id) => q.get("o")!.split("_").includes(id)) : base.onboard,
    lowVideo: q.has("lv"),
    lowVideoMhz: text("lv", base.lowVideoMhz),
    threshold: text("t", base.threshold),
    spacing: text("s", base.spacing),
    guard: text("g", base.guard),
    pilots: PILOT_COUNTS.includes(pilots) ? pilots : base.pilots,
    bands: bands.length ? bands : base.bands,
  };
}
