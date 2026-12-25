// LiPo battery maths (pure functions, no UI).
// Charge current [A] = capacity [Ah] × charge rate [C] × packs in parallel (1C is the usual safe default).
// Max continuous current [A] = capacity [Ah] × C rating printed on the pack.
// Energy [Wh] = capacity [Ah] × nominal pack voltage.
// Cell voltages: full 4.20 V (LiHV 4.35 V), nominal 3.70 V (LiHV 3.80 V), storage 3.80–3.85 V, land at about 3.5 V.

export const LIPO_CELL = {
  lipo: { full: 4.2, nominal: 3.7 },
  lihv: { full: 4.35, nominal: 3.8 },
} as const;
export type LipoChemistry = keyof typeof LIPO_CELL;

export const STORAGE_CELL_V = { low: 3.8, high: 3.85 } as const;
export const LAND_CELL_V = 3.5;
/** Largest voltage gap per cell between packs before they are joined for parallel charging. */
export const PARALLEL_MAX_DIFF_CELL_V = 0.1;
/** Passenger-aircraft thresholds for one battery (IATA): up to 100 Wh, 100–160 Wh with airline approval. */
export const AIR_WH = { free: 100, approval: 160 } as const;

function checkCells(cells: number): void {
  if (!Number.isInteger(cells) || cells < 1 || cells > 14) throw new RangeError("cells must be 1–14");
}
function checkCapacity(capacityMah: number): void {
  if (!(capacityMah > 0)) throw new RangeError("capacity must be > 0");
}

/** Charger current [A] for `packs` identical packs joined in parallel. */
export function chargeCurrentA(capacityMah: number, chargeRateC = 1, packs = 1): number {
  checkCapacity(capacityMah);
  if (!(chargeRateC > 0)) throw new RangeError("charge rate must be > 0");
  if (!Number.isInteger(packs) || packs < 1) throw new RangeError("packs must be a whole number ≥ 1");
  return (capacityMah / 1000) * chargeRateC * packs;
}

/** Continuous current [A] the pack is rated for. */
export function maxContinuousA(capacityMah: number, cRating: number): number {
  checkCapacity(capacityMah);
  if (!(cRating > 0)) throw new RangeError("C rating must be > 0");
  return (capacityMah / 1000) * cRating;
}

export interface PackVoltages {
  full: number;
  nominal: number;
  storageLow: number;
  storageHigh: number;
  land: number;
  parallelMaxDiff: number;
}

export function packVoltages(cells: number, chemistry: LipoChemistry): PackVoltages {
  checkCells(cells);
  const c = LIPO_CELL[chemistry];
  return {
    full: cells * c.full,
    nominal: cells * c.nominal,
    storageLow: cells * STORAGE_CELL_V.low,
    storageHigh: cells * STORAGE_CELL_V.high,
    land: cells * LAND_CELL_V,
    parallelMaxDiff: cells * PARALLEL_MAX_DIFF_CELL_V,
  };
}

/** Energy of one pack in watt-hours (nominal voltage). */
export function lipoWh(capacityMah: number, cells: number, chemistry: LipoChemistry): number {
  checkCapacity(capacityMah);
  return (capacityMah / 1000) * packVoltages(cells, chemistry).nominal;
}

/** Charger output power [W] needed at the end of the charge (full pack voltage × charge current). */
export function chargerPowerW(chargeCurrent: number, cells: number, chemistry: LipoChemistry): number {
  if (!(chargeCurrent > 0)) throw new RangeError("current must be > 0");
  return chargeCurrent * packVoltages(cells, chemistry).full;
}

export type AirClass = "free" | "approval" | "forbidden";
export function airClass(wh: number): AirClass {
  if (!(wh > 0)) throw new RangeError("Wh must be > 0");
  return wh <= AIR_WH.free ? "free" : wh <= AIR_WH.approval ? "approval" : "forbidden";
}
