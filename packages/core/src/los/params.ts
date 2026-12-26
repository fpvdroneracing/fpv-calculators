// Inputs of the line-of-sight map: defaults, limits, validation and the share link.
// The link keeps everything in the URL hash, so no parameter ever reaches the server.

import type { AltitudeReference } from "./viewshed.js";

export type FrequencyKey = "5.8" | "2.4" | "0.9" | "off";
export const FREQUENCY_HZ: Record<FrequencyKey, number | null> = { "5.8": 5.8e9, "2.4": 2.4e9, "0.9": 0.9e9, off: null };

export interface LosInputs {
  lat: number | null;
  lon: number | null;
  antennaHeight: string;
  droneAltitude: string;
  reference: AltitudeReference;
  radiusKm: number;
  frequency: FrequencyKey;
  obstacleMargin: string;
}

export const LIMITS = {
  antennaHeight: { min: 0, max: 50 },
  droneAltitude: { min: 1, max: 500 },
  radiusKm: { min: 1, max: 10 },
  obstacleMargin: { min: 0, max: 40 },
} as const;

/** EU Open category height limit (Regulation (EU) 2019/947, UAS.OPEN.010). */
export const EU_OPEN_MAX_HEIGHT_M = 120;

export const DEFAULTS: LosInputs = {
  lat: null,
  lon: null,
  antennaHeight: "2",
  droneAltitude: "60",
  reference: "takeoff",
  radiusKm: 5,
  frequency: "5.8",
  obstacleMargin: "0",
};

export function parseNumber(raw: string): number {
  const s = raw.trim().replace(",", ".");
  return s === "" ? NaN : Number(s);
}

export type FieldKey = "antennaHeight" | "droneAltitude" | "obstacleMargin";

/** Field -> true when the value is not a number inside its limits. */
export function invalidFields(inputs: LosInputs): Record<FieldKey, boolean> {
  const bad = (key: FieldKey) => {
    const n = parseNumber(inputs[key]);
    return !Number.isFinite(n) || n < LIMITS[key].min || n > LIMITS[key].max;
  };
  return { antennaHeight: bad("antennaHeight"), droneAltitude: bad("droneAltitude"), obstacleMargin: bad("obstacleMargin") };
}

export function validCoordinates(lat: number | null, lon: number | null): lat is number {
  return lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 85 && Math.abs(lon) <= 180;
}

export function isComputable(inputs: LosInputs): boolean {
  const bad = invalidFields(inputs);
  return validCoordinates(inputs.lat, inputs.lon) && !bad.antennaHeight && !bad.droneAltitude && !bad.obstacleMargin;
}

const REF_CODE: Record<AltitudeReference, string> = { takeoff: "ato", ground: "agl" };

/** `lat=..&lon=..&ah=..&da=..&ref=..&r=..&f=..&om=..`; coordinates with 5 decimals. */
export function toHash(inputs: LosInputs): string {
  const parts: string[] = [];
  if (validCoordinates(inputs.lat, inputs.lon)) parts.push(`lat=${inputs.lat.toFixed(5)}`, `lon=${(inputs.lon as number).toFixed(5)}`);
  parts.push(
    `ah=${encodeURIComponent(inputs.antennaHeight.trim())}`,
    `da=${encodeURIComponent(inputs.droneAltitude.trim())}`,
    `ref=${REF_CODE[inputs.reference]}`,
    `r=${inputs.radiusKm}`,
    `f=${inputs.frequency}`,
    `om=${encodeURIComponent(inputs.obstacleMargin.trim())}`,
  );
  return parts.join("&");
}

/** Reads a hash (with or without `#`). Unknown or broken values fall back to `base`. */
export function fromHash(hash: string, base: LosInputs = DEFAULTS): LosInputs {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  const out: LosInputs = { ...base };
  const lat = Number(q.get("lat"));
  const lon = Number(q.get("lon"));
  if (q.has("lat") && q.has("lon") && validCoordinates(lat, lon)) {
    out.lat = lat;
    out.lon = lon;
  }
  const numeric = (key: string, field: FieldKey) => {
    const raw = q.get(key);
    if (raw === null) return;
    const n = parseNumber(raw);
    if (Number.isFinite(n) && n >= LIMITS[field].min && n <= LIMITS[field].max) out[field] = String(n);
  };
  numeric("ah", "antennaHeight");
  numeric("da", "droneAltitude");
  numeric("om", "obstacleMargin");
  const ref = q.get("ref");
  if (ref === "ato") out.reference = "takeoff";
  if (ref === "agl") out.reference = "ground";
  const r = Number(q.get("r"));
  if (q.has("r") && Number.isInteger(r) && r >= LIMITS.radiusKm.min && r <= LIMITS.radiusKm.max) out.radiusKm = r;
  const f = q.get("f");
  if (f === "5.8" || f === "2.4" || f === "0.9" || f === "off") out.frequency = f;
  return out;
}

export type Units = "metric" | "imperial";
const FT_PER_M = 3.280839895;
const MI_PER_KM = 0.621371192;

const numberLocale = (locale: string) => (locale === "ro" ? "ro-RO" : "en-GB");

export function formatHeight(metres: number, units: Units, locale: string = "en"): string {
  const value = Math.round(units === "imperial" ? metres * FT_PER_M : metres).toLocaleString(numberLocale(locale));
  return `${value} ${units === "imperial" ? "ft" : "m"}`;
}
export function formatDistance(metres: number, units: Units, locale: string = "en"): string {
  const km = metres / 1000;
  const value = (units === "imperial" ? km * MI_PER_KM : km).toFixed(1);
  return `${locale === "ro" ? value.replace(".", ",") : value} ${units === "imperial" ? "mi" : "km"}`;
}
