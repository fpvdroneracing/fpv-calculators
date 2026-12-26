// The result as fpvdrone.racing/tools/fpv-imd-calculator shows it: verdict, what to change and both tables.
import { getSystem, ONBOARD_SYSTEMS } from "./channels.js";
import { harmonics, type HarmonicRow } from "./harmonics.js";
import { evaluate, type Evaluation, type Tx } from "./imd.js";
import { PAGE } from "./page.js";
import { findBestSets, type SearchRequest, type SearchResult } from "./search.js";
import { defaultState, inLimits, MAX_ROWS, num, paramsOf, PILOT_COUNTS, radiosOf, rowLabel, rowTx, type ImdState, type Row } from "./state.js";
import { imdText, type ImdText } from "./text.js";

export type Locale = "en" | "ro";
const pct = (n: number) => `${Math.round(n)}%`;

export interface ImdReport {
  title: string;
  ok: boolean;
  /** Present when ok is false: what to fix. */
  message?: string;
  evaluation?: Evaluation;
  /** "CLEAN · 100/100"; the score exists for analog-only sets. */
  headline: string;
  verdict: string;
  harmonicsSummary: string;
  modelNote: string;
  /** What to change, worst first. Empty when nothing is wrong. */
  changes: string[];
  /** Third-order products, one per pair: pair, MHz, most affected pilot, distance or overlap, status. */
  products: string[][];
  /** Harmonics 2–5 of every transmitter: source, order, MHz, victim, status, strength. */
  harmonics: string[][];
  limitations: readonly string[];
  disclaimer: string;
  url: string;
}

function problems(t: ImdText, r: Evaluation, name: (i: number) => string, minSpacing: number): string[] {
  const lines: string[] = [];
  const overlapping = new Set<string>();
  r.matrix.forEach((row, i) =>
    row.forEach((cell, j) => {
      if (i < j && cell && cell.cause && ["wideband", "carrier", "cochannel"].includes(cell.cause)) {
        overlapping.add(`${i}-${j}`);
        lines.push(t.overlap(name(i), name(j), cell.overlap as number, r.matrix[j][i]?.overlap as number));
      }
    }),
  );
  for (const [i, j] of r.tooClose) if (!overlapping.has(`${i}-${j}`)) lines.push(t.tooClose(name(i), name(j), minSpacing));
  const affecting = r.products.filter((q) => q.status !== "CLEAN" && q.victim !== q.first && q.victim !== q.second);
  for (const p of affecting.sort((a, b) => (a.status === b.status ? 0 : a.status === "CONFLICT" ? -1 : 1)))
    lines.push(p.overlap === null ? t.productOnPoint(name(p.first), name(p.second), name(p.victim), p.distance) : t.productOnBand(name(p.first), name(p.second), name(p.victim), p.overlap));
  return lines;
}

const harmonicLine = (t: ImdText, h: HarmonicRow): string =>
  h.order === 1 ? t.sameBand(h.source, h.victim) : t.harmonicLine(h.order, h.source, `${t.n(h.band.lo)}–${t.n(h.band.hi)}`, h.status === "HIT", h.victim);

const validRow = (row: Row): boolean => Boolean(row && getSystem(row.system) && typeof row.channel === "string" && typeof row.bandwidth === "string");

/** Fills the missing fields with the defaults of the page. Returns null when a field has the wrong type. */
export function completeState(input: Partial<ImdState>): ImdState | null {
  if (typeof input !== "object" || input === null) return null;
  const s = { ...defaultState(), ...input };
  const text = [s.threshold, s.spacing, s.guard, s.lowVideoMhz].every((v) => typeof v === "string");
  return text && Array.isArray(s.rows) && s.rows.length > 0 && s.rows.length <= MAX_ROWS && s.rows.every(validRow) && Array.isArray(s.onboard) && Array.isArray(s.bands) ? s : null;
}

/**
 * Checks a set of video channels.
 *   imdReport({ rows: [newRow("an", "R1"), newRow("an", "R2"), newRow("o4", "CH1")] })
 * `showAll` also lists the clean rows of both tables, like the checkbox on the page.
 */
