import { describe, expect, it } from "vitest";
import { lonLatToPixel, metersPerPixel, pixelToLonLat, tilesForRadius, TILE_SIZE } from "./geo";
import { decodeTerrarium, decodeTile, loadGrid, TileCache, tileUrl } from "./dem";
import {
  BELOW_GROUND,
  BLOCKED,
  CLEAR,
  MARGINAL,
  OUTSIDE,
  Viewshed,
  computeViewshed,
  earthBulge,
  fresnel60,
  type Grid,
  type ViewshedParams,
} from "./viewshed";

// Synthetic terrain with a known answer (spec section 8). Every grid uses 27 m pixels.
const MPP = 27;
const SIZE = 801; // 21.6 km square, pilot in the middle
const PILOT = 400;

function flat(height = 0): Grid {
  return { data: new Float32Array(SIZE * SIZE).fill(height), width: SIZE, height: SIZE };
}
function params(over: Partial<ViewshedParams> = {}): ViewshedParams {
  return {
    pilotX: PILOT,
    pilotY: PILOT,
    metersPerPixel: MPP,
    radiusM: 5000,
    antennaHeightM: 2,
    droneAltitudeM: 60,
    reference: "ground",
    frequencyHz: null,
    obstacleMarginM: 0,
    ...over,
  };
}
/** State of the cell `eastPx`, `southPx` away from the pilot. */
function at(res: ReturnType<typeof computeViewshed>, eastPx: number, southPx = 0): number {
  return res.states[(PILOT + southPx - res.y0) * res.width + (PILOT + eastPx - res.x0)];
}
const px = (metres: number) => Math.round(metres / MPP);
function inside(res: ReturnType<typeof computeViewshed>): { state: number; east: number; south: number }[] {
  const out = [];
  for (let i = 0; i < res.states.length; i++) {
    if (res.states[i] === OUTSIDE) continue;
    out.push({ state: res.states[i], east: res.x0 + (i % res.width) - PILOT, south: res.y0 + Math.floor(i / res.width) - PILOT });
  }
  return out;
}

describe("los: terrain tiles", () => {
  it("1. decodes Terrarium RGB", () => {
    expect(decodeTerrarium(128, 0, 0)).toBe(0);
    expect(decodeTerrarium(128, 100, 0)).toBe(100);
    expect(decodeTerrarium(134, 0, 128)).toBe(1536.5);
  });

  it("decodes a whole tile and builds the tile URL", () => {
    const rgba = new Uint8ClampedArray(TILE_SIZE * TILE_SIZE * 4);
    rgba.set([128, 100, 0, 255], 0);
    rgba.set([134, 0, 128, 255], 4);
    const tile = decodeTile(rgba);
    expect(tile[0]).toBe(100);
    expect(tile[1]).toBe(1536.5);
    expect(tileUrl(12, 2322, 1460)).toBe("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2322/1460.png");
  });

  it("stitches tiles in the right place, caches them and retries a failed load twice", async () => {
    const cache = new TileCache(100);
    const calls: string[] = [];
    let failures = 2;
    const loader = async (z: number, x: number, y: number) => {
      calls.push(`${z}/${x}/${y}`);
      if (x === 11 && failures-- > 0) throw new Error("network");
      return new Float32Array(TILE_SIZE * TILE_SIZE).fill(x * 100 + y);
    };
    const range = { zoom: 12, minX: 10, maxX: 11, minY: 20, maxY: 21 };
    const grid = await loadGrid(range, loader, cache);
    expect([grid.width, grid.height]).toEqual([512, 512]);
    expect(grid.data[0]).toBe(1020);
    expect(grid.data[256]).toBe(1120);
    expect(grid.data[256 * 512]).toBe(1021);
    expect(grid.data[511 * 512 + 511]).toBe(1121);
    expect([grid.originX, grid.originY]).toEqual([10 * 256 + 0.5, 20 * 256 + 0.5]);
    const before = calls.length;
    await loadGrid(range, loader, cache);
    expect(calls.length).toBe(before); // second pass is served from the cache

    const alwaysFails = async () => {
      throw new Error("network");
    };
    await expect(loadGrid(range, alwaysFails, new TileCache())).rejects.toThrow("network");
  });

  it("cache drops the least recently used tile", () => {
    const cache = new TileCache(2);
    cache.set("a", new Float32Array(1));
    cache.set("b", new Float32Array(1));
    cache.get("a");
    cache.set("c", new Float32Array(1));
    expect([cache.has("a"), cache.has("b"), cache.has("c")]).toEqual([true, false, true]);
  });
});

describe("los: mercator", () => {
  it("2. lat/lon -> pixels -> lat/lon at z12 differs by less than 1e-6 degrees", () => {
    for (const [lon, lat] of [[24.15, 45.79], [-122.42, 37.77], [151.2, -33.87], [0, 0], [10.75, 69.65]]) {
      const p = lonLatToPixel(lon, lat, 12);
      const back = pixelToLonLat(p.x, p.y, 12);
      expect(Math.abs(back.lon - lon)).toBeLessThan(1e-6);
      expect(Math.abs(back.lat - lat)).toBeLessThan(1e-6);
    }
  });

  it("pixel size at 46 degrees, z12, is about 27 m; a 10 km radius needs at most 16 tiles", () => {
    expect(metersPerPixel(46, 12)).toBeCloseTo(26.55, 1);
    const r = tilesForRadius(24.15, 45.79, 10_000, 12);
    expect((r.maxX - r.minX + 1) * (r.maxY - r.minY + 1)).toBeLessThanOrEqual(16);
    const p = lonLatToPixel(24.15, 45.79, 12);
    expect(r.minX).toBeLessThanOrEqual(Math.floor(p.x / 256));
    expect(r.maxX).toBeGreaterThanOrEqual(Math.floor(p.x / 256));
  });
});

