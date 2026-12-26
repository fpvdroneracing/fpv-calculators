import { describe, expect, it } from "vitest";
import { ANALOG_BANDS, getSystem, ONBOARD_SYSTEMS, VIDEO_SYSTEMS } from "./channels";
import { bandOf } from "./bands";
import { harmonics, type Radio } from "./harmonics";
import { DEFAULT_PARAMS as P, evaluate, imdScore, productBand, setStatusRank, type Tx } from "./imd";
import { candidatesFor, findBestSets } from "./search";

const analog = (...mhz: number[]): Tx[] => mhz.map((f) => ({ mhz: f, bandwidth: 20, kind: "analog" }));
const digital = (mhz: number, bandwidth: number): Tx => ({ mhz, bandwidth, kind: "digital" });
const onboard = (id: string): Radio => {
  const s = ONBOARD_SYSTEMS.find((o) => o.id === id)!;
  return { id: s.id, name: s.name, band: { lo: s.lo, hi: s.hi }, transmits: s.transmits };
};
const video = (mhz: number, row = false): Radio => ({ id: `v${mhz}`, name: `Video ${mhz}`, band: bandOf(mhz, 20), transmits: true, row });
const hit = (radios: Radio[], source: string, order: number, guard = 10) => harmonics(radios, guard).find((r) => r.sourceId === source && r.order === order)!;

describe("published IMDTabler ratings", () => {
  it.each([
    ["IMD6C", [5658, 5695, 5760, 5800, 5880, 5917], 29],
    ["four race channels", [5658, 5732, 5843, 5917], 100],
    ["ETBest6", [5645, 5685, 5760, 5805, 5905, 5945], 67],
    ["ET6minus1", [5645, 5685, 5760, 5905, 5945], 98],
  ])("%s", (_name, set, rating) => expect(imdScore(set, 35)).toBe(rating));
});

describe("specification tests", () => {
  it("1: R1 + R2", () => {
    const r = evaluate(analog(5658, 5695), P);
    expect(r.products.map((p) => p.centre).sort()).toEqual([5621, 5732]);
    expect([r.score, r.status]).toEqual([100, "CLEAN"]);
  });
  it("2: R1 + R2 + R3", () => {
    const r = evaluate(analog(5658, 5695, 5732), P);
    expect(r.products.filter((p) => p.distance === 0).map((p) => p.centre).sort()).toEqual([5658, 5732]);
    expect([r.score, r.status]).toEqual([0, "CONFLICT"]);
  });
  it("3: F1 + F2 too close", () => {
    const r = evaluate(analog(5740, 5760), P);
    expect(r.products.map((p) => [p.centre, p.distance])).toEqual([[5720, 20], [5780, 20]]);
    expect([r.score, r.status, r.tooClose]).toEqual([55, "RISK", [[0, 1]]]);
  });
  it("4: digital product over a digital channel", () => {
    const set = [digital(5695, 20), digital(5735, 20), digital(5660, 20)];
    expect(productBand(set[0], set[1])).toEqual({ lo: 5625, hi: 5685 });
    const r = evaluate(set, P);
    expect(r.products.find((p) => p.first === 0 && p.second === 1)).toMatchObject({ victim: 2, overlap: 100, status: "CONFLICT" });
    expect(r.status).toBe("CONFLICT");
  });
  it("5 and 13: wide digital against analog E1", () => {
    const r = evaluate([digital(5695, 40), ...analog(5705)], P);
    expect(r.status).toBe("CONFLICT");
    expect(r.matrix[0][1]).toMatchObject({ status: "CONFLICT", cause: "wideband", overlap: 100 });
    expect(r.matrix[1][0]).toMatchObject({ status: "CONFLICT", cause: "carrier", overlap: 50 });
  });
  it("6: 433 control, third harmonic in 1.3 GHz video", () => {
    const row = hit([onboard("c433"), video(1300)], "c433", 3);
    expect(row.band.lo).toBeCloseTo(1299.15);
    expect(row.band.hi).toBeCloseTo(1304.37);
    expect(row).toMatchObject({ status: "HIT", strength: "strong" });
  });
  it("7: 1160 video, fifth harmonic on F4", () => {
    expect(hit([video(1160), video(5800, true)], "v1160", 5)).toMatchObject({ band: { lo: 5750, hi: 5850 }, status: "HIT", strength: "weak" });
  });
  it("8: 1200 video, second harmonic in 2.4 GHz control", () => {
    expect(hit([video(1200), onboard("c24")], "v1200", 2)).toMatchObject({ band: { lo: 2380, hi: 2420 }, status: "HIT", strength: "strong" });
  });
  it("9: 2.4 GHz control is clean for every analog channel", () => {
    const rows = harmonics([onboard("c24"), ...Object.values(ANALOG_BANDS).flat().map((c) => ({ ...video(c.mhz, true), id: c.id }))], 10).filter((r) => r.sourceId === "c24");
    expect(rows.find((r) => r.order === 2)!.band).toEqual({ lo: 4800, hi: 4967 });
    expect(rows.every((r) => r.status === "CLEAN")).toBe(true);
  });
  it("10: 915 control and GNSS L1", () => {
    expect(hit([onboard("c915"), onboard("gnss")], "c915", 2)).toMatchObject({ band: { lo: 1804, hi: 1856 }, status: "CLEAN" });
  });
  it("11: best pair in race band", () => {
    const [first] = findBestSets({ pilots: 2, bands: ["R"], locked: [], params: P });
    expect(first.free.map((c) => c.id)).toEqual(["R1", "R8"]);
    expect([first.score, first.minSpacing]).toEqual([100, 259]);
  });
  it("12: a locked channel stays and nothing is too close", () => {
    const results = findBestSets({ pilots: 3, bands: ["R"], locked: analog(5695), params: P });
    expect(results).toHaveLength(5);
    for (const r of results) {
      expect(r.free.map((c) => c.mhz)).not.toContain(5695);
      expect(r.minSpacing).toBeGreaterThanOrEqual(37);
    }
  });
});