export function imdReport(input: Partial<ImdState> = {}, locale: Locale = "en", showAll = false): ImdReport {
  const t = imdText(locale);
  const page = PAGE[locale];
  const base = { title: page.title, modelNote: t.modelNote, limitations: page.limitations, disclaimer: page.disclaimer, url: PAGE.url[locale] };
  const state = completeState(input);
  const txs = state?.rows.map(rowTx);
  const params = state && paramsOf(state);
  if (!state || !params || !txs || !txs.every((x): x is Tx => x !== null))
    return { ...base, ok: false, message: t.fixToSee, headline: "", verdict: "", harmonicsSummary: "", changes: [], products: [], harmonics: [] };

  const result = evaluate(txs, params);
  const labels = state.rows.map(rowLabel);
  const name = (i: number) => t.pilot(i + 1, labels[i]);
  const guard = inLimits("guard", state.guard) ? num(state.guard) : 10;
  const radioName = (id: string, fallback: string) => (id === "lv" ? t.lowVideoName(t.n(num(state.lowVideoMhz))) : (t.onboard[id] ?? fallback));
  const radios = radiosOf(state, txs).map((r) => ({ ...r, name: r.row ? name(Number(r.id.slice(1))) : radioName(r.id, r.name) }));
  const all = harmonics(radios, guard);
  const hits = all.filter((h) => h.status !== "CLEAN");
  const count = (status: string) => hits.filter((h) => h.status === status).length;

  return {
    ...base,
    ok: true,
    evaluation: result,
    headline: `${t.status[result.status]}${result.score !== null ? ` · ${result.score}/100` : ""}`,
    verdict: `${t.verdict[result.status]}${result.score === null && txs.length > 1 ? t.scoreNote : ""}`,
    harmonicsSummary: t.harmonicsSummary(count("HIT"), count("NEAR")),
    changes: [...problems(t, result, name, params.minSpacingMhz), ...hits.map((h) => harmonicLine(t, h)), ...(state.lowVideo && state.onboard.includes("gnss") ? [t.gnssWarning] : [])],
    products: result.products
      .filter((p) => showAll || p.status !== "CLEAN")
      .map((p) => [
        `2 × ${labels[p.first]} − ${labels[p.second]}`,
        p.width ? `${t.n(p.centre - p.width / 2)}–${t.n(p.centre + p.width / 2)}` : t.n(p.centre),
        name(p.victim),
        p.overlap === null ? `${t.n(p.distance)} MHz` : pct(p.overlap),
        t.status[p.status],
      ]),
    harmonics: (showAll ? all : hits).map((h) => [h.source, h.order === 1 ? t.sameBandCell : `${h.order}×`, `${t.n(h.band.lo)}–${t.n(h.band.hi)}`, h.victim, t.status[h.status], t.strength[h.strength]]),
  };
}

export interface BestSet {
  /** "R1 · R3 · R6 · R8" */
  channels: string;
  frequencies: string;
  /** "CLEAN, score 100, smallest spacing 74 MHz" */
  result: string;
}
export interface BestSetsReport {
  ok: boolean;
  message?: string;
  sets: BestSet[];
  raw: SearchResult[];
  disclaimer: string;
}

/** Search request for a state, or a message that says what to fix. Lets an app run findBestSets in a worker. */
export function searchRequest(input: Partial<ImdState>, locale: Locale = "en"): { request: SearchRequest } | { message: string } {
  const t = imdText(locale);
  const state = completeState(input);
  const params = state && paramsOf(state);
  if (!state || !params || !PILOT_COUNTS.includes(state.pilots)) return { message: t.fixToSearch };
  const locked = state.rows.filter((r) => r.locked).map(rowTx).filter((x): x is Tx => x !== null);
  if (locked.length > state.pilots) return { message: t.tooManyLocked };
  return { request: { pilots: state.pilots, bands: state.bands, locked, params } };
}

/** Result lines of a finished search. */
export function formatSets(input: Partial<ImdState>, found: SearchResult[], locale: Locale = "en"): BestSet[] {
  const t = imdText(locale);
  const locked = (completeState(input)?.rows ?? []).filter((r) => r.locked && rowTx(r));
  return found.map((s) => ({
    channels: [...locked.map((r) => `${rowLabel(r)} (${t.lockedMark})`), ...s.free.map((c) => c.label)].join(" · "),
    frequencies: `${[...locked.map((r) => (rowTx(r) as Tx).mhz), ...s.free.map((c) => c.mhz)].map(t.n).join(locale === "ro" ? "; " : ", ")} MHz`,
    result: `${t.status[s.status]}${t.setLine(s.score, s.minSpacing)}`,
  }));
}

/** Best channel sets for 2–6 pilots. Six pilots take about a second. */
export function bestSetsReport(input: Partial<ImdState> = {}, locale: Locale = "en"): BestSetsReport {
  const disclaimer = PAGE[locale].disclaimer;
  const r = searchRequest(input, locale);
  if ("message" in r) return { ok: false, message: r.message, sets: [], raw: [], disclaimer };
  const raw = findBestSets(r.request);
  return raw.length ? { ok: true, sets: formatSets(input, raw, locale), raw, disclaimer } : { ok: false, message: imdText(locale).noSet, sets: [], raw, disclaimer };
}

export const ONBOARD_IDS = ONBOARD_SYSTEMS.map((s) => s.id);
