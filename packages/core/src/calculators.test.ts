import { describe, expect, it } from "vitest";
import { formatShutter, meteredShutterFromEv, ndStops, pickNd, stopsNeeded, targetShutter } from "./nd";
import { allowedLossDb, dbmToMw, eirpMw, fresnelMidRadiusM, fsplDb, maxRangeKm, mwToDbm } from "./range";
import { flightMinutes, hoverCurrentA, packVoltage, packWh } from "./flighttime";
import { machFraction, noLoadRpm, tipSpeedMs } from "./kv";
import { flightPlan, footprint, gsdCm, heightForGsd, missionEstimate, type CameraSpec } from "./gsd";
import { airClass, chargeCurrentA, chargerPowerW, lipoWh, maxContinuousA, packVoltages } from "./lipo";
import { hoverThrustShare, spareWeightG, thrustPerMotorForRatio, thrustToWeight, totalThrustG, twrClass } from "./thrust";

describe("ND maths", () => {
  it("180° rule", () => {
    expect(targetShutter(30)).toBeCloseTo(1 / 60, 10);
    expect(targetShutter(24)).toBeCloseTo(1 / 48, 10);
    expect(targetShutter(60, 90)).toBeCloseTo(1 / 240, 10);
  });
  it("ND naming ↔ stops", () => {
    expect(ndStops(8)).toBe(3);
    expect(ndStops(64)).toBe(6);
    expect(ndStops(1000)).toBeCloseTo(9.97, 2);
  });
  it("Sunny 16: EV15, f/16, ISO 100 → about 1/125 s", () => {
    expect(1 / meteredShutterFromEv(15, 16, 100)).toBeCloseTo(128, 0);
    // one stop more ISO halves the time
    expect(meteredShutterFromEv(15, 16, 200)).toBeCloseTo(meteredShutterFromEv(15, 16, 100) / 2, 10);
  });
  it("30 fps, camera meters 1/2000 → ~5 stops → ND32", () => {
    const p = pickNd(1 / 2000, targetShutter(30));
    expect(p.stops).toBeCloseTo(5.06, 2);
    expect(p.factor).toBe(32);
    expect(p.weaker).toBe(16);
    expect(p.stronger).toBe(64);
    expect(formatShutter(p.resultShutterS)).toBe("1/63");
  });
  it("no filter when the metered shutter is already slow enough", () => {
    const p = pickNd(1 / 60, targetShutter(30));
    expect(p.factor).toBeNull();
    expect(stopsNeeded(1 / 50, 1 / 60)).toBeLessThan(0);
  });
  it("ND1000 is the top of the range", () => {
    expect(pickNd(1 / 60000, 1 / 50).factor).toBe(1000);
  });
});

// Phantom 4 Pro class camera: 1-inch 13.2 mm wide sensor, 8.8 mm real focal length, 5472 px wide.
const ONE_INCH: CameraSpec = { sensorWidthMm: 13.2, sensorHeightMm: 8.8, focalMm: 8.8, imageWidthPx: 5472, imageHeightPx: 3648 };

describe("GSD maths", () => {
  it("1-inch 8.8 mm at 100 m ≈ 2.74 cm/px (widely published reference)", () => {
    expect(gsdCm(ONE_INCH, 100)).toBeCloseTo(2.74, 2);
  });
  it("Pix4D worked example: 6.17 mm sensor, 5 mm lens, 4000 px, 5 cm/px → 162.07 m", () => {
    const pix4d: CameraSpec = { sensorWidthMm: 6.17, sensorHeightMm: 4.6275, focalMm: 5, imageWidthPx: 4000, imageHeightPx: 3000 };
    expect(heightForGsd(pix4d, 5)).toBeCloseTo(162.07, 2);
    expect(gsdCm(pix4d, 162.07)).toBeCloseTo(5.0, 3);
  });
  it("4/3 sensor 17.3 mm, 12.29 mm lens, 5280 px at 100 m ≈ 2.67 cm/px", () => {
    const m3e: CameraSpec = { sensorWidthMm: 17.3, sensorHeightMm: 13.0, focalMm: 12.29, imageWidthPx: 5280, imageHeightPx: 3956 };
    expect(gsdCm(m3e, 100)).toBeCloseTo(2.67, 2);
  });
  it("height for a target GSD is the inverse", () => {
    expect(heightForGsd(ONE_INCH, gsdCm(ONE_INCH, 73))).toBeCloseTo(73, 8);
  });
  it("footprint and spacing", () => {
    const f = footprint(ONE_INCH, 100);
    expect(f.widthM).toBeCloseTo(150, 0);
    expect(f.heightM).toBeCloseTo(100, 0);
    const p = flightPlan(ONE_INCH, 100, 0.8, 0.7);
    expect(p.photoSpacingM).toBeCloseTo(20, 0);
    expect(p.lineSpacingM).toBeCloseTo(45, 0);
    expect(p.photosPerHectare).toBeCloseTo(10_000 / (p.photoSpacingM * p.lineSpacingM), 8);
  });
  it("mission: 10 ha at 100 m, 80/70 % overlap, 5 m/s → 2.22 km of lines, 7.4 min, a photo every 4 s", () => {
    const p = flightPlan(ONE_INCH, 100, 0.8, 0.7);
    const m = missionEstimate(10, p, 5, 20);
    expect(m.pathKm).toBeCloseTo(100_000 / p.lineSpacingM / 1000, 8);
    expect(m.pathKm).toBeCloseTo(2.22, 2);
    expect(m.flightMin).toBeCloseTo(7.41, 2);
    expect(m.photoIntervalS).toBeCloseTo(4.0, 1);
    expect(m.batteries).toBe(1);
    expect(missionEstimate(100, p, 5, 20).batteries).toBe(4); // 74.1 min ÷ 20
    expect(() => missionEstimate(10, p, 0, 20)).toThrow();
  });
  it("rejects nonsense", () => {
    expect(() => gsdCm(ONE_INCH, 0)).toThrow();
    expect(() => flightPlan(ONE_INCH, 100, 1, 0.5)).toThrow();
  });
});

