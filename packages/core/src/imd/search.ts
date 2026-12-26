import { ANALOG_BANDS, ANALOG_BANDWIDTH, type AnalogBand } from "./channels.js";
import { imdScore, setStatusRank, type ImdParams, type Status, type Tx } from "./imd.js";

export interface Candidate {
  label: string; // "R7/F8" when two bands share a frequency
  id: string;
  mhz: number;
}
export interface SearchResult {
  free: Candidate[];
  status: Status;
  score: number | null;
  minSpacing: number;
}
export interface SearchRequest {
  pilots: number;
  bands: AnalogBand[];
  locked: Tx[];
  params: ImdParams;
}

export function candidatesFor(bands: AnalogBand[]): Candidate[] {
  const byMhz = new Map<number, Candidate>();
  for (const band of bands)
    for (const channel of ANALOG_BANDS[band]) {
      const known = byMhz.get(channel.mhz);
      if (known) known.label += `/${channel.id}`;
      else byMhz.set(channel.mhz, { label: channel.id, id: channel.id, mhz: channel.mhz });
    }
  return [...byMhz.values()].sort((a, b) => a.mhz - b.mhz);
}

const KEEP = 5;

/** Best channel sets: status first, then the analog score, then the smallest spacing. */
export function findBestSets({ pilots, bands, locked, params }: SearchRequest): SearchResult[] {
  const free = pilots - locked.length;
  if (free < 0) return [];
  for (let i = 0; i < locked.length; i++) for (let j = 0; j < i; j++) if (Math.abs(locked[i].mhz - locked[j].mhz) < params.minSpacingMhz) return [];

  const candidates = candidatesFor(bands).filter((c) => locked.every((t) => Math.abs(t.mhz - c.mhz) >= params.minSpacingMhz));
  const analogOnly = locked.every((t) => t.kind === "analog");
  const best: { picked: Candidate[]; rank: number; score: number; minSpacing: number }[] = [];
  const order = (a: (typeof best)[number], b: (typeof best)[number]) => a.rank - b.rank || b.score - a.score || b.minSpacing - a.minSpacing;
  const picked: Candidate[] = [];

  const toTx = (c: Candidate): Tx => ({ mhz: c.mhz, bandwidth: ANALOG_BANDWIDTH, kind: "analog" });

  const visit = (from: number) => {
    // One more pilot never improves the status, so a partial set that is already worse than
    // the kept results cannot lead to a better one.
    if (picked.length > 1 && picked.length < free && best.length === KEEP && setStatusRank([...locked, ...picked.map(toTx)], params) > best[KEEP - 1].rank) return;
    if (picked.length === free) {
      const set: Tx[] = [...locked, ...picked.map(toTx)];
      const sorted = set.map((t) => t.mhz).sort((a, b) => a - b);
      let minSpacing = Infinity;
      for (let i = 1; i < sorted.length; i++) minSpacing = Math.min(minSpacing, sorted[i] - sorted[i - 1]);
      const entry = { picked: [...picked], rank: setStatusRank(set, params), score: analogOnly && set.length > 1 ? imdScore(sorted, params.thresholdMhz) : 0, minSpacing };
      if (best.length < KEEP || order(entry, best[best.length - 1]) < 0) {
        best.push(entry);
        best.sort(order);
        best.length = Math.min(best.length, KEEP);
      }
      return;
    }
    for (let i = from; i <= candidates.length - (free - picked.length); i++) {
      if (picked.length && candidates[i].mhz - picked[picked.length - 1].mhz < params.minSpacingMhz) continue;
      picked.push(candidates[i]);
      visit(i + 1);
      picked.pop();
    }
  };
  visit(0);
  const names: Status[] = ["CLEAN", "RISK", "CONFLICT"];
  return best.map((b) => ({ free: b.picked, status: names[b.rank], score: analogOnly && pilots > 1 ? b.score : null, minSpacing: b.minSpacing }));
}
