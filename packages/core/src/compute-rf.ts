// Input checks and result sets for the radio calculators: Fresnel zone, antenna length and VSWR.
// The limits are the ones of the forms on fpvdrone.racing/tools.
import type { Computed } from "./compute.js";
import { checkClearance, type ClearanceResult } from "./fresnel.js";
import { DEFAULT_K, K_LIMITS, antennaLengths, frequencyForLegMhz, type AntennaLengths } from "./antenna.js";
import { gammaFromPower, gammaFromReturnLoss, gammaFromVswr, matchFromGamma, nearestChannels, type Match, type NearChannel } from "./vswr.js";

const bad = (): { ok: false; error: "invalid" } => ({ ok: false, error: "invalid" });
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const pos = (v: unknown): v is number => num(v) && v > 0;
const zeroUp = (v: unknown): v is number => num(v) && v >= 0;

// Fresnel zone

export const FRESNEL_MAX_DISTANCE_KM = 100;

export interface FresnelInput {
  freqMhz: number;
  distanceKm: number; // pilot to drone, up to 100
  obstacleAtKm: number; // from the pilot, between 0 and distanceKm
  antennaHeightM: number;
  droneHeightM: number;
  obstacleHeightM: number;
}

export type FresnelResult = ClearanceResult;

export function computeFresnel(i: FresnelInput): Computed<FresnelResult> {
  if (!pos(i.freqMhz) || !pos(i.distanceKm) || i.distanceKm > FRESNEL_MAX_DISTANCE_KM) return bad();
  if (!pos(i.obstacleAtKm) || i.obstacleAtKm >= i.distanceKm) return bad();
  if (!zeroUp(i.antennaHeightM) || !zeroUp(i.droneHeightM) || !zeroUp(i.obstacleHeightM)) return bad();
  return {
    ok: true,
    value: checkClearance({
      freqMhz: i.freqMhz, distanceM: i.distanceKm * 1000, obstacleAtM: i.obstacleAtKm * 1000,
      antennaHeightM: i.antennaHeightM, droneHeightM: i.droneHeightM, obstacleHeightM: i.obstacleHeightM,
    }),
  };
}

// Antenna length

export type AntennaInput =
  | { mode: "length"; freqMhz: number; factor?: number } // factor: shortening factor 0.6–1, default 0.95
  | { mode: "frequency"; legMm: number; factor?: number };

export type AntennaResult =
  | ({ mode: "length"; freqMhz: number } & AntennaLengths)
  | { mode: "frequency"; resonantMhz: number };

export function computeAntenna(i: AntennaInput): Computed<AntennaResult> {
  const k = i.factor ?? DEFAULT_K;
  if (!num(k) || k < K_LIMITS[0] || k > K_LIMITS[1]) return bad();
  if (i.mode === "length") {
    if (!pos(i.freqMhz)) return bad();
    return { ok: true, value: { mode: "length", freqMhz: i.freqMhz, ...antennaLengths(i.freqMhz, k) } };
  }
  if (i.mode === "frequency") {
    if (!pos(i.legMm)) return bad();
    return { ok: true, value: { mode: "frequency", resonantMhz: frequencyForLegMhz(i.legMm, k) } };
  }
  return bad();
}

// VSWR and return loss

export const VSWR_CHANNEL_RANGE_MHZ = [900, 6200] as const;

export type VswrInput = (
  | { mode: "vswr"; vswr: number }
  | { mode: "rl"; returnLossDb: number }
  | { mode: "power"; forwardMw: number; reflectedMw: number }
) & { bestMhz?: number }; // where the antenna measures best; adds the closest video channels

/** channels: missing when no frequency was given, null when it is outside VSWR_CHANNEL_RANGE_MHZ. */
export type VswrResult = Match & { channels?: { analog: NearChannel[]; digital: NearChannel[] } | null };

export function computeVswr(i: VswrInput): Computed<VswrResult> {
  let gamma: number;
  if (i.mode === "vswr") {
    if (!num(i.vswr) || i.vswr < 1) return bad();
    gamma = gammaFromVswr(i.vswr);
  } else if (i.mode === "rl") {
    if (!pos(i.returnLossDb)) return bad();
    gamma = gammaFromReturnLoss(i.returnLossDb);
  } else if (i.mode === "power") {
    if (!pos(i.forwardMw) || !zeroUp(i.reflectedMw) || i.reflectedMw >= i.forwardMw) return bad();
    gamma = gammaFromPower(i.forwardMw, i.reflectedMw);
  } else return bad();
  if (!(gamma < 1)) return bad();
  const best = i.bestMhz;
  const inRange = num(best) && best >= VSWR_CHANNEL_RANGE_MHZ[0] && best <= VSWR_CHANNEL_RANGE_MHZ[1];
  const channels = inRange ? nearestChannels(best) : null;
  return { ok: true, value: { ...matchFromGamma(gamma), ...(best === undefined ? {} : { channels }) } };
}
