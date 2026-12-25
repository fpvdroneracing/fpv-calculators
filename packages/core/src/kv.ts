// Brushless motor KV maths (pure functions, no UI).
// No-load RPM = KV × voltage. Under load the RPM is lower (voltage sag, propeller load).
// Prop tip speed [m/s] = RPM × π × diameter [m] / 60; compared with the speed of sound.

export const SPEED_OF_SOUND_20C = 343; // m/s, dry air at 20 °C
export const INCH_M = 0.0254;

export function noLoadRpm(kv: number, voltage: number): number {
  if (!(kv > 0) || !(voltage > 0)) throw new RangeError("KV and voltage must be > 0");
  return kv * voltage;
}

export function tipSpeedMs(rpm: number, propDiameterInch: number): number {
  if (!(rpm > 0) || !(propDiameterInch > 0)) throw new RangeError("RPM and diameter must be > 0");
  return (rpm * Math.PI * propDiameterInch * INCH_M) / 60;
}

export function machFraction(tipSpeed: number, speedOfSound = SPEED_OF_SOUND_20C): number {
  return tipSpeed / speedOfSound;
}
