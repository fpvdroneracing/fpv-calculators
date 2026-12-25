// Radio line-of-sight over a terrain grid. Pure maths: no DOM, no network.
// For every cell the straight segment antenna -> drone is sampled once per pixel and
// compared with the terrain, raised by the obstacle margin and by the Earth bulge
// (4/3 Earth radius for standard refraction). If a frequency is set, 60 % of the first
// Fresnel zone must also be free for the cell to count as clear.

import { EARTH_RADIUS_M } from "./geo.js";

export const BLOCKED = 0;
export const MARGINAL = 1;
export const CLEAR = 2;
export const BELOW_GROUND = 3;
/** Outside the radius: not part of the result. */
export const OUTSIDE = 255;

export const REFRACTION_K = 4 / 3;
export const SPEED_OF_LIGHT = 299_792_458;
export const FRESNEL_SHARE = 0.6;

export type AltitudeReference = "takeoff" | "ground";

export interface ViewshedParams {
  /** Pilot position in grid cells (fractional), relative to cell [0, 0]. */
  pilotX: number;
  pilotY: number;
  metersPerPixel: number;
  radiusM: number;
  antennaHeightM: number;
  droneAltitudeM: number;
  reference: AltitudeReference;
  /** Hz, or null to skip the Fresnel check. */
  frequencyHz: number | null;
  obstacleMarginM: number;
}

export interface Grid {
  data: Float32Array;
  width: number;
  height: number;
}

export interface ViewshedStats {
  cells: number;
  clearPct: number;
  marginalPct: number;
  blockedPct: number;
  belowGroundPct: number;
  farthestClearM: number;
  pilotGroundM: number;
}

export interface ViewshedResult {
  states: Uint8Array;
  /** Window of the grid that holds the result. */
  x0: number;
  y0: number;
  width: number;
  height: number;
  stats: ViewshedStats;
}

/** Earth bulge above the chord at d1 from one end and d2 from the other, metres. */
export function earthBulge(d1: number, d2: number, k: number = REFRACTION_K): number {
  return (d1 * d2) / (2 * k * EARTH_RADIUS_M);
}

/** Radius of 60 % of the first Fresnel zone, metres. */
export function fresnel60(frequencyHz: number, d1: number, d2: number): number {
  const total = d1 + d2;
  if (total <= 0) return 0;
  return FRESNEL_SHARE * Math.sqrt(((SPEED_OF_LIGHT / frequencyHz) * d1 * d2) / total);
}

export function sampleBilinear(grid: Grid, x: number, y: number): number {
  const cx = Math.max(0, Math.min(grid.width - 1, x));
  const cy = Math.max(0, Math.min(grid.height - 1, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(grid.width - 1, x0 + 1);
  const y1 = Math.min(grid.height - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;
  const d = grid.data;
  const top = d[y0 * grid.width + x0] * (1 - fx) + d[y0 * grid.width + x1] * fx;
  const bottom = d[y1 * grid.width + x0] * (1 - fx) + d[y1 * grid.width + x1] * fx;
  return top * (1 - fy) + bottom * fy;
}

/** A viewshed that can be computed in slices, so a worker can yield between them. */
export class Viewshed {
  readonly x0: number;
  readonly y0: number;
  readonly width: number;
  readonly height: number;
  readonly states: Uint8Array;
  readonly total: number;
  private readonly pilotGround: number;
  private readonly radiusPx: number;
  private readonly counts = [0, 0, 0, 0];
  private farthestClearPx = 0;

  constructor(
    private readonly grid: Grid,
    private readonly p: ViewshedParams,
  ) {
    this.radiusPx = p.radiusM / p.metersPerPixel;
    this.x0 = Math.max(0, Math.floor(p.pilotX - this.radiusPx));
    this.y0 = Math.max(0, Math.floor(p.pilotY - this.radiusPx));
    const x1 = Math.min(grid.width - 1, Math.ceil(p.pilotX + this.radiusPx));
    const y1 = Math.min(grid.height - 1, Math.ceil(p.pilotY + this.radiusPx));
    this.width = Math.max(0, x1 - this.x0 + 1);
    this.height = Math.max(0, y1 - this.y0 + 1);
    this.total = this.width * this.height;
    this.states = new Uint8Array(this.total).fill(OUTSIDE);
    this.pilotGround = sampleBilinear(grid, p.pilotX, p.pilotY);
  }

  /** Classifies cells [from, to) of the result window. */
  run(from: number = 0, to: number = this.total): void {
    const end = Math.min(to, this.total);
    for (let i = Math.max(0, from); i < end; i++) {
      const gx = this.x0 + (i % this.width);
      const gy = this.y0 + Math.floor(i / this.width);
      const distPx = Math.hypot(gx - this.p.pilotX, gy - this.p.pilotY);
      if (distPx > this.radiusPx) continue;
      const state = this.classify(gx, gy, distPx);
      this.states[i] = state;
      this.counts[state]++;
      if (state === CLEAR && distPx > this.farthestClearPx) this.farthestClearPx = distPx;
    }
  }

  private classify(gx: number, gy: number, distPx: number): number {
    const { p, grid } = this;
    const cellGround = grid.data[gy * grid.width + gx];
    const zo = this.pilotGround + p.antennaHeightM;
    let zt: number;
    if (p.reference === "takeoff") {
      zt = this.pilotGround + p.droneAltitudeM;
      if (zt < cellGround) return BELOW_GROUND;
    } else {
      zt = cellGround + p.droneAltitudeM;
    }

    const steps = Math.ceil(distPx);
    if (steps < 2) return CLEAR;
    const total = distPx * p.metersPerPixel;
    const dx = (gx - p.pilotX) / steps;
    const dy = (gy - p.pilotY) / steps;
    let fresnelFree = true;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const d1 = t * total;
      const d2 = total - d1;
      const terrain = sampleBilinear(grid, p.pilotX + dx * s, p.pilotY + dy * s) + p.obstacleMarginM;
      const clearance = zo + t * (zt - zo) - terrain - earthBulge(d1, d2);
      if (clearance < 0) return BLOCKED;
      if (fresnelFree && p.frequencyHz && clearance < fresnel60(p.frequencyHz, d1, d2)) fresnelFree = false;
    }
    return fresnelFree ? CLEAR : MARGINAL;
  }

  result(): ViewshedResult {
    const cells = this.counts[0] + this.counts[1] + this.counts[2] + this.counts[3];
    const pct = (n: number) => (cells ? (n / cells) * 100 : 0);
    return {
      states: this.states,
      x0: this.x0,
      y0: this.y0,
      width: this.width,
      height: this.height,
      stats: {
        cells,
        blockedPct: pct(this.counts[BLOCKED]),
        marginalPct: pct(this.counts[MARGINAL]),
        clearPct: pct(this.counts[CLEAR]),
        belowGroundPct: pct(this.counts[BELOW_GROUND]),
        farthestClearM: this.farthestClearPx * this.p.metersPerPixel,
        pilotGroundM: this.pilotGround,
      },
    };
  }
}

export function computeViewshed(grid: Grid, params: ViewshedParams): ViewshedResult {
  const viewshed = new Viewshed(grid, params);
  viewshed.run();
  return viewshed.result();
}
