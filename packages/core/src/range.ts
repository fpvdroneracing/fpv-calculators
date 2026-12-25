// Theoretical line-of-sight radio range for FPV (pure functions, no UI).
// Free-space path loss (ITU-R P.525): FSPL[dB] = 20·log10(d[km]) + 20·log10(f[MHz]) + 32.45
// Link budget: received = TX power + TX gain + RX gain − FSPL; the link holds while
// received ≥ receiver sensitivity + fade margin. Real range is shorter: obstacles, terrain,
// interference, antenna orientation and body blocking are not modelled.

export const FSPL_CONST_KM_MHZ = 32.45; // with c = 299 792 458 m/s (ITU rounds to 32.4)

export function mwToDbm(mw: number): number {
  if (!(mw > 0)) throw new RangeError("power must be > 0 mW");
  return 10 * Math.log10(mw);
}

export function dbmToMw(dbm: number): number {
  return 10 ** (dbm / 10);
}

export function fsplDb(distanceKm: number, freqMhz: number): number {
  if (!(distanceKm > 0) || !(freqMhz > 0)) throw new RangeError("distance and frequency must be > 0");
  return 20 * Math.log10(distanceKm) + 20 * Math.log10(freqMhz) + FSPL_CONST_KM_MHZ;
}

export interface LinkInput {
  freqMhz: number;
  txPowerMw: number;
  txGainDbi: number;
  rxGainDbi: number;
  rxSensitivityDbm: number; // e.g. -90 (from the receiver's datasheet)
  fadeMarginDb: number; // safety margin, e.g. 10–20 dB
}

/** Path loss the link can afford, in dB. */
export function allowedLossDb(i: LinkInput): number {
  return mwToDbm(i.txPowerMw) + i.txGainDbi + i.rxGainDbi - i.rxSensitivityDbm - i.fadeMarginDb;
}

/** Theoretical maximum line-of-sight distance in km (free space). */
export function maxRangeKm(i: LinkInput): number {
  if (!(i.freqMhz > 0)) throw new RangeError("frequency must be > 0");
  const loss = allowedLossDb(i);
  return 10 ** ((loss - 20 * Math.log10(i.freqMhz) - FSPL_CONST_KM_MHZ) / 20);
}

/** Radius of the first Fresnel zone at mid-path in metres (d in km, f in GHz), ITU-R P.530: 17.3·√(d1·d2/(f·d)). */
export function fresnelMidRadiusM(distanceKm: number, freqGhz: number): number {
  if (!(distanceKm > 0) || !(freqGhz > 0)) throw new RangeError("distance and frequency must be > 0");
  return 8.65 * Math.sqrt(distanceKm / freqGhz);
}

/** Effective isotropic radiated power in mW (TX power + antenna gain), to compare with legal limits. */
export function eirpMw(txPowerMw: number, txGainDbi: number): number {
  return dbmToMw(mwToDbm(txPowerMw) + txGainDbi);
}

// Licence-exempt power limits for the bands hobby FPV uses, checked 12.12.2026 in CEPT ERC/REC 70-03
// (Annex 1 rows i/j, Annex 3 row b, h1.x) and ANCOM RO-IR 01 (Romania, edition 2/2018). National rules and
// amateur-radio licences can differ, so the page always says to check them.
export const BAND_NOTES: Record<"5800" | "2400" | "868" | "915" | "custom", { en: string; ro: string }> = {
  "5800": {
    en: "EU (CEPT ERC/REC 70-03) and Romania (ANCOM): 5725–5875 MHz short-range devices may radiate up to 25 mW EIRP without a licence. Check your national rules.",
    ro: "UE (CEPT ERC/REC 70-03) și România (ANCOM): în 5725–5875 MHz, dispozitivele cu rază scurtă pot radia până la 25 mW p.e.i.r. fără licență. Verifică regulile naționale.",
  },
  "2400": {
    en: "EU and Romania: 2400–2483.5 MHz non-specific short-range devices up to 10 mW EIRP; CEPT allows up to 100 mW EIRP for wideband data systems with adaptive access (ERC/REC 70-03 Annex 3). Check your national rules.",
    ro: "UE și România: în 2400–2483,5 MHz, dispozitivele nespecifice cu rază scurtă până la 10 mW p.e.i.r.; CEPT permite până la 100 mW p.e.i.r. pentru sisteme de date de bandă largă cu acces adaptiv (ERC/REC 70-03 Anexa 3). Verifică regulile naționale.",
  },
  "868": {
    en: "EU and Romania: 863–870 MHz is mostly limited to 25 mW ERP with duty-cycle limits; a few sub-bands allow more. Check the exact sub-band and your national rules.",
    ro: "UE și România: 863–870 MHz este limitat în general la 25 mW p.e.r. cu limite de ciclu de funcționare; câteva subbenzi permit mai mult. Verifică subbanda exactă și regulile naționale.",
  },
  "915": {
    en: "Rules for 915 MHz differ by region and country. Check your national rules before transmitting.",
    ro: "Regulile pentru 915 MHz diferă de la o regiune și țară la alta. Verifică regulile naționale înainte să emiți.",
  },
  custom: {
    en: "Power limits depend on the band and the country. Check the rules that apply where you fly.",
    ro: "Limitele de putere depind de bandă și de țară. Verifică regulile care se aplică acolo unde zbori.",
  },
};
