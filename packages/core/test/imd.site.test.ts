// imd-fixtures.json holds what fpvdrone.racing/tools/fpv-imd-calculator showed for each input.
// The report must return exactly the same lines.
import { describe, expect, it } from "vitest";
import fixtures from "./imd-fixtures.json";
import { bestSetsReport, imdReport, type ImdState, type Locale } from "../src/imd/index";

describe(`IMD calculator: same result as the site (captured ${fixtures.captured})`, () => {
  for (const c of fixtures.cases)
    it(`${c.locale} ${c.id}`, () => {
      const input = c.input as Partial<ImdState>;
      if (c.find) expect(bestSetsReport(input, c.locale as Locale).sets).toEqual(c.shown.sets);
      else expect(imdReport(input, c.locale as Locale, true)).toMatchObject(c.shown);
    });
  it("bad input gives a message and the no-liability note, no result", () => {
    for (const bad of [null, { rows: [] }, { rows: [{}] }, { rows: [{ system: "nope", channel: "R1", bandwidth: "20", locked: false }] }, { threshold: 35 }]) {
      const r = imdReport(bad as never);
      expect([r.ok, r.changes.length, r.headline]).toEqual([false, 0, ""]);
      expect(r.message).toBeTruthy();
      expect(r.disclaimer.length).toBeGreaterThan(100);
    }
    expect(bestSetsReport({ pilots: 9 }).ok).toBe(false);
  });
});
