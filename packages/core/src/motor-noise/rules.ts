import { CLI, LOW_ALIAS_HZ, LOW_NOISE_HZ, RPM_FILTER_FADE_RANGE_HZ, RPM_FILTER_MAX_SHARE, RPM_FILTER_MIN_HZ } from "./bf-defaults.js";
import type { HarmonicBand } from "./spectrum.js";

// Rules never suggest raising a lowpass cutoff or switching a filter off: a wrong suggestion
// of that kind overheats motors.
export type RuleId = "R1" | "R2" | "R3" | "R4" | "R5" | "R6" | "R7";
export interface RuleHit {
  id: RuleId;
  values: Record<string, number | string>;
}
export interface RuleInput {
  bands: HarmonicBand[];
  rpmFilter: boolean;
  loopHz: number;
}

const names = (bands: HarmonicBand[]) => bands.map((b) => `${b.order}×`).join(", ");

export function applyRules({ bands, rpmFilter, loopHz }: RuleInput): RuleHit[] {
  const hits: RuleHit[] = [];
  const fundamental = bands[0];
  if (rpmFilter) hits.push({ id: "R1", values: {} });
  if (rpmFilter && fundamental.idleHz < RPM_FILTER_MIN_HZ)
    hits.push({ id: "R2", values: { min: RPM_FILTER_MIN_HZ, full: RPM_FILTER_MIN_HZ + RPM_FILTER_FADE_RANGE_HZ, rpm: RPM_FILTER_MIN_HZ * 60, fullRpm: (RPM_FILTER_MIN_HZ + RPM_FILTER_FADE_RANGE_HZ) * 60 } });
  const aliased = bands.filter((b) => b.status === "ALIAS" && b.tracked);
  if (aliased.length) hits.push({ id: "R3", values: { harmonics: names(aliased), nyquist: loopHz / 2, alias: aliased.map((b) => Math.round(b.aliasHz as number)).join(", ") } });
  const low = bands.filter((b) => b.lowestAliasHz !== null && b.lowestAliasHz < LOW_ALIAS_HZ);
  if (low.length) hits.push({ id: "R4", values: { harmonics: names(low), alias: Math.round(Math.min(...low.map((b) => b.lowestAliasHz as number))) } });
  const limited = bands.filter((b) => b.status === "LIMIT");
  if (limited.length) hits.push({ id: "R7", values: { harmonics: names(limited), limit: loopHz * RPM_FILTER_MAX_SHARE } });
  if (!rpmFilter) hits.push({ id: "R5", values: {} });
  if (fundamental.maxHz < LOW_NOISE_HZ) hits.push({ id: "R6", values: { max: Math.round(fundamental.maxHz) } });
  return hits;
}

export function cliSnippet(rpmFilter: boolean, poles: number, harmonics: number): string | null {
  if (!rpmFilter) return null;
  return [`set ${CLI.bidir} = ON`, `set ${CLI.poles} = ${poles}`, `set ${CLI.harmonics} = ${harmonics}`, "save"].join("\n");
}
