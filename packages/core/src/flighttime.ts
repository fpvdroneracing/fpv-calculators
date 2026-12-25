// Flight time estimate for multirotors (pure functions, no UI).
// minutes = usable capacity [Ah] / average current [A] × 60
// The average current can be measured (OSD, logs) or estimated from all-up weight and hover efficiency:
// power [W] = weight [g] / efficiency [g/W]; current = power / pack voltage (nominal).

export const CELL_NOMINAL_V = { lipo: 3.7, lihv: 3.8, liion: 3.6 } as const;
export type Chemistry = keyof typeof CELL_NOMINAL_V;

export function packVoltage(cells: number, chemistry: Chemistry): number {
  if (!Number.isInteger(cells) || cells < 1 || cells > 14) throw new RangeError("cells must be 1–14");
  return cells * CELL_NOMINAL_V[chemistry];
}

export function flightMinutes(capacityMah: number, usableFraction: number, avgCurrentA: number): number {
  if (!(capacityMah > 0) || !(avgCurrentA > 0)) throw new RangeError("capacity and current must be > 0");
  if (!(usableFraction > 0 && usableFraction <= 1)) throw new RangeError("usable fraction must be 0–1");
  return ((capacityMah / 1000) * usableFraction / avgCurrentA) * 60;
}

/** Average current [A] estimated from all-up weight [g], hover efficiency [g/W] and pack voltage [V]. */
export function hoverCurrentA(weightG: number, efficiencyGPerW: number, voltage: number): number {
  if (!(weightG > 0) || !(efficiencyGPerW > 0) || !(voltage > 0)) throw new RangeError("inputs must be > 0");
  return weightG / efficiencyGPerW / voltage;
}

/** Energy in watt-hours (nominal). */
export function packWh(capacityMah: number, voltage: number): number {
  return (capacityMah / 1000) * voltage;
}
