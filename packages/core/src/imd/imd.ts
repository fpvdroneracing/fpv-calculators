// Third-order intermodulation, p = 2*f1 - f2.
//
// Analog score: the IMDTabler rating (github.com/ethomas997/IMDTabler). Each product is
// compared with the NEAREST channel of the set only, and the divisions are integer ones, so
// published ratings are reproduced (IMD6C = 29). The rating can go below zero there; here it
// stops at 0.

import { bandOf, overlapPct, type Band } from "./bands.js";
import type { Kind } from "./channels.js";

export type Status = "CLEAN" | "RISK" | "CONFLICT";
export const STATUS_RANK: Record<Status, number> = { CLEAN: 0, RISK: 1, CONFLICT: 2 };
const STATUSES: Status[] = ["CLEAN", "RISK", "CONFLICT"];

export interface Tx {
  mhz: number;
  bandwidth: number;
  kind: Kind;
}
export interface ImdParams {
  thresholdMhz: number;
  minSpacingMhz: number;
}
export const DEFAULT_PARAMS: ImdParams = { thresholdMhz: 35, minSpacingMhz: 37 };
export const PRODUCT_CONFLICT_PCT = 50;
export const PRODUCT_RISK_PCT = 1;

export function imdScore(mhz: number[], thresholdMhz: number): number {
  let total = 0;
  for (let i = 0; i < mhz.length; i++)
    for (let j = 0; j < mhz.length; j++) {
      if (i === j) continue;
      const product = 2 * mhz[i] - mhz[j];
      let nearest = Infinity;
      for (const f of mhz) nearest = Math.min(nearest, Math.abs(product - f));
      if (nearest < thresholdMhz) total += (thresholdMhz - nearest) ** 2;
    }
  return Math.max(0, 100 - Math.trunc(Math.trunc(total / 5) / mhz.length));
}

/** All three radios analog: the product is a point. Inside the victim's channel is a conflict. */
export function pointStatus(distance: number, victimBandwidth: number, thresholdMhz: number): Status {
  if (distance < victimBandwidth / 2) return "CONFLICT";
  return distance < thresholdMhz ? "RISK" : "CLEAN";
}

export function productBand(first: Tx, second: Tx): Band {
  return bandOf(2 * first.mhz - second.mhz, 2 * first.bandwidth + second.bandwidth);
}

export interface ProductHit {
  status: Status;
  distance: number;
  overlap: number | null; // null in the point model
}

/** Effect of the product 2*first - second on a victim. */
export function productOn(first: Tx, second: Tx, victim: Tx, params: ImdParams): ProductHit {
  const distance = Math.abs(2 * first.mhz - second.mhz - victim.mhz);
  if (first.kind === "analog" && second.kind === "analog" && victim.kind === "analog")
    return { status: pointStatus(distance, victim.bandwidth, params.thresholdMhz), distance, overlap: null };
  const overlap = overlapPct(productBand(first, second), bandOf(victim.mhz, victim.bandwidth));
  return { status: overlap >= PRODUCT_CONFLICT_PCT ? "CONFLICT" : overlap >= PRODUCT_RISK_PCT ? "RISK" : "CLEAN", distance, overlap };
}

export const directOverlap = (source: Tx, victim: Tx): number => overlapPct(bandOf(source.mhz, source.bandwidth), bandOf(victim.mhz, victim.bandwidth));

export interface ProductRow {
  first: number;
  second: number;
  centre: number;
  width: number; // 0 in the point model
  victim: number;
  distance: number;
  overlap: number | null;
  status: Status;
}

export type Cause = "wideband" | "carrier" | "cochannel" | "product" | "adjacent";
export interface MatrixCell {
  status: Status;
  cause: Cause | null;
  overlap: number | null;
  distance: number | null;
}

export interface Evaluation {
  status: Status;
  victims: Status[];
  score: number | null; // analog-only sets
  products: ProductRow[]; // the most affected radio for every pair
  tooClose: [number, number][];
  matrix: (MatrixCell | null)[][];
  minSpacing: number;
}

const worse = (a: Status, b: Status): Status => (STATUS_RANK[b] > STATUS_RANK[a] ? b : a);

