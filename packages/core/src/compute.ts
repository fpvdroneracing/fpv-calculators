// Input checks and result sets for the five calculators. They follow the calculator forms on
// fpvdrone.racing/tools: the same limits, the same values, so an app built on this file shows the same numbers.
import { LIGHT_EV100, meteredShutterFromEv, pickNd, targetShutter, type LightPreset, type NdPick } from "./nd.js";
import { flightPlan, footprint, gsdCm, heightForGsd, type CameraSpec, type FlightPlan } from "./gsd.js";
import { BAND_NOTES, allowedLossDb, eirpMw, fresnelMidRadiusM, maxRangeKm } from "./range.js";
import { flightMinutes, hoverCurrentA, packVoltage, packWh, type Chemistry } from "./flighttime.js";
import { machFraction, noLoadRpm, tipSpeedMs } from "./kv.js";
import { cameraPresets } from "./camera-presets.js";

export type ComputeError = "invalid" | "overlapInvalid" | "usableInvalid";
export type Computed<T> = { ok: true; value: T } | { ok: false; error: ComputeError };

const bad = (error: ComputeError = "invalid"): { ok: false; error: ComputeError } => ({ ok: false, error });
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const pos = (v: unknown): v is number => num(v) && v > 0;

// ND filter

export const ND_MAX_STOPS = 10.5; // above ND1000 the form says "stack filters"

export type NdInput =
  | { mode: "known"; fps: number; angle?: number; shutterDenominator: number } // camera shows 1/shutterDenominator s
  | { mode: "light"; fps: number; angle?: number; light: LightPreset; aperture: number; iso: number };

export interface NdResult {
  mode: "known" | "light";
  targetS: number;
  meteredS: number;
  pick: NdPick;
  stopsToRemove: number; // never below 0
  noFilter: boolean;
  tooStrong: boolean;
}

export function computeNd(i: NdInput): Computed<NdResult> {
  const angle = i.angle ?? 180;
  if (!pos(i.fps) || !num(angle) || angle < 1 || angle > 360) return bad();
  const targetS = targetShutter(i.fps, angle);
  let meteredS: number;
  if (i.mode === "known") {
    if (!pos(i.shutterDenominator)) return bad();
    meteredS = 1 / i.shutterDenominator;
  } else if (i.mode === "light") {
    if (!(i.light in LIGHT_EV100) || !pos(i.aperture) || !pos(i.iso)) return bad();
    meteredS = meteredShutterFromEv(LIGHT_EV100[i.light], i.aperture, i.iso);
  } else return bad();
  if (!pos(meteredS)) return bad();
  const pick = pickNd(meteredS, targetS);
  return {
    ok: true,
    value: {
      mode: i.mode,
      targetS,
      meteredS,
      pick,
      stopsToRemove: Math.max(0, pick.stops),
      noFilter: pick.factor === null,
      tooStrong: pick.stops > ND_MAX_STOPS,
    },
  };
}

// GSD

export interface GsdInput {
  camera: CameraSpec | string; // a camera spec, or the id of a preset from cameraPresets
  mode: "height" | "gsd";
  heightM?: number; // mode "height": flight height above the ground
  targetGsdCm?: number; // mode "gsd": wanted GSD in cm/px
  frontOverlapPct?: number; // 0–94, default 75
  sideOverlapPct?: number; // 0–94, default 65
  areaHa?: number; // default 1
}

export interface GsdResult {
  gsdCm: number;
  heightM: number;
  footprint: { widthM: number; heightM: number };
  plan: FlightPlan;
  areaHa: number;
  photosTotal: number;
  approximatePreset: boolean; // true when the preset's focal length is not an official figure
}

export function computeGsd(i: GsdInput): Computed<GsdResult> {
  const preset = typeof i.camera === "string" ? cameraPresets.find((p) => p.id === i.camera) : undefined;
  if (typeof i.camera === "string" && !preset) return bad();
  const c = preset ?? i.camera;
  if (typeof c !== "object" || c === null) return bad();
  const cam: CameraSpec = {
    sensorWidthMm: c.sensorWidthMm,
    sensorHeightMm: c.sensorHeightMm,
    focalMm: c.focalMm,
    imageWidthPx: c.imageWidthPx,
    imageHeightPx: c.imageHeightPx,
  };
  const front = i.frontOverlapPct ?? 75;
  const side = i.sideOverlapPct ?? 65;
  const areaHa = i.areaHa ?? 1;
  const camOk = Object.values(cam).every(pos);
  const overlapOk = num(front) && num(side) && front >= 0 && front <= 94 && side >= 0 && side <= 94;
  if (camOk && !overlapOk) return bad("overlapInvalid");
  if (!camOk || !num(areaHa) || areaHa < 0) return bad();
  const input = i.mode === "height" ? i.heightM : i.mode === "gsd" ? i.targetGsdCm : undefined;
  if (!pos(input)) return bad();
  const heightM = i.mode === "height" ? input : heightForGsd(cam, input);
  const plan = flightPlan(cam, heightM, front / 100, side / 100);
  return {
    ok: true,
    value: {
      gsdCm: gsdCm(cam, heightM),
      heightM,
      footprint: footprint(cam, heightM),
      plan,
      areaHa,
      photosTotal: Math.round(plan.photosPerHectare * areaHa),
      approximatePreset: preset?.approximate ?? false,
    },
  };
}

