import { describe, expect, it } from "vitest";
import { checkClearance, earthBulgeM, fresnelRadiusM } from "./fresnel";
import { antennaLengths, frequencyForLegMhz } from "./antenna";
import { gammaFromPower, gammaFromReturnLoss, gammaFromVswr, matchFromGamma, nearestChannels } from "./vswr";
import { fresnelMidRadiusM } from "./range";

describe("fresnel", () => {
  it("matches the ITU-R P.530 short form at mid-path (5.8 GHz, 1 km ≈ 3.59 m)", () => {
    expect(fresnelRadiusM(5800, 500, 500)).toBeCloseTo(3.59, 2);
    expect(fresnelRadiusM(5800, 500, 500)).toBeCloseTo(fresnelMidRadiusM(1, 5.8), 1);
    expect(fresnelRadiusM(2400, 2500, 2500)).toBeCloseTo(12.5, 1);
  });
  it("Earth bulge in the middle of 10 km is about 1.47 m with k = 4/3", () => {
    expect(earthBulgeM(5000, 5000)).toBeCloseTo(1.47, 2);
  });
  const base = { freqMhz: 5800, distanceM: 1000, antennaHeightM: 2, droneHeightM: 60, obstacleAtM: 500, obstacleHeightM: 10 };
  it("classifies clear, marginal and blocked", () => {
    expect(checkClearance(base).status).toBe("clear"); // line 31 m over a 10 m obstacle
    expect(checkClearance({ ...base, obstacleHeightM: 30 }).status).toBe("marginal");
    expect(checkClearance({ ...base, obstacleHeightM: 40 }).status).toBe("blocked");
  });
  it("the minimum heights give exactly 60 % of the zone", () => {
    const i = { ...base, obstacleHeightM: 40 };
    const r = checkClearance(i);
    for (const fixed of [{ ...i, droneHeightM: r.minDroneHeightM }, { ...i, antennaHeightM: r.minAntennaHeightM }]) {
      const c = checkClearance(fixed);
      expect(c.clearanceM).toBeCloseTo(0.6 * c.radiusAtObstacleM, 6);
    }
  });
  it("rejects an obstacle outside the path", () => {
    expect(() => checkClearance({ ...base, obstacleAtM: 1000 })).toThrow(RangeError);
    expect(() => checkClearance({ ...base, obstacleAtM: 0 })).toThrow(RangeError);
  });
});

describe("antenna lengths", () => {
  it("free-space quarter wave at 868 MHz is 86.3 mm, at 2440 MHz 30.7 mm", () => {
    expect(antennaLengths(868, 1).quarterWaveMm).toBeCloseTo(86.35, 1);
    expect(antennaLengths(2440, 1).quarterWaveMm).toBeCloseTo(30.72, 1);
  });
  it("k = 0.95 reproduces the 468/f feet rule for a dipole within 0.2 %", () => {
    const feetRuleMm = (468 / 100) * 304.8;
    expect(Math.abs(antennaLengths(100).dipoleTotalMm / feetRuleMm - 1)).toBeLessThan(0.002);
  });
  it("length and frequency are inverse", () => {
    expect(frequencyForLegMhz(antennaLengths(915).quarterWaveMm)).toBeCloseTo(915, 6);
  });
});

describe("vswr", () => {
  it("VSWR 2:1 = 9.54 dB return loss, 11.1 % reflected, 0.51 dB mismatch loss", () => {
    const m = matchFromGamma(gammaFromVswr(2));
    expect(m.returnLossDb).toBeCloseTo(9.54, 2);
    expect(m.reflectedPct).toBeCloseTo(11.11, 2);
    expect(m.mismatchLossDb).toBeCloseTo(0.51, 2);
    expect(m.rating).toBe("good");
  });
  it("VSWR 1.5:1 = 13.98 dB, 4 % reflected", () => {
    const m = matchFromGamma(gammaFromVswr(1.5));
    expect(m.returnLossDb).toBeCloseTo(13.98, 2);
    expect(m.reflectedPct).toBeCloseTo(4, 6);
    expect(m.rating).toBe("excellent");
  });
  it("return loss and power readings give the same VSWR", () => {
    expect(matchFromGamma(gammaFromReturnLoss(9.5424)).vswr).toBeCloseTo(2, 3);
    expect(matchFromGamma(gammaFromPower(900, 100)).vswr).toBeCloseTo(2, 6);
  });
  it("handles a perfect match and rejects impossible input", () => {
    expect(matchFromGamma(0)).toMatchObject({ vswr: 1, reflectedPct: 0, mismatchLossDb: 0 });
    expect(() => gammaFromVswr(0.9)).toThrow(RangeError);
    expect(() => gammaFromReturnLoss(0)).toThrow(RangeError);
    expect(() => gammaFromPower(100, 100)).toThrow(RangeError);
  });
  it("lists the closest channels first", () => {
    const { analog, digital } = nearestChannels(5800, 3);
    expect(analog[0]).toMatchObject({ name: "F4", mhz: 5800, offsetMhz: 0 });
    expect(Math.abs(analog[1].offsetMhz)).toBeLessThanOrEqual(Math.abs(analog[2].offsetMhz));
    expect(digital).toHaveLength(3);
  });
});
