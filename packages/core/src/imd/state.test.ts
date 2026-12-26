import { describe, expect, it } from "vitest";
import { evaluate, setStatusRank } from "./imd";
import { defaultState, newRow, parse, paramsOf, radiosOf, rowTx, serialize, type ImdState } from "./state";

describe("IMD tool state", () => {
  it("the default set is a clean 100", () => {
    const s = defaultState();
    const r = evaluate(s.rows.map((row) => rowTx(row)!), paramsOf(s)!);
    expect([r.status, r.score]).toEqual(["CLEAN", 100]);
  });
  it("the share link restores every input", () => {
    const s: ImdState = {
      mode: "find",
      rows: [{ ...newRow("o4", "CH2"), locked: true }, newRow("cd", "5768.5", 27), newRow("hz", "F4", 17)],
      onboard: ["c868", "gnss"],
      lowVideo: true,
      lowVideoMhz: "1160",
      threshold: "30",
      spacing: "40",
      guard: "5",
      pilots: 6,
      bands: ["A", "R"],
    };
    expect(parse(new URLSearchParams(serialize(s)))).toEqual(s);
  });
  it("a broken link falls back to defaults", () => {
    expect(parse(new URLSearchParams("r=xx_R1_20_0~an_R9_20_0&n=99&b=Z&t=<b>"))).toEqual(defaultState());
  });
  it("custom frequencies and bandwidths outside the limits give no transmitter", () => {
    expect(rowTx(newRow("ca", "2400"))).toBeNull();
    expect(rowTx(newRow("an", "R1", 200))).toBeNull();
    expect(rowTx(newRow("ca", "5801,5"))?.mhz).toBe(5801.5);
  });
  it("on-board systems become radios", () => {
    const s = { ...defaultState(), lowVideo: true };
    expect(radiosOf(s, s.rows.map((r) => rowTx(r)!)).map((r) => r.id)).toEqual(["p0", "p1", "p2", "p3", "c24", "gnss", "lv"]);
  });
  it("with a threshold above the spacing the verdict follows the table and the search agrees", () => {
    const set = ["R1", "R2"].map((c) => rowTx(newRow("an", c))!);
    const params = { thresholdMhz: 60, minSpacingMhz: 37 };
    const r = evaluate(set, params);
    expect(r.status).toBe("RISK");
    expect(r.matrix[0][1]?.cause).toBe("product");
    expect(setStatusRank(set, params)).toBe(1);
  });
});
