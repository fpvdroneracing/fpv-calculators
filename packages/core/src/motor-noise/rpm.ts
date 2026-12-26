import { ERPM_PER_LSB } from "./bf-defaults.js";

export const noLoadRpm = (kv: number, cells: number, cellV: number): number => kv * cells * cellV;
export const throttleRpm = (idle: number, max: number, throttle: number): number => idle + throttle * (max - idle);
export const erpm = (rpm: number, poles: number): number => (rpm * poles) / 2;
export const rpmFromErpm = (value: number, poles: number): number => value / (poles / 2);
export const telemetryValue = (value: number): number => Math.round(value / ERPM_PER_LSB);
