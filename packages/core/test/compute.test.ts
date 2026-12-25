import { describe, expect, it } from "vitest";
import { TOOL_TEXTS, cameraPresets, computeFlight, computeGsd, computeKv, computeNd, computeRange, fill, report } from "../src/index";

describe("input checks", () => {
  it("rejects what the forms reject", () => {
    expect(computeNd({ mode: "known", fps: 30, angle: 0, shutterDenominator: 2000 }).ok).toBe(false);
    expect(computeNd({ mode: "known", fps: 30, shutterDenominator: 0 }).ok).toBe(false);
    expect(computeGsd({ camera: "no-such-camera", mode: "height", heightM: 100 }).ok).toBe(false);
    expect(computeGsd({ camera: "phantom4rtk", mode: "height", heightM: 100, sideOverlapPct: 95 })).toEqual({ ok: false, error: "overlapInvalid" });
    expect(computeGsd({ camera: "phantom4rtk", mode: "gsd" }).ok).toBe(false);
    expect(computeRange({ freqMhz: 5800, txPowerMw: 0 }).ok).toBe(false);
    expect(computeRange({ freqMhz: 5800, txPowerMw: 25, fadeMarginDb: -1 }).ok).toBe(false);
    expect(computeFlight({ mode: "current", capacityMah: 1300, cells: 6, usablePct: 101, avgCurrentA: 20 })).toEqual({ ok: false, error: "usableInvalid" });
    expect(computeFlight({ mode: "current", capacityMah: 1300, cells: 0, avgCurrentA: 20 }).ok).toBe(false);
    expect(computeFlight({ mode: "weight", capacityMah: 1300, cells: 6, weightG: 650, efficiencyGPerW: 0 }).ok).toBe(false);
    expect(computeKv({ kv: 1950, cells: 6, propInch: 0 }).ok).toBe(false);
  });
  it("never returns a number for text or NaN input", () => {
    expect(computeKv({ kv: Number.NaN, cells: 6, propInch: 5 }).ok).toBe(false);
    expect(computeRange({ freqMhz: "5800" as unknown as number, txPowerMw: 25 }).ok).toBe(false);
  });
  it("uses the form defaults when optional fields are left out", () => {
    const a = computeRange({ freqMhz: 5800, txPowerMw: 25 });
    const b = computeRange({ freqMhz: 5800, txPowerMw: 25, txGainDbi: 2, rxGainDbi: 2, rxSensitivityDbm: -90, fadeMarginDb: 10 });
    expect(a).toEqual(b);
  });
  it("accepts a camera spec as well as a preset id", () => {
    const { id: _id, name: _name, approximate: _a, sources: _s, ...spec } = cameraPresets[0];
    const byId = computeGsd({ camera: "phantom4rtk", mode: "height", heightM: 80 });
    const bySpec = computeGsd({ camera: spec, mode: "height", heightM: 80 });
    expect(byId.ok && bySpec.ok && byId.value.gsdCm).toBeCloseTo(bySpec.ok ? bySpec.value.gsdCm : NaN, 10);
  });
});

describe("report", () => {
  it("always carries the no-liability note and the factors, also for invalid input", () => {
    for (const tool of ["nd", "gsd", "range", "flight", "kv"] as const) {
      for (const locale of ["en", "ro"] as const) {
        const r = report(tool, {} as never, locale);
        expect(report(tool, null as never, locale).ok).toBe(false);
        expect(r.ok).toBe(false);
        expect(r.disclaimer).toBe(TOOL_TEXTS[tool][locale].disclaimer);
        expect(r.disclaimer).toContain("fpvdrone.racing");
        expect(r.factors.length).toBeGreaterThanOrEqual(6);
        expect(r.message).toBeTruthy();
      }
    }
  });
  it("links to the calculator page", () => {
    expect(report("kv", { kv: 1950, cells: 6, propInch: 5 }).url).toBe("https://fpvdrone.racing/tools/motor-kv-calculator");
    expect(report("kv", { kv: 1950, cells: 6, propInch: 5 }, "ro").url).toBe("https://fpvdrone.racing/ro/tools/motor-kv-calculator");
  });
});

describe("plural forms", () => {
  it("English and Romanian", () => {
    const en = "ND{factor} — {stops, plural, one {# stop} other {# stops}}";
    const ro = "ND{factor} — {stops, plural, one {# stop} few {# stopuri} other {# de stopuri}}";
    expect(fill(en, { factor: 2, stops: 1 }, "en")).toBe("ND2 — 1 stop");
    expect(fill(en, { factor: 8, stops: 3 }, "en")).toBe("ND8 — 3 stops");
    expect(fill(ro, { factor: 2, stops: 1 }, "ro")).toBe("ND2 — 1 stop");
    expect(fill(ro, { factor: 1000, stops: 10 }, "ro")).toBe("ND1000 — 10 stopuri");
    expect(fill(ro, { factor: 0, stops: 20 }, "ro")).toBe("ND0 — 20 de stopuri");
  });
});
