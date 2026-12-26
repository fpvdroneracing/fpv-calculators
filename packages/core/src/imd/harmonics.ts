import { gap, intersection, type Band } from "./bands.js";

export type HarmonicStatus = "HIT" | "NEAR" | "CLEAN";
export interface Radio {
  id: string;
  name: string;
  band: Band;
  transmits: boolean;
  /** 5.8 GHz-style video rows: their mutual overlap belongs to the intermodulation part. */
  row?: boolean;
}
export interface HarmonicRow {
  sourceId: string;
  source: string;
  victimId: string;
  victim: string;
  order: number; // 1 = the two systems share a band
  band: Band;
  status: HarmonicStatus;
  strength: "strong" | "weak";
}

export const HARMONIC_ORDERS = [2, 3, 4, 5];

export function harmonics(radios: Radio[], guardMhz: number): HarmonicRow[] {
  const rows: HarmonicRow[] = [];
  for (const source of radios) {
    if (!source.transmits) continue;
    for (const victim of radios) {
      if (victim.id === source.id) continue;
      for (const order of [1, ...HARMONIC_ORDERS]) {
        const band = { lo: source.band.lo * order, hi: source.band.hi * order };
        const status: HarmonicStatus = intersection(band, victim.band) > 0 ? "HIT" : gap(band, victim.band) <= guardMhz ? "NEAR" : "CLEAN";
        if (order === 1 && (status !== "HIT" || (source.row && victim.row))) continue;
        rows.push({ sourceId: source.id, source: source.name, victimId: victim.id, victim: victim.name, order, band, status, strength: order <= 3 ? "strong" : "weak" });
      }
    }
  }
  return rows;
}
