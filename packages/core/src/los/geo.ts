// Web Mercator helpers for the line-of-sight map. Pixel coordinates are global at a
// given zoom with 256 px tiles: x grows east, y grows south. No browser APIs here.

export const TILE_SIZE = 256;
export const EARTH_RADIUS_M = 6_371_000;
const EQUATOR_M_PER_PX_Z0 = 156_543.03392;
const MAX_LAT = 85.05112878;

export interface PixelPoint {
  x: number;
  y: number;
}

export function lonLatToPixel(lon: number, lat: number, zoom: number): PixelPoint {
  const scale = TILE_SIZE * 2 ** zoom;
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  return {
    x: ((lon + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

export function pixelToLonLat(x: number, y: number, zoom: number): { lon: number; lat: number } {
  const scale = TILE_SIZE * 2 ** zoom;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  return {
    lon: (x / scale) * 360 - 180,
    lat: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))),
  };
}

/** Ground size of one pixel at this latitude. Treated as constant over the whole area. */
export function metersPerPixel(lat: number, zoom: number): number {
  return (EQUATOR_M_PER_PX_Z0 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom;
}

export interface TileRange {
  zoom: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Tiles that cover a circle of `radiusM` around the point, with a one-pixel border for interpolation. */
export function tilesForRadius(lon: number, lat: number, radiusM: number, zoom: number): TileRange {
  const centre = lonLatToPixel(lon, lat, zoom);
  const r = radiusM / metersPerPixel(lat, zoom) + 2;
  const last = 2 ** zoom - 1;
  const tile = (v: number) => Math.max(0, Math.min(last, Math.floor(v / TILE_SIZE)));
  return {
    zoom,
    minX: tile(centre.x - r),
    maxX: tile(centre.x + r),
    minY: tile(centre.y - r),
    maxY: tile(centre.y + r),
  };
}
