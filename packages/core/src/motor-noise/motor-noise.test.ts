import { describe, expect, it } from "vitest";
import { calculate, DEFAULTS, fromHash, toHash, validate, type NoiseInputs } from "./inputs";
import { erpm, rpmFromErpm, telemetryValue } from "./rpm";
import { applyRules, cliSnippet } from "./rules";
import { lowestAlias } from "./spectrum";

const run = (patch: Partial<NoiseInputs> = {}) => {
  const inputs = { ...DEFAULTS, ...patch };
  const result = calculate(inputs)!;
  const rules = applyRules({ bands: result.bands, rpmFilter: inputs.rpmFilter, loopHz: inputs.loop });
  return { ...result, rules, ids: rules.map((r) => r.id) };
};

describe("specification tests", () => {
  it("1, 2: base set", () => {
    const r = run();
    expect(r.noLoad).toBeCloseTo(49_140);
    expect(r.maxRpm).toBeCloseTo(36_855);
    const expected = [[50, 614.25], [100, 1228.5], [150, 1842.75]];
    r.bands.forEach((b, i) => {
      expect(b.idleHz).toBeCloseTo(expected[i][0]);
      expect(b.maxHz).toBeCloseTo(expected[i][1]);
      expect(b.status).toBe("OK");
    });
  });
  it("3: RPM filter starts at 6000 RPM", () => {
    expect(run().rules.find((r) => r.id === "R2")?.values).toMatchObject({ min: 100, rpm: 6000, full: 150, fullRpm: 9000 });
  });
  it("4: eRPM and telemetry", () => {
    expect(erpm(run().maxRpm, 14)).toBeCloseTo(257_985);
    expect(telemetryValue(erpm(run().maxRpm, 14))).toBe(2580);
  });
  it("5: 3.2 kHz loop", () => {
    const r = run({ loop: 3200 });
    expect(r.bands.map((b) => b.status)).toEqual(["OK", "OK", "ALIAS"]);
    expect(r.bands[2].aliasHz).toBeCloseTo(1357.25);
    expect(r.ids).toContain("R3");
  });
  it("6: 25 000 KV whoop on 1S", () => {
    const r = run({ kv: "25000", cells: "1" });
    expect(r.maxRpm).toBeCloseTo(78_750);
    expect(r.bands[0].maxHz).toBeCloseTo(1312.5);
    expect(r.bands[1].aliasHz).toBeCloseTo(1375);
    expect(r.bands[2].aliasHz).toBeCloseTo(62.5);
    expect(r.ids).toEqual(expect.arrayContaining(["R3", "R4"]));
  });
  it("7: max RPM override ignores KV, cells and load", () => {
    expect(run({ maxRpm: "30000" }).bands[0].maxHz).toBe(500);
    expect(run({ maxRpm: "30000", kv: "", cells: "3", load: 0.5 }).bands[0].maxHz).toBe(500);
  });
  it("8: throttle marker at 50%", () => {
    const r = run({ throttle: 50 });
    expect(r.markerRpm).toBeCloseTo(19_927.5);
    expect(r.bands[0].markerHz).toBeCloseTo(332.125);
  });
  it("9: blade pass", () => {
    expect(run().bands.map((b) => b.bladePass)).toEqual([false, false, true]);
    expect(run({ blades: 2 }).bands.map((b) => b.bladePass)).toEqual([false, true, false]);
  });
  it("10: RPM filter off", () => {
    const r = run({ rpmFilter: false });
    expect(r.ids).toContain("R5");
    expect(r.ids).not.toContain("R1");
    expect(r.ids).not.toContain("R2");
    expect(cliSnippet(false, 14, 3)).toBeNull();
  });
  it("11: eRPM back to RPM", () => {
    expect(rpmFromErpm(257_985, 14)).toBe(36_855);
    expect(rpmFromErpm(257_985, 14) / 60).toBe(614.25);
  });
  it("12: low KV", () => {
    const r = run({ kv: "400" });
    expect(r.maxRpm).toBeCloseTo(7560);
    expect(r.ids).toContain("R6");
  });
  it("13: idle above max", () => {
    expect(validate({ ...DEFAULTS, idle: "40000" }).idle).toBe("idle");
    expect(calculate({ ...DEFAULTS, idle: "40000" })).toBeNull();
  });
});

describe("behaviour the specification left open", () => {
  it("a band that crosses the loop rate reflects down to 0 Hz even if its top does not", () => {
    // 3x at 4300 Hz: the top reflects to 300 Hz, but 4000 Hz on the way up reflects to 0.
    const r = run({ maxRpm: "86000" });
    expect(r.bands[2].aliasHz).toBeCloseTo(300);
    expect(r.bands[2].lowestAliasHz).toBe(0);
    expect(r.ids).toContain("R4");
    expect(lowestAlias(2000, 3000, 4000)).toBe(1000);
  });
  it("between 48% and 50% of the loop rate the notch no longer follows the motor", () => {
    const r = run({ maxRpm: "39000" }); // 3x = 1950 Hz
    expect(r.bands[2].status).toBe("LIMIT");
    expect(r.ids).toContain("R7");
  });
  it("no rule text id suggests lowpass changes and the snippet touches three settings only", () => {
    expect(cliSnippet(true, 12, 2)).toBe("set dshot_bidir = ON\nset motor_poles = 12\nset rpm_filter_harmonics = 2\nsave");
  });
  it("odd pole counts and fractional cells are rejected", () => {
    expect(validate({ ...DEFAULTS, poles: "13" }).poles).toBe("even");
    expect(validate({ ...DEFAULTS, cells: "4.5" }).cells).toBe("integer");
  });
  it("the share link restores every input", () => {
    const inputs: NoiseInputs = { kv: "2750", cells: "4", cellV: "4.35", load: 0.8, maxRpm: "31000", idle: "3500", blades: 2, poles: "12", loop: 8000, rpmFilter: false, harmonics: 1, throttle: 65 };
    expect(fromHash(new URLSearchParams(toHash(inputs)))).toEqual(inputs);
    expect(fromHash(new URLSearchParams("kv=<b>&loop=7&t=900"))).toEqual(DEFAULTS);
  });
});
