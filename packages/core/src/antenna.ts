// Lengths of simple wire antennas (pure functions, no UI).
// Wavelength λ = c / f. Half-wave dipole = λ/2, each leg and a quarter-wave monopole = λ/4.
// A real wire resonates a little shorter than in free space; the factor k covers that
// (about 0.95 for thin bare wire, the usual 468/f[MHz] feet rule; insulation lowers it further).

const C = 299_792_458;
export const DEFAULT_K = 0.95;
export const K_LIMITS = [0.6, 1] as const;

export interface AntennaLengths {
  wavelengthMm: number;
  quarterWaveMm: number; // one dipole leg, or a quarter-wave monopole
  dipoleTotalMm: number; // tip to tip, without the feed gap
}

function check(value: number, name: string): void {
  if (!(value > 0)) throw new RangeError(`${name} must be > 0`);
}

export function antennaLengths(freqMhz: number, k: number = DEFAULT_K): AntennaLengths {
  check(freqMhz, "frequency");
  check(k, "shortening factor");
  const wavelengthMm = (C / (freqMhz * 1e6)) * 1000;
  return { wavelengthMm, quarterWaveMm: (wavelengthMm / 4) * k, dipoleTotalMm: (wavelengthMm / 2) * k };
}

/** Frequency in MHz at which a leg (or monopole) of this length is a quarter wave. */
export function frequencyForLegMhz(legMm: number, k: number = DEFAULT_K): number {
  check(legMm, "length");
  check(k, "shortening factor");
  return (C * k) / (4 * (legMm / 1000)) / 1e6;
}
