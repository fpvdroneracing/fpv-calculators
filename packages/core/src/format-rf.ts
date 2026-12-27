// Result lines of the radio calculators with the rounding and wording of fpvdrone.racing/tools.
import { LABELS } from "./labels.js";
import type { Locale } from "./texts.js";
import type { AntennaResult, FresnelResult, VswrResult } from "./compute-rf.js";
import type { NearChannel } from "./vswr.js";
import type { Lines } from "./format.js";

const fmt = (l: Locale, n: number, digits = 1) =>
  new Intl.NumberFormat(l === "ro" ? "ro-RO" : "en-GB", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

export function fresnelLines(r: FresnelResult, l: Locale): Lines {
  const t = LABELS[l].fresnel;
  return {
    rows: [
      { label: t.midRadius, value: `${fmt(l, r.midRadiusM)} m` },
      { label: t.midRadius60, value: `${fmt(l, r.midRadiusM * 0.6)} m` },
      { label: t.radiusAtObstacle, value: `${fmt(l, r.radiusAtObstacleM)} m` },
      { label: t.bulge, value: `${fmt(l, r.bulgeM, 2)} m` },
      { label: t.lineHeight, value: `${fmt(l, r.lineHeightM)} m` },
      { label: t.clearance, value: `${fmt(l, r.clearanceM)} m` },
      { label: t.minDrone, value: `${fmt(l, r.minDroneHeightM)} m` },
      { label: t.minAntenna, value: `${fmt(l, r.minAntennaHeightM)} m` },
    ],
    notes: [t.status[r.status]],
  };
}

export function antennaLines(r: AntennaResult, l: Locale): Lines {
  const t = LABELS[l].antenna;
  if (r.mode === "frequency") return { rows: [{ label: t.resonant, value: `${fmt(l, r.resonantMhz, 0)} MHz` }], notes: [] };
  return {
    rows: [
      { label: t.quarter, value: `${fmt(l, r.quarterWaveMm)} mm` },
      { label: t.dipole, value: `${fmt(l, r.dipoleTotalMm)} mm` },
      { label: t.wavelength, value: `${fmt(l, r.wavelengthMm)} mm` },
      { label: t.cut, value: `${fmt(l, r.quarterWaveMm + 2, 0)} mm` },
    ],
    notes: r.freqMhz >= 5000 ? [t.videoNote] : [],
  };
}

export function vswrLines(r: VswrResult, l: Locale): Lines {
  const t = LABELS[l].vswr;
  const list = (items: NearChannel[]) =>
    items.map((c) => `${c.name} ${c.mhz} MHz (${c.offsetMhz > 0 ? "+" : ""}${fmt(l, c.offsetMhz, Number.isInteger(c.offsetMhz) ? 0 : 1)})`).join("; ");
  return {
    rows: [
      { label: "VSWR", value: `${fmt(l, r.vswr, 2)} : 1` },
      { label: t.returnLossShort, value: Number.isFinite(r.returnLossDb) ? `${fmt(l, r.returnLossDb)} dB` : "∞" },
      { label: t.reflectedShare, value: `${fmt(l, r.reflectedPct)} %` },
      { label: t.delivered, value: `${fmt(l, r.deliveredPct)} %` },
      { label: t.mismatch, value: `${fmt(l, r.mismatchLossDb, 2)} dB` },
      { label: t.rangeLoss, value: `${fmt(l, r.rangeLossPct)} %` },
      ...(r.channels ? [{ label: t.analog, value: list(r.channels.analog) }, { label: t.digital, value: list(r.channels.digital) }] : []),
    ],
    notes: [t.rating[r.rating], ...(r.channels === null ? [LABELS[l].invalid] : [])],
  };
}
