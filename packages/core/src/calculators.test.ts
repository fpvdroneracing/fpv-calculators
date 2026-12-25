import { describe, expect, it } from "vitest";
import { formatShutter, meteredShutterFromEv, ndStops, pickNd, stopsNeeded, targetShutter } from "./nd";
import { allowedLossDb, dbmToMw, eirpMw, fresnelMidRadiusM, fsplDb, maxRangeKm, mwToDbm } from "./range";
import { flightMinutes, hoverCurrentA, packVoltage, packWh } from "./flighttime";
import { machFraction, noLoadRpm, tipSpeedMs } from "./kv";
import { flightPlan, footprint, gsdCm, heightForGsd, type CameraSpec } from "./gsd";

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
