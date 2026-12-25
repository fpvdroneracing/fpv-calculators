// Ground sample distance (GSD) maths for drone mapping (pure functions, no UI).
// GSD [cm/px] = sensor width [mm] × flight height [m] × 100 / (real focal length [mm] × image width [px])
// (the formula published by Pix4D; height is above the ground being mapped, not above take-off).
// Width and height are computed separately and the larger (worse) value is used, as DJI Enterprise advises;
// for square pixels both are the same.

export interface CameraSpec {
  sensorWidthMm: number;
  sensorHeightMm: number;
  focalMm: number; // REAL focal length, not the 35 mm equivalent
  imageWidthPx: number;
  imageHeightPx: number;
}

function check(c: CameraSpec): void {
  for (const [k, v] of Object.entries(c)) if (!(v > 0)) throw new RangeError(`${k} must be > 0`);
}

export function gsdCm(c: CameraSpec, heightM: number): number {
  check(c);
  if (!(heightM > 0)) throw new RangeError("height must be > 0");
  return (pitchMm(c) * heightM * 100) / c.focalMm;
}

/** Larger of the two pixel pitches (mm per pixel on the sensor). */
function pitchMm(c: CameraSpec): number {
  return Math.max(c.sensorWidthMm / c.imageWidthPx, c.sensorHeightMm / c.imageHeightPx);
}

/** Flight height (m above ground) that gives the requested GSD. */
export function heightForGsd(c: CameraSpec, targetGsdCm: number): number {
  check(c);
  if (!(targetGsdCm > 0)) throw new RangeError("GSD must be > 0");
  return (targetGsdCm * c.focalMm) / (pitchMm(c) * 100);
}

/** Ground footprint of one nadir photo in metres. */
export function footprint(c: CameraSpec, heightM: number): { widthM: number; heightM: number } {
  const g = gsdCm(c, heightM);
  return { widthM: (g * c.imageWidthPx) / 100, heightM: (g * c.imageHeightPx) / 100 };
}

export interface FlightPlan {
  photoSpacingM: number; // distance between shots along the line
  lineSpacingM: number; // distance between flight lines
  photosPerHectare: number; // rough minimum, without edge margins and turns
}

/** Spacing for given front/side overlap (0–0.95). Assumes the image's long side runs across the flight line. */
export function flightPlan(c: CameraSpec, heightM: number, frontOverlap: number, sideOverlap: number): FlightPlan {
  for (const o of [frontOverlap, sideOverlap]) if (!(o >= 0 && o < 0.95)) throw new RangeError("overlap must be 0–0.95");
  const fp = footprint(c, heightM);
  const photoSpacingM = fp.heightM * (1 - frontOverlap);
  const lineSpacingM = fp.widthM * (1 - sideOverlap);
  return { photoSpacingM, lineSpacingM, photosPerHectare: 10_000 / (photoSpacingM * lineSpacingM) };
}

export interface MissionEstimate {
  pathKm: number; // length of the flight lines over the area
  flightMin: number; // time on the lines at the given speed
  photoIntervalS: number; // time between shots
  batteries: number; // whole batteries, by usable minutes per battery
}

/**
 * Rough mission size for an area. Path length = area ÷ line spacing; turns between lines,
 * the flight to and from the area and edge margins are NOT included.
 */
export function missionEstimate(
  areaHa: number,
  plan: FlightPlan,
  speedMs: number,
  minutesPerBattery: number,
): MissionEstimate {
  if (!(areaHa > 0)) throw new RangeError("area must be > 0");
  if (!(speedMs > 0)) throw new RangeError("speed must be > 0");
  if (!(minutesPerBattery > 0)) throw new RangeError("minutes per battery must be > 0");
  const pathM = (areaHa * 10_000) / plan.lineSpacingM;
  const flightMin = pathM / speedMs / 60;
  return {
    pathKm: pathM / 1000,
    flightMin,
    photoIntervalS: plan.photoSpacingM / speedMs,
    batteries: Math.ceil(flightMin / minutesPerBattery - 1e-9),
  };
}
