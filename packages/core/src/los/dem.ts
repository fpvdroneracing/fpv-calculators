// Elevation tiles in Terrarium encoding (AWS Terrain Tiles): decoding, an in-memory LRU
// cache and stitching into one grid. Fetching and PNG decoding are injected, so this file
// has no browser or network dependency and runs under Node in tests.

import { TILE_SIZE, type TileRange } from "./geo.js";

export const DEM_ZOOM = 12;
export const DEM_TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
export const DEM_CACHE_TILES = 100;

/** elevation_m = R * 256 + G + B / 256 - 32768 */
export function decodeTerrarium(r: number, g: number, b: number): number {
  return r * 256 + g + b / 256 - 32768;
}

/** RGBA bytes of one 256 x 256 tile -> elevations in metres, row by row. */
export function decodeTile(rgba: Uint8ClampedArray | Uint8Array): Float32Array {
  const out = new Float32Array(TILE_SIZE * TILE_SIZE);
  for (let i = 0, p = 0; i < out.length; i++, p += 4) out[i] = decodeTerrarium(rgba[p], rgba[p + 1], rgba[p + 2]);
  return out;
}

export function tileUrl(z: number, x: number, y: number, template: string = DEM_TILE_URL): string {
  return template.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
}

export class TileCache {
  private readonly map = new Map<string, Float32Array>();
  constructor(private readonly limit: number = DEM_CACHE_TILES) {}
  get(key: string): Float32Array | undefined {
    const hit = this.map.get(key);
    if (hit) {
      this.map.delete(key);
      this.map.set(key, hit);
    }
    return hit;
  }
  set(key: string, tile: Float32Array): void {
    this.map.delete(key);
    this.map.set(key, tile);
    while (this.map.size > this.limit) this.map.delete(this.map.keys().next().value as string);
  }
  get size(): number {
    return this.map.size;
  }
  has(key: string): boolean {
    return this.map.has(key);
  }
}

export interface ElevationGrid {
  data: Float32Array;
  width: number;
  height: number;
  /** Global pixel coordinates (at `zoom`) of the centre of cell [0, 0]. */
  originX: number;
  originY: number;
  zoom: number;
}

export type TileLoader = (z: number, x: number, y: number) => Promise<Float32Array>;

/** Loads every tile of the range (cache first, `retries` extra attempts each) and stitches them. */
export async function loadGrid(
  range: TileRange,
  loadTile: TileLoader,
  cache: TileCache,
  retries: number = 2,
): Promise<ElevationGrid> {
  const cols = range.maxX - range.minX + 1;
  const rows = range.maxY - range.minY + 1;
  const width = cols * TILE_SIZE;
  const height = rows * TILE_SIZE;
  const data = new Float32Array(width * height);

  const jobs: Promise<void>[] = [];
  for (let ty = range.minY; ty <= range.maxY; ty++) {
    for (let tx = range.minX; tx <= range.maxX; tx++) {
      jobs.push(
        (async () => {
          const key = `${range.zoom}/${tx}/${ty}`;
          let tile = cache.get(key);
          for (let attempt = 0; !tile; attempt++) {
            try {
              tile = await loadTile(range.zoom, tx, ty);
              cache.set(key, tile);
            } catch (error) {
              if (attempt >= retries) throw error;
            }
          }
          const offX = (tx - range.minX) * TILE_SIZE;
          const offY = (ty - range.minY) * TILE_SIZE;
          for (let row = 0; row < TILE_SIZE; row++) {
            data.set(tile.subarray(row * TILE_SIZE, (row + 1) * TILE_SIZE), (offY + row) * width + offX);
          }
        })(),
      );
    }
  }
  await Promise.all(jobs);

  // A tile pixel covers [px, px + 1); its elevation is taken at the pixel centre.
  return { data, width, height, originX: range.minX * TILE_SIZE + 0.5, originY: range.minY * TILE_SIZE + 0.5, zoom: range.zoom };
}