describe("FPV range maths", () => {
  it("dBm ↔ mW", () => {
    expect(mwToDbm(1000)).toBeCloseTo(30, 10);
    expect(mwToDbm(25)).toBeCloseTo(13.98, 2);
    expect(dbmToMw(20)).toBeCloseTo(100, 8);
  });
  it("FSPL: 1 km at 2400 MHz ≈ 100.05 dB; Campbell Scientific example 32.2 km at 170 MHz ≈ 107.2 dB", () => {
    expect(Math.abs(fsplDb(1, 2400) - 100.05)).toBeLessThan(0.02);
    expect(Math.abs(fsplDb(10, 5800) - 127.72)).toBeLessThan(0.02);
    expect(Math.abs(fsplDb(32.2, 170) - 107.2)).toBeLessThan(0.05);
  });
  it("range is the inverse of the path loss", () => {
    const i = { freqMhz: 5800, txPowerMw: 25, txGainDbi: 2, rxGainDbi: 2, rxSensitivityDbm: -90, fadeMarginDb: 10 };
    const d = maxRangeKm(i);
    expect(fsplDb(d, 5800)).toBeCloseTo(allowedLossDb(i), 8);
  });
  it("6 dB more budget doubles the free-space range", () => {
    const base = { freqMhz: 5800, txPowerMw: 25, txGainDbi: 0, rxGainDbi: 0, rxSensitivityDbm: -90, fadeMarginDb: 10 };
    expect(maxRangeKm({ ...base, rxGainDbi: 6.0206 }) / maxRangeKm(base)).toBeCloseTo(2, 4);
  });
  it("Fresnel radius and EIRP", () => {
    expect(fresnelMidRadiusM(1, 5.8)).toBeCloseTo(3.592, 2);
    expect(fresnelMidRadiusM(10, 5.8)).toBeCloseTo(11.358, 1);
    expect(eirpMw(25, 3)).toBeCloseTo(49.9, 1);
  });
});

describe("flight time maths", () => {
  it("1500 mAh, 80 % usable, 20 A average → 3.6 min", () => {
    expect(flightMinutes(1500, 0.8, 20)).toBeCloseTo(3.6, 8);
  });
  it("pack voltage and energy", () => {
    expect(packVoltage(6, "lipo")).toBeCloseTo(22.2, 8);
    expect(packWh(1300, packVoltage(6, "lipo"))).toBeCloseTo(28.86, 2);
  });
  it("hover current from weight and efficiency: 700 g at 5 g/W on 22.2 V ≈ 6.31 A", () => {
    expect(hoverCurrentA(700, 5, 22.2)).toBeCloseTo(6.306, 3);
  });
  it("rejects nonsense", () => {
    expect(() => flightMinutes(1500, 1.2, 20)).toThrow();
    expect(() => packVoltage(0, "lipo")).toThrow();
  });
});

