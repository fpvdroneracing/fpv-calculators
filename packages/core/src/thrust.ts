// Thrust-to-weight ratio for multirotors (pure functions, no UI).
// Ratio = total maximum thrust ÷ all-up weight, both in the same unit (grams here).
// Total thrust = maximum thrust of one motor with its propeller (from a thrust table) × number of motors.
// Share of maximum thrust needed to hover = 1 ÷ ratio.

export const TWR_LIMITS = { minimum: 2, cinematic: 3, freestyle: 5, racing: 10 } as const;
export type TwrClass = "tooLow" | "minimum" | "cinematic" | "freestyle" | "racing";

function check(thrustPerMotorG: number, motors: number): void {
  if (!(thrustPerMotorG > 0)) throw new RangeError("thrust must be > 0");
  if (!Number.isInteger(motors) || motors < 1 || motors > 12) throw new RangeError("motors must be 1–12");
}

export function totalThrustG(thrustPerMotorG: number, motors: number): number {
  check(thrustPerMotorG, motors);
  return thrustPerMotorG * motors;
}

export function thrustToWeight(thrustPerMotorG: number, motors: number, weightG: number): number {
  if (!(weightG > 0)) throw new RangeError("weight must be > 0");
  return totalThrustG(thrustPerMotorG, motors) / weightG;
}

/** Share (0–1) of maximum thrust needed to hover. Above 1 the craft cannot lift off. */
export function hoverThrustShare(ratio: number): number {
  if (!(ratio > 0)) throw new RangeError("ratio must be > 0");
  return 1 / ratio;
}

export function twrClass(ratio: number): TwrClass {
  if (!(ratio > 0)) throw new RangeError("ratio must be > 0");
  if (ratio < TWR_LIMITS.minimum) return "tooLow";
  if (ratio < TWR_LIMITS.cinematic) return "minimum";
  if (ratio < TWR_LIMITS.freestyle) return "cinematic";
  if (ratio < TWR_LIMITS.racing) return "freestyle";
  return "racing";
}

/** Maximum thrust one motor must give for a wanted ratio. */
export function thrustPerMotorForRatio(weightG: number, motors: number, ratio: number): number {
  if (!(weightG > 0) || !(ratio > 0)) throw new RangeError("weight and ratio must be > 0");
  check(1, motors);
  return (weightG * ratio) / motors;
}

/** Extra weight [g] that can be added before the ratio falls to `ratio` (negative: already below it). */
export function spareWeightG(thrustPerMotorG: number, motors: number, weightG: number, ratio: number = TWR_LIMITS.minimum): number {
  if (!(weightG > 0) || !(ratio > 0)) throw new RangeError("weight and ratio must be > 0");
  return totalThrustG(thrustPerMotorG, motors) / ratio - weightG;
}