// A product of i and j always lands at the channel spacing from its own parents. In the point
// model that counts (the rating does it too); in the band model it would flag every pair of
// neighbouring digital channels, so there only the other radios are checked.
export function evaluate(set: Tx[], params: ImdParams): Evaluation {
  const n = set.length;
  const victims: Status[] = set.map(() => "CLEAN");
  const products: ProductRow[] = [];
  const tooClose: [number, number][] = [];
  const matrix: (MatrixCell | null)[][] = set.map((_, i) => set.map((__, j) => (i === j ? null : { status: "CLEAN", cause: null, overlap: null, distance: null })));
  let minSpacing = Infinity;

  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const cell = matrix[i][j] as MatrixCell;
      const spacing = Math.abs(set[i].mhz - set[j].mhz);
      minSpacing = Math.min(minSpacing, spacing);
      const close = spacing < params.minSpacingMhz;
      if (close && i < j) tooClose.push([i, j]);
      const direct = directOverlap(set[i], set[j]);
      if (direct > 0) {
        const cause: Cause = set[i].kind === set[j].kind ? "cochannel" : set[i].kind === "digital" ? "wideband" : "carrier";
        Object.assign(cell, { status: "CONFLICT", cause, overlap: direct, distance: spacing });
      } else if (close) Object.assign(cell, { status: "RISK", cause: "adjacent", overlap: null, distance: spacing });
      victims[j] = worse(victims[j], cell.status);
    }

  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      let row: ProductRow | null = null;
      for (let k = 0; k < n; k++) {
        const own = k === i || k === j;
        const hit = own ? { status: "CLEAN" as Status, distance: Math.abs(2 * set[i].mhz - set[j].mhz - set[k].mhz), overlap: null } : productOn(set[i], set[j], set[k], params);
        const point = set[i].kind === "analog" && set[j].kind === "analog" && set[k].kind === "analog";
        // Own channels in the point model: the rating counts them, so the table shows them.
        if (own && point) hit.status = pointStatus(hit.distance, set[k].bandwidth, params.thresholdMhz);
        if (!own || point) {
          victims[k] = worse(victims[k], hit.status);
          for (const source of [i, j]) {
            if (source === k) continue;
            const cell = matrix[source][k] as MatrixCell;
            const stronger = STATUS_RANK[hit.status] > STATUS_RANK[cell.status];
            const sameButMore = cell.cause === "product" && hit.status === cell.status && (hit.overlap ?? -hit.distance) > (cell.overlap ?? -(cell.distance ?? Infinity));
            if (stronger || sameButMore) Object.assign(cell, { status: hit.status, cause: "product", overlap: hit.overlap, distance: hit.distance });
          }
        }
        if (own && !point) continue;
        const better = !row || STATUS_RANK[hit.status] > STATUS_RANK[row.status] || (hit.status === row.status && hit.distance < row.distance);
        if (better)
          row = { first: i, second: j, centre: 2 * set[i].mhz - set[j].mhz, width: point ? 0 : 2 * set[i].bandwidth + set[j].bandwidth, victim: k, distance: hit.distance, overlap: hit.overlap, status: hit.status };
      }
      if (row) products.push(row);
    }

  const status = STATUSES[Math.max(0, ...victims.map((v) => STATUS_RANK[v]))];
  const score = n > 1 && set.every((t) => t.kind === "analog") ? imdScore(set.map((t) => t.mhz), params.thresholdMhz) : null;
  return { status, victims, score, products, tooClose, matrix, minSpacing };
}

/** Status only, without building tables: the search calls it for every combination. */
export function setStatusRank(set: Tx[], params: ImdParams): number {
  let rank = 0;
  for (let i = 0; i < set.length; i++)
    for (let j = 0; j < set.length; j++) {
      if (i === j) continue;
      if (directOverlap(set[i], set[j]) > 0) return 2;
      if (Math.abs(set[i].mhz - set[j].mhz) < params.minSpacingMhz) rank = Math.max(rank, 1);
      for (let k = 0; k < set.length; k++) {
        if ((k === i || k === j) && (set[i].kind !== "analog" || set[j].kind !== "analog")) continue;
        const r = STATUS_RANK[productOn(set[i], set[j], set[k], params).status];
        if (r === 2) return 2;
        if (r > rank) rank = r;
      }
    }
  return rank;
}