describe("KV maths", () => {
  it("1950 KV on 6S full (25.2 V) → 49 140 RPM no load", () => {
    expect(noLoadRpm(1950, 25.2)).toBeCloseTo(49140, 6);
  });
  it("5-inch prop at 49 140 RPM ≈ 326.8 m/s tip speed ≈ 0.95 Mach", () => {
    const v = tipSpeedMs(49140, 5);
    expect(v).toBeCloseTo(326.8, 1);
    expect(machFraction(v)).toBeCloseTo(0.953, 3);
  });
});

describe("LiPo maths", () => {
  it("1C charge: 1500 mAh → 1.5 A; three in parallel → 4.5 A; six → 9 A (Oscar Liang's worked examples)", () => {
    expect(chargeCurrentA(1500)).toBeCloseTo(1.5, 10);
    expect(chargeCurrentA(1500, 1, 3)).toBeCloseTo(4.5, 10);
    expect(chargeCurrentA(1500, 1, 6)).toBeCloseTo(9, 10);
    expect(chargeCurrentA(300)).toBeCloseTo(0.3, 10);
    expect(chargeCurrentA(1300, 2)).toBeCloseTo(2.6, 10);
  });
  it("C rating: 1500 mAh 100C → 150 A continuous", () => {
    expect(maxContinuousA(1500, 100)).toBeCloseTo(150, 10);
    expect(maxContinuousA(850, 75)).toBeCloseTo(63.75, 10);
  });
  it("pack voltages: 4S LiPo 16.8 V full, 14.8 V nominal, 15.2–15.4 V storage, 14.0 V landing", () => {
    const v = packVoltages(4, "lipo");
    expect(v.full).toBeCloseTo(16.8, 8);
    expect(v.nominal).toBeCloseTo(14.8, 8);
    expect(v.storageLow).toBeCloseTo(15.2, 8);
    expect(v.storageHigh).toBeCloseTo(15.4, 8);
    expect(v.land).toBeCloseTo(14.0, 8);
    expect(v.parallelMaxDiff).toBeCloseTo(0.4, 8);
    expect(packVoltages(6, "lihv").full).toBeCloseTo(26.1, 8);
  });
  it("energy and air travel class", () => {
    expect(lipoWh(1300, 6, "lipo")).toBeCloseTo(28.86, 2);
    expect(airClass(28.86)).toBe("free");
    expect(lipoWh(5000, 6, "lipo")).toBeCloseTo(111, 6);
    expect(airClass(111)).toBe("approval");
    expect(airClass(100)).toBe("free");
    expect(airClass(160)).toBe("approval");
    expect(airClass(160.1)).toBe("forbidden");
  });
  it("charger power: six 6S 1500 mAh at 1C → 9 A × 25.2 V = 226.8 W", () => {
    expect(chargerPowerW(chargeCurrentA(1500, 1, 6), 6, "lipo")).toBeCloseTo(226.8, 6);
  });
  it("rejects nonsense", () => {
    expect(() => chargeCurrentA(0)).toThrow();
    expect(() => chargeCurrentA(1500, 1, 1.5)).toThrow();
    expect(() => packVoltages(0, "lipo")).toThrow();
    expect(() => maxContinuousA(1500, 0)).toThrow();
  });
});

describe("thrust-to-weight maths", () => {
  it("4 × 1500 g on a 650 g quad → 6000 g, 9.23:1, hover at 10.8 % of max thrust", () => {
    expect(totalThrustG(1500, 4)).toBe(6000);
    const r = thrustToWeight(1500, 4, 650);
    expect(r).toBeCloseTo(9.23, 2);
    expect(hoverThrustShare(r)).toBeCloseTo(0.1083, 4);
  });
  it("1 kg quad needs 500 g per motor for 2:1 (the rule-of-thumb minimum)", () => {
    expect(thrustPerMotorForRatio(1000, 4, 2)).toBe(500);
    expect(thrustToWeight(500, 4, 1000)).toBe(2);
  });
  it("classes at the published thresholds", () => {
    expect(twrClass(1.9)).toBe("tooLow");
    expect(twrClass(2)).toBe("minimum");
    expect(twrClass(3)).toBe("cinematic");
    expect(twrClass(4.99)).toBe("cinematic");
    expect(twrClass(5)).toBe("freestyle");
    expect(twrClass(10)).toBe("racing");
  });
  it("spare weight before the ratio falls to 2:1", () => {
    expect(spareWeightG(1500, 4, 650)).toBe(2350);
    expect(spareWeightG(300, 4, 700)).toBe(-100);
    expect(spareWeightG(1500, 4, 650, 5)).toBe(550);
  });
  it("rejects nonsense", () => {
    expect(() => thrustToWeight(1500, 4, 0)).toThrow();
    expect(() => totalThrustG(1500, 0)).toThrow();
    expect(() => twrClass(0)).toThrow();
  });
});
