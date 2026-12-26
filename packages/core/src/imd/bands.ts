export interface Band {
  lo: number;
  hi: number;
}

export const bandOf = (centre: number, width: number): Band => ({ lo: centre - width / 2, hi: centre + width / 2 });

/** Length of the common part, 0 when the bands only touch or are apart. */
export const intersection = (a: Band, b: Band): number => Math.max(0, Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo));

/** Distance between two bands, 0 when they touch or intersect. */
export const gap = (a: Band, b: Band): number => Math.max(0, Math.max(a.lo, b.lo) - Math.min(a.hi, b.hi));

/** Share of the victim's band that is covered, in percent. */
export const overlapPct = (source: Band, victim: Band): number => (intersection(source, victim) / (victim.hi - victim.lo)) * 100;
