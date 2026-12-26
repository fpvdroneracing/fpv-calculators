import { RPM_FILTER_MAX_SHARE } from "./bf-defaults.js";

export type HarmonicStatus = "OK" | "LIMIT" | "ALIAS";
export interface HarmonicBand {
  order: number;
  idleHz: number;
  markerHz: number;
  maxHz: number;
  bladePass: boolean;
  tracked: boolean;
  status: HarmonicStatus;
  aliasHz: number | null; // where the top of the band is reflected to
  lowestAliasHz: number | null; // lowest reflection anywhere in the band
}

export const aliasOf = (hz: number, rate: number): number => Math.abs(hz - rate * Math.round(hz / rate));

/** Lowest reflection of [from, to]. It is 0 when the band crosses a multiple of the rate. */
export function lowestAlias(from: number, to: number, rate: number): number {
  if (Math.floor(to / rate) > Math.floor(from / rate)) return 0;
  return Math.min(aliasOf(from, rate), aliasOf(to, rate));
}

export interface SpectrumInput {
  idleRpm: number;
  markerRpm: number;
  maxRpm: number;
  blades: number;
  loopHz: number;
  rpmFilter: boolean;
  filterHarmonics: number;
}

export function harmonicBands(input: SpectrumInput): HarmonicBand[] {
  const nyquist = input.loopHz / 2;
  return [1, 2, 3].map((order) => {
    const hz = (rpm: number) => (rpm / 60) * order;
    const maxHz = hz(input.maxRpm);
    const tracked = input.rpmFilter && order <= input.filterHarmonics;
    const aliased = maxHz > nyquist;
    return {
      order,
      idleHz: hz(input.idleRpm),
      markerHz: hz(input.markerRpm),
      maxHz,
      bladePass: order === input.blades,
      tracked,
      status: aliased ? "ALIAS" : tracked && maxHz > input.loopHz * RPM_FILTER_MAX_SHARE ? "LIMIT" : "OK",
      aliasHz: aliased ? aliasOf(maxHz, input.loopHz) : null,
      lowestAliasHz: aliased ? lowestAlias(Math.max(hz(input.idleRpm), nyquist), maxHz, input.loopHz) : null,
    };
  });
}