describe("behaviour the specification left open", () => {
  it("IMD6C is the best 6-pilot set of R and F and is a risk, not a conflict", () => {
    const [first] = findBestSets({ pilots: 6, bands: ["R", "F"], locked: [], params: P });
    expect(first.free.map((c) => c.mhz)).toEqual([5658, 5695, 5760, 5800, 5880, 5917]);
    expect([first.score, first.status]).toEqual([29, "RISK"]);
  });
  it("a frequency shared by two bands is offered once", () => {
    expect(candidatesFor(["R", "F"]).filter((c) => c.mhz === 5880).map((c) => c.label)).toEqual(["R7/F8"]);
  });
  it("two digital pilots on neighbouring race channels are not flagged by their own product", () => {
    expect(evaluate([digital(5658, 20), digital(5695, 20)], P).status).toBe("CLEAN");
  });
  it("a too-close pair is visible in the matrix", () => {
    expect(evaluate(analog(5740, 5760), P).matrix[0][1]).toMatchObject({ status: "RISK", cause: "adjacent" });
  });
  it("locked channels that are too close give no result", () => {
    expect(findBestSets({ pilots: 3, bands: ["R"], locked: analog(5740, 5760), params: P })).toEqual([]);
  });
  it("two systems in one band are reported", () => {
    expect(harmonics([video(2450), onboard("c24")], 10).find((r) => r.order === 1)?.status).toBe("HIT");
  });
  it("search and evaluation give the same status", () => {
    const rank = { CLEAN: 0, RISK: 1, CONFLICT: 2 };
    const pool: Tx[] = [...analog(5658, 5740, 5800, 5865, 5917), digital(5768.5, 20), digital(5843, 40), digital(5695, 27)];
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) {
      const set = [pool[a], pool[b], pool[c]];
      expect(setStatusRank(set, P)).toBe(rank[evaluate(set, P).status]);
    }
  });
  it.each([
    [4, analog()],
    [4, [digital(5789.5, 20)]],
    [5, analog(5800)],
  ])("the search for %i pilots finds the same sets as a full enumeration", (pilots, locked) => {
    const all = candidatesFor(["R", "F"]);
    const free = pilots - locked.length;
    const sets: { rank: number; score: number; gap: number }[] = [];
    const walk = (from: number, picked: number[]) => {
      if (picked.length === free) {
        const set = [...locked, ...analog(...picked)];
        const sorted = set.map((t) => t.mhz).sort((a, b) => a - b);
        const gap = Math.min(...sorted.slice(1).map((f, i) => f - sorted[i]));
        if (gap >= P.minSpacingMhz) sets.push({ rank: setStatusRank(set, P), score: locked.some((t) => t.kind === "digital") ? 0 : imdScore(sorted, P.thresholdMhz), gap });
        return;
      }
      for (let i = from; i < all.length; i++) walk(i + 1, [...picked, all[i].mhz]);
    };
    walk(0, []);
    sets.sort((a, b) => a.rank - b.rank || b.score - a.score || b.gap - a.gap);
    const found = findBestSets({ pilots, bands: ["R", "F"], locked, params: P });
    expect(found.map((r) => [["CLEAN", "RISK", "CONFLICT"].indexOf(r.status), r.score ?? 0, r.minSpacing])).toEqual(sets.slice(0, 5).map((s) => [s.rank, s.score, s.gap]));
  });
  it("channel ids are unique inside a system", () => {
    for (const s of VIDEO_SYSTEMS) expect(new Set(s.channels.map((c) => c.id)).size).toBe(s.channels.length);
    expect(getSystem("an")!.channels).toHaveLength(40);
  });
});