describe("los: reference values", () => {
  it("60 % Fresnel radius at the middle of a 5 km path", () => {
    expect(fresnel60(5.8e9, 2500, 2500)).toBeCloseTo(4.8, 1);
    expect(fresnel60(2.4e9, 2500, 2500)).toBeCloseTo(7.5, 1);
    expect(fresnel60(0.9e9, 2500, 2500)).toBeCloseTo(12.2, 1);
  });
  it("Earth bulge at the middle of a 10 km path is 1.5 m", () => {
    expect(earthBulge(5000, 5000)).toBeCloseTo(1.5, 1);
  });
});

describe("los: viewshed on synthetic terrain", () => {
  it("3. flat ground, no Fresnel check: everything is clear", () => {
    const res = computeViewshed(flat(), params());
    expect(res.stats.clearPct).toBe(100);
    expect(res.stats.cells).toBeGreaterThan(100_000);
    expect(res.stats.farthestClearM).toBeGreaterThan(4950);
    expect(res.stats.farthestClearM).toBeLessThanOrEqual(5000);
  });

  it("4. flat ground at 5.8 GHz: everything is clear", () => {
    expect(computeViewshed(flat(), params({ frequencyHz: 5.8e9 })).stats.clearPct).toBe(100);
  });

  it("5. flat ground at 900 MHz: the cell at 5 km is marginal, clear with a 10 m antenna", () => {
    const low = computeViewshed(flat(), params({ frequencyHz: 0.9e9 }));
    expect(at(low, px(5000) - 1)).toBe(MARGINAL);
    const high = computeViewshed(flat(), params({ frequencyHz: 0.9e9, antennaHeightM: 10 }));
    expect(at(high, px(5000) - 1)).toBe(CLEAR);
  });

  function wall(): Grid {
    const grid = flat();
    const col = PILOT + px(1000);
    for (let y = 0; y < SIZE; y++) grid.data[y * SIZE + col] = 100;
    return grid;
  }

  it("6. a 100 m wall 1 km to the east blocks everything behind it; the west stays clear", () => {
    const res = computeViewshed(wall(), params());
    const wallPx = px(1000);
    for (const cell of inside(res)) {
      if (cell.east > wallPx + 1) expect(cell.state, `east ${cell.east} south ${cell.south}`).toBe(BLOCKED);
      if (cell.east < wallPx - 1) expect(cell.state, `east ${cell.east} south ${cell.south}`).toBe(CLEAR);
    }
  });

  it("7. the same wall with the drone at 600 m: cells behind the wall are clear", () => {
    const res = computeViewshed(wall(), params({ droneAltitudeM: 600 }));
    for (const cell of inside(res)) expect(cell.state, `east ${cell.east} south ${cell.south}`).toBe(CLEAR);
  });

  it("8. above-takeoff mode: hill cells higher than the flight altitude are below ground", () => {
    const grid = flat();
    // Cone 200 m high, 2 km to the north, 1 km base radius.
    const cx = PILOT;
    const cy = PILOT - px(2000);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const d = Math.hypot(x - cx, y - cy) * MPP;
        if (d < 1000) grid.data[y * SIZE + x] = 200 * (1 - d / 1000);
      }
    }
    const res = computeViewshed(grid, params({ reference: "takeoff", droneAltitudeM: 100 }));
    let below = 0;
    for (const cell of inside(res)) {
      const h = grid.data[(PILOT + cell.south) * SIZE + PILOT + cell.east];
      if (h > 100) {
        expect(cell.state).toBe(BELOW_GROUND);
        below++;
      } else {
        expect(cell.state).not.toBe(BELOW_GROUND);
      }
    }
    expect(below).toBeGreaterThan(100);
    expect(res.stats.belowGroundPct).toBeGreaterThan(0);
  });

  it("9. Earth curvature: 1 m antenna and 1 m drone see each other at 7 km, not at 9.5 km", () => {
    const res = computeViewshed(flat(), params({ antennaHeightM: 1, droneAltitudeM: 1, radiusM: 10_000 }));
    expect(at(res, px(7000))).toBe(CLEAR);
    expect(at(res, px(9500))).toBe(BLOCKED);
    // The limit is sqrt(8 k R h) = 8.24 km.
    expect(res.stats.farthestClearM).toBeGreaterThan(8243 - MPP);
    expect(res.stats.farthestClearM).toBeLessThan(8243 + MPP);
  });

  it("10. a 5 m obstacle margin above a 2 m drone blocks every cell beyond two pixels", () => {
    const res = computeViewshed(flat(), params({ droneAltitudeM: 2, obstacleMarginM: 5 }));
    for (const cell of inside(res)) {
      if (Math.hypot(cell.east, cell.south) > 2) expect(cell.state).toBe(BLOCKED);
    }
  });

  it("slices give the same result as one pass, and the result window is clipped to the grid", () => {
    const grid = wall();
    const whole = computeViewshed(grid, params({ frequencyHz: 2.4e9 }));
    const sliced = new Viewshed(grid, params({ frequencyHz: 2.4e9 }));
    for (let i = 0; i < sliced.total; i += 5000) sliced.run(i, i + 5000);
    expect(Array.from(sliced.result().states)).toEqual(Array.from(whole.states));
    expect(sliced.result().stats).toEqual(whole.stats);

    const edge = computeViewshed(flat(), params({ pilotX: 5, pilotY: 5 }));
    expect([edge.x0, edge.y0]).toEqual([0, 0]);
    expect(edge.stats.clearPct).toBe(100);
  });
});
