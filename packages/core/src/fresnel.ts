// Fresnel zone and antenna-height check for a radio link over flat ground (pure functions, no UI).
// Radius of the n-th zone at a point: r = sqrt(n·λ·d1·d2 / (d1 + d2)) (ITU-R P.526).
// Earth bulge with standard refraction (k = 4/3): h = d1·d2 / (2·k·R).
// The link is treated as clear when at least 60 % of the first zone is free (ITU-R P.530 practice).

const C = 299_792_458;
const EARTH_RADIUS_M = 6_371_000;
const K = 4 / 3;
export const CLEAR_SHARE = 0.6;

export function wavelengthM(freqMhz: number): number {
  if (!(freqMhz > 0)) throw new RangeError("frequency must be > 0");
  return C / (freqMhz * 1e6);
}

/** Radius of the first Fresnel zone in metres at d1 metres from one end and d2 from the other. */
export function fresnelRadiusM(freqMhz: number, d1M: number, d2M: number): number {
  if (!(d1M >= 0) || !(d2M >= 0) || !(d1M + d2M > 0)) throw new RangeError("distances must be >= 0");
  return Math.sqrt((wavelengthM(freqMhz) * d1M * d2M) / (d1M + d2M));
}

export function earthBulgeM(d1M: number, d2M: number): number {
  return (d1M * d2M) / (2 * K * EARTH_RADIUS_M);
}

export interface ClearanceInput {
  freqMhz: number;
  distanceM: number; // pilot antenna to drone, along the ground
  antennaHeightM: number;
  droneHeightM: number;
  obstacleAtM: number; // distance of the obstacle from the pilot, inside (0, distanceM)
  obstacleHeightM: number; // same ground level as pilot and drone
}

export interface ClearanceResult {
  midRadiusM: number;
  radiusAtObstacleM: number;
  bulgeM: number;
  lineHeightM: number; // height of the straight line above the ground at the obstacle
  clearanceM: number; // line minus obstacle and bulge; negative = the line is blocked
  status: "clear" | "marginal" | "blocked";
  minDroneHeightM: number; // for 60 % clearance with this antenna height
  minAntennaHeightM: number; // for 60 % clearance with this drone height
}

export function checkClearance(i: ClearanceInput): ClearanceResult {
  const { distanceM: D, obstacleAtM: d1 } = i;
  if (!(D > 0) || !(d1 > 0) || !(d1 < D)) throw new RangeError("the obstacle must be between the pilot and the drone");
  const d2 = D - d1;
  const t = d1 / D;
  const radius = fresnelRadiusM(i.freqMhz, d1, d2);
  const bulge = earthBulgeM(d1, d2);
  const line = i.antennaHeightM + (i.droneHeightM - i.antennaHeightM) * t;
  const clearance = line - i.obstacleHeightM - bulge;
  const needed = i.obstacleHeightM + bulge + CLEAR_SHARE * radius;
  return {
    midRadiusM: fresnelRadiusM(i.freqMhz, D / 2, D / 2),
    radiusAtObstacleM: radius,
    bulgeM: bulge,
    lineHeightM: line,
    clearanceM: clearance,
    status: clearance < 0 ? "blocked" : clearance < CLEAR_SHARE * radius ? "marginal" : "clear",
    minDroneHeightM: Math.max(0, (needed - i.antennaHeightM * (1 - t)) / t),
    minAntennaHeightM: Math.max(0, (needed - i.droneHeightM * t) / (1 - t)),
  };
}