// FPV range

export interface RangeInput {
  freqMhz: number;
  txPowerMw: number;
  txGainDbi?: number; // default 2
  rxGainDbi?: number; // default 2
  rxSensitivityDbm?: number; // default -90
  fadeMarginDb?: number; // default 10
}

export type Band = keyof typeof BAND_NOTES;

export interface RangeResult {
  allowedLossDb: number;
  rangeKm: number;
  fresnelM: number;
  fresnel60M: number;
  eirpMw: number;
  band: Band;
}

export function computeRange(i: RangeInput): Computed<RangeResult> {
  const input = {
    freqMhz: i.freqMhz,
    txPowerMw: i.txPowerMw,
    txGainDbi: i.txGainDbi ?? 2,
    rxGainDbi: i.rxGainDbi ?? 2,
    rxSensitivityDbm: i.rxSensitivityDbm ?? -90,
    fadeMarginDb: i.fadeMarginDb ?? 10,
  };
  if (!pos(input.freqMhz) || !pos(input.txPowerMw) || !num(input.txGainDbi) || !num(input.rxGainDbi)) return bad();
  if (!num(input.rxSensitivityDbm) || !num(input.fadeMarginDb) || input.fadeMarginDb < 0) return bad();
  const rangeKm = maxRangeKm(input);
  if (!pos(rangeKm)) return bad();
  const fresnelM = fresnelMidRadiusM(rangeKm, input.freqMhz / 1000);
  const key = String(input.freqMhz);
  return {
    ok: true,
    value: {
      allowedLossDb: allowedLossDb(input),
      rangeKm,
      fresnelM,
      fresnel60M: fresnelM * 0.6,
      eirpMw: eirpMw(input.txPowerMw, input.txGainDbi),
      band: key in BAND_NOTES && key !== "custom" ? (key as Band) : "custom",
    },
  };
}

// Flight time

export type FlightInput = {
  capacityMah: number;
  cells: number; // cells in series, 1–14
  chemistry?: Chemistry; // default "lipo"
  usablePct?: number; // 10–100, default 80
} & ({ mode: "current"; avgCurrentA: number } | { mode: "weight"; weightG: number; efficiencyGPerW: number });

export interface FlightResult {
  minutes: number;
  clock: string; // m:ss
  voltage: number;
  wh: number;
  amps: number;
}

export function computeFlight(i: FlightInput): Computed<FlightResult> {
  const usable = i.usablePct ?? 80;
  const chemistry = i.chemistry ?? "lipo";
  let voltage: number;
  try {
    voltage = packVoltage(i.cells, chemistry);
  } catch {
    return bad();
  }
  if (!pos(voltage) || !pos(i.capacityMah)) return bad();
  if (!num(usable) || usable < 10 || usable > 100) return bad("usableInvalid");
  let amps: number;
  if (i.mode === "current") amps = i.avgCurrentA;
  else if (i.mode === "weight") {
    if (!pos(i.weightG) || !pos(i.efficiencyGPerW)) return bad();
    amps = hoverCurrentA(i.weightG, i.efficiencyGPerW, voltage);
  } else return bad();
  if (!pos(amps)) return bad();
  const minutes = flightMinutes(i.capacityMah, usable / 100, amps);
  const total = Math.round(minutes * 60);
  return {
    ok: true,
    value: {
      minutes,
      clock: `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`,
      voltage,
      wh: packWh(i.capacityMah, voltage),
      amps,
    },
  };
}

// Motor KV

export interface KvInput {
  kv: number;
  cells: number;
  cellVoltage?: number; // default 4.2 (LiPo full)
  propInch: number;
}

export interface KvResult {
  packV: number;
  rpm: number;
  tipMs: number;
  tipKmh: number;
  machPct: number;
}

export function computeKv(i: KvInput): Computed<KvResult> {
  const cellV = i.cellVoltage ?? 4.2;
  if (!pos(i.kv) || !pos(i.cells) || !pos(cellV) || !pos(i.propInch)) return bad();
  const packV = i.cells * cellV;
  const rpm = noLoadRpm(i.kv, packV);
  const tipMs = tipSpeedMs(rpm, i.propInch);
  return { ok: true, value: { packV, rpm, tipMs, tipKmh: tipMs * 3.6, machPct: machFraction(tipMs) * 100 } };
}
