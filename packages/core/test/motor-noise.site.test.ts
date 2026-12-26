// noise-fixtures.json holds what fpvdrone.racing/tools/motor-noise-filter-calculator showed for each
// input. The report must return exactly the same lines.
import { describe, expect, it } from "vitest";
import fixtures from "./noise-fixtures.json";
import { erpmLine, noiseReport, type Locale, type NoiseInput } from "../src/motor-noise/index";

describe(`motor noise calculator: same result as the site (captured ${fixtures.captured})`, () => {
  for (const c of fixtures.cases)
    it(`${c.locale} ${c.id}`, () => {
      const r = noiseReport(c.input as NoiseInput, c.locale as Locale);
      const lines = r.ok ? { table: r.table, rows: r.rows, checks: r.checks.map((x) => `${x.id} ${x.text}`), cli: r.cli } : { message: r.message, fields: Object.values(r.fields) };
      expect(lines).toEqual(c.shown);
    });
  it("numbers and text give the same result", () => {
    expect(noiseReport({ kv: 1950, cells: 6 })).toEqual(noiseReport({ kv: "1950", cells: "6" }));
  });
  it("bad input gives a message and the no-liability note, no result", () => {
    for (const bad of [null, { kv: "abc" }, { loop: 12345 }, { blades: 2.5 }, { rpmFilter: "yes" }]) {
      const r = noiseReport(bad as never);
      expect([r.ok, r.rows.length, r.cli]).toEqual([false, 0, null]);
      expect(r.message).toBeTruthy();
      expect(r.disclaimer.length).toBeGreaterThan(100);
    }
  });
  it("eRPM converter", () => {
    expect(erpmLine(257985, 14)).toEqual({ ok: true, text: "36,855 RPM = 614 Hz" });
    expect(erpmLine(257985, 13).ok).toBe(false);
  });
});
