// Every case in site-fixtures.json holds the result lines that the calculators on fpvdrone.racing/tools
// showed for that input. The package must return exactly the same lines.
import { describe, expect, it } from "vitest";
import fixtures from "./site-fixtures.json";
import radio from "./rf-fixtures.json";
import { report, type InputMap, type Locale, type ToolKey } from "../src/index";

describe(`same numbers as the site (captured ${fixtures.captured})`, () => {
  for (const c of [...fixtures.cases, ...radio.cases]) {
    it(`${c.locale} ${c.id}`, () => {
      const r = report(c.tool as ToolKey, c.input as InputMap[ToolKey], c.locale as Locale);
      expect(r.rows).toEqual(c.rows);
      expect(r.ok ? null : r.message).toBe(c.message);
      expect(r.notes).toEqual(c.notes);
    });
  }
  it("covers all ten form calculators in both languages", () => {
    const seen = new Set([...fixtures.cases, ...radio.cases].map((c) => `${c.tool}/${c.locale}`));
    expect(seen.size).toBe(20);
  });
});
