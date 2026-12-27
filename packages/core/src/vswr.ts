// VSWR, return loss and mismatch loss (pure functions, no UI).
// Γ = (VSWR − 1) / (VSWR + 1); return loss = −20·log10 Γ; reflected power share = Γ²;
// mismatch loss = −10·log10(1 − Γ²). Nearest video channels use the same tables as the channel calculator.

import { ANALOG_BANDS, VIDEO_SYSTEMS } from "./imd/channels.js";

export function gammaFromVswr(vswr: number): number {
  if (!(vswr >= 1)) throw new RangeError("VSWR must be >= 1");
  return (vswr - 1) / (vswr + 1);
}

export function gammaFromReturnLoss(rlDb: number): number {
  if (!(rlDb > 0)) throw new RangeError("return loss must be > 0 dB");
  return 10 ** (-rlDb / 20);
}

export function gammaFromPower(forward: number, reflected: number): number {
  if (!(forward > 0) || !(reflected >= 0) || !(reflected < forward)) throw new RangeError("reflected power must be less than forward power");
  return Math.sqrt(reflected / forward);
}

export type VswrRating = "excellent" | "good" | "poor" | "bad";

export interface Match {
  gamma: number;
  vswr: number;
  returnLossDb: number; // Infinity for a perfect match
  reflectedPct: number;
  deliveredPct: number;
  mismatchLossDb: number;
  rangeLossPct: number; // free-space range lost compared with a perfect match
  rating: VswrRating;
}

export function matchFromGamma(gamma: number): Match {
  if (!(gamma >= 0 && gamma < 1)) throw new RangeError("reflection coefficient must be in [0, 1)");
  const reflected = gamma * gamma;
  const vswr = (1 + gamma) / (1 - gamma);
  return {
    gamma,
    vswr,
    returnLossDb: gamma === 0 ? Infinity : -20 * Math.log10(gamma),
    reflectedPct: reflected * 100,
    deliveredPct: (1 - reflected) * 100,
    mismatchLossDb: gamma === 0 ? 0 : -10 * Math.log10(1 - reflected),
    rangeLossPct: (1 - Math.sqrt(1 - reflected)) * 100,
    // The small tolerance keeps exact limits (1.5, 2, 3) in the better class despite rounding.
    rating: vswr <= 1.5 + 1e-9 ? "excellent" : vswr <= 2 + 1e-9 ? "good" : vswr <= 3 + 1e-9 ? "poor" : "bad",
  };
}

export interface NearChannel {
  name: string; // "R1", or "DJI O4, 20 MHz CH2"
  mhz: number;
  offsetMhz: number; // channel minus the antenna's best frequency
}

function nearest(all: { name: string; mhz: number }[], freqMhz: number, count: number): NearChannel[] {
  return all
    .map((c) => ({ ...c, offsetMhz: c.mhz - freqMhz }))
    .sort((a, b) => Math.abs(a.offsetMhz) - Math.abs(b.offsetMhz) || a.mhz - b.mhz)
    .slice(0, count);
}

export function nearestChannels(freqMhz: number, count = 6): { analog: NearChannel[]; digital: NearChannel[] } {
  if (!(freqMhz > 0)) throw new RangeError("frequency must be > 0");
  const analog = Object.values(ANALOG_BANDS).flatMap((band) => band.map((c) => ({ name: c.id, mhz: c.mhz })));
  const digital = VIDEO_SYSTEMS.filter((s) => s.kind === "digital").flatMap((s) => s.channels.map((c) => ({ name: `${s.name} ${c.id}`, mhz: c.mhz })));
  return { analog: nearest(analog, freqMhz, count), digital: nearest(digital, freqMhz, count) };
}
