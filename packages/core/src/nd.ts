// ND filter maths for drone video (pure functions, no UI).
// 180-degree rule: shutter time = (shutter angle / 360) / frame rate, e.g. 30 fps → 1/60 s.
// ND naming: NDx lets through 1/x of the light, so it takes log2(x) stops (ND8 = 3 stops, ND1000 ≈ 10).
// Exposure: EV at ISO 100 is log2(N² / t); a higher ISO needs log2(ISO/100) fewer stops of light.

export const ND_FACTORS = [2, 4, 8, 16, 32, 64, 128, 256, 1000] as const;

export type LightPreset = "snow" | "sun" | "haze" | "overcast" | "heavyOvercast" | "shade";

// Daylight exposure values at ISO 100 (Sunny 16 family; see sources on the calculator page).
export const LIGHT_EV100: Record<LightPreset, number> = {
  snow: 16,
  sun: 15,
  haze: 14,
  overcast: 13,
  heavyOvercast: 12,
  shade: 12,
};

export function ndStops(factor: number): number {
  return Math.log2(factor);
}

/** Target shutter time in seconds for a frame rate and shutter angle (180° by default). */
export function targetShutter(fps: number, angle = 180): number {
  if (!(fps > 0) || !(angle > 0) || angle > 360) throw new RangeError("fps > 0 and 0 < angle ≤ 360");
  return angle / 360 / fps;
}

/** Shutter time the camera would choose without a filter, from scene EV (ISO 100), aperture and ISO. */
export function meteredShutterFromEv(ev100: number, aperture: number, iso: number): number {
  if (!(aperture > 0) || !(iso > 0)) throw new RangeError("aperture and ISO must be > 0");
  return (aperture * aperture) / 2 ** (ev100 + Math.log2(iso / 100));
}

/** Stops of light to remove so that the metered shutter becomes the target shutter. ≤ 0 means no ND needed. */
export function stopsNeeded(meteredS: number, targetS: number): number {
  if (!(meteredS > 0) || !(targetS > 0)) throw new RangeError("shutter times must be > 0");
  return Math.log2(targetS / meteredS);
}

export interface NdPick {
  stops: number; // stops needed
  factor: number | null; // closest standard filter, null = no filter needed
  filterStops: number; // stops of the chosen filter (0 without filter)
  resultShutterS: number; // shutter the camera would use with that filter at the same ISO/aperture
  offsetStops: number; // + means the image would be that much darker than target exposure at the target shutter
  weaker: number | null; // neighbour filters, for when the closest one is not in the bag
  stronger: number | null;
}

/** Closest standard ND for the stops needed (by stops, not by factor). Below ⅓ stop: no filter. */
export function pickNd(meteredS: number, targetS: number): NdPick {
  const stops = stopsNeeded(meteredS, targetS);
  if (stops < 1 / 3) {
    return { stops, factor: null, filterStops: 0, resultShutterS: meteredS, offsetStops: -stops, weaker: null, stronger: ND_FACTORS[0] };
  }
  let best: number = ND_FACTORS[0];
  for (const f of ND_FACTORS) if (Math.abs(ndStops(f) - stops) < Math.abs(ndStops(best) - stops)) best = f;
  const i = ND_FACTORS.indexOf(best as (typeof ND_FACTORS)[number]);
  return {
    stops,
    factor: best,
    filterStops: ndStops(best),
    resultShutterS: meteredS * best,
    offsetStops: ndStops(best) - stops,
    weaker: i > 0 ? ND_FACTORS[i - 1] : null,
    stronger: i < ND_FACTORS.length - 1 ? ND_FACTORS[i + 1] : null,
  };
}

/** "1/60" for times under a second, "2 s" otherwise. */
export function formatShutter(seconds: number): string {
  if (seconds >= 1) return `${Math.round(seconds * 10) / 10} s`;
  return `1/${Math.round(1 / seconds)}`;
}
