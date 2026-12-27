import { describe, expect, it } from "vitest";
import { DEFAULTS, formatDistance, formatHeight, fromHash, invalidFields, isComputable, toHash, type LosInputs } from "./params";

const sample: LosInputs = { ...DEFAULTS, lat: 45.798312345, lon: 24.125678901, antennaHeight: "3", droneAltitude: "120", radiusKm: 8, frequency: "0.9", obstacleMargin: "15" };

describe("los: inputs and share link", () => {
  it("writes the hash in the agreed format with 5-decimal coordinates", () => {
    expect(toHash(sample)).toBe("lat=45.79831&lon=24.12568&ah=3&da=120&r=8&f=0.9&om=15");
    expect(toHash(DEFAULTS)).toBe("ah=2&da=60&r=5&f=5.8&om=0");
  });

  it("restores the same inputs from the hash", () => {
    const back = fromHash(`#${toHash(sample)}`);
    expect(back).toEqual({ ...sample, lat: 45.79831, lon: 24.12568 });
    expect(toHash(back)).toBe(toHash(sample));
  });

  it("opens old links that still carry ref=ato or ref=agl", () => {
    expect(fromHash("#lat=45.79340&lon=24.15441&ah=2&da=60&ref=ato&r=5&f=5.8&om=0")).toEqual({ ...DEFAULTS, lat: 45.7934, lon: 24.15441 });
    expect(fromHash("#ah=3&da=120&ref=agl")).toEqual({ ...DEFAULTS, antennaHeight: "3", droneAltitude: "120" });
  });

  it("ignores broken or out-of-range values", () => {
    const back = fromHash("#lat=95&lon=24&ah=-3&da=9999&ref=zzz&r=25&f=7&om=abc");
    expect(back).toEqual(DEFAULTS);
    expect(fromHash("#lat=45.8")).toEqual(DEFAULTS); // a latitude alone is not a position
  });

  it("flags invalid fields and blocks the calculation", () => {
    expect(isComputable(sample)).toBe(true);
    expect(isComputable(DEFAULTS)).toBe(false); // no pilot position yet
    expect(invalidFields({ ...sample, droneAltitude: "0" }).droneAltitude).toBe(true);
    expect(invalidFields({ ...sample, droneAltitude: "501" }).droneAltitude).toBe(true);
    expect(invalidFields({ ...sample, antennaHeight: "" }).antennaHeight).toBe(true);
    expect(invalidFields({ ...sample, obstacleMargin: "41" }).obstacleMargin).toBe(true);
    expect(invalidFields({ ...sample, antennaHeight: "2,5" }).antennaHeight).toBe(false);
    expect(isComputable({ ...sample, obstacleMargin: "x" })).toBe(false);
  });

  it("formats metric and imperial values", () => {
    expect(formatHeight(487, "metric")).toBe("487 m");
    expect(formatHeight(120, "imperial")).toBe("394 ft");
    expect(formatDistance(4300, "metric")).toBe("4.3 km");
    expect(formatDistance(5000, "imperial")).toBe("3.1 mi");
  });
});
