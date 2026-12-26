// Channel tables. Checked on CHANNELS_CHECKED against the sources listed on the page:
// DJI from the O3 and O4 specifications, HDZero channel list from the VTX manual, Walksnail
// from the Goggles L manual. Channel widths of HDZero and the race channels of DJI O4 and
// Walksnail are community-collected (itsFPV channel map), the manufacturers do not print them.

export const CHANNELS_CHECKED = "2026-12-26";

export type Kind = "analog" | "digital";
export interface Channel {
  id: string;
  mhz: number;
}
export interface VideoSystem {
  id: string;
  name: string;
  kind: Kind;
  bandwidth: number;
  channels: Channel[]; // empty: the user types the frequency
}

const list = (prefix: string, values: number[]): Channel[] => values.map((mhz, i) => ({ id: `${prefix}${i + 1}`, mhz }));

export const ANALOG_BANDS = {
  A: list("A", [5865, 5845, 5825, 5805, 5785, 5765, 5745, 5725]),
  B: list("B", [5733, 5752, 5771, 5790, 5809, 5828, 5847, 5866]),
  E: list("E", [5705, 5685, 5665, 5645, 5885, 5905, 5925, 5945]),
  F: list("F", [5740, 5760, 5780, 5800, 5820, 5840, 5860, 5880]),
  R: list("R", [5658, 5695, 5732, 5769, 5806, 5843, 5880, 5917]),
} as const;
export type AnalogBand = keyof typeof ANALOG_BANDS;
export const ANALOG_BAND_IDS = Object.keys(ANALOG_BANDS) as AnalogBand[];
export const ANALOG_BANDWIDTH = 20;

const race = () => list("R", ANALOG_BANDS.R.map((c) => c.mhz));
const hdzero = (): Channel[] => [...race(), { id: "E1", mhz: 5705 }, { id: "F1", mhz: 5740 }, { id: "F2", mhz: 5760 }, { id: "F4", mhz: 5800 }];

export const VIDEO_SYSTEMS: VideoSystem[] = [
  { id: "an", name: "Analog 5.8", kind: "analog", bandwidth: ANALOG_BANDWIDTH, channels: [...ANALOG_BANDS.R, ...ANALOG_BANDS.F, ...ANALOG_BANDS.E, ...ANALOG_BANDS.A, ...ANALOG_BANDS.B] },
  { id: "o4", name: "DJI O4, 20 MHz", kind: "digital", bandwidth: 20, channels: list("CH", [5768.5, 5789.5, 5814.5]) },
  { id: "o4w", name: "DJI O4, 40 MHz", kind: "digital", bandwidth: 40, channels: list("CH", [5794.5]) },
  { id: "o4r", name: "DJI O4 racing, 20 MHz", kind: "digital", bandwidth: 20, channels: race() },
  { id: "o4rw", name: "DJI O4 racing, 40 MHz", kind: "digital", bandwidth: 40, channels: race() },
  { id: "o3", name: "DJI O3, 20 MHz", kind: "digital", bandwidth: 20, channels: list("CH", [5768.5, 5804.5, 5839.5]) },
  { id: "o3w", name: "DJI O3, 40 MHz", kind: "digital", bandwidth: 40, channels: list("CH", [5794.5]) },
  { id: "hz", name: "HDZero wide", kind: "digital", bandwidth: 27, channels: hdzero() },
  { id: "hzn", name: "HDZero narrow", kind: "digital", bandwidth: 17, channels: hdzero() },
  { id: "ws", name: "Walksnail Avatar", kind: "digital", bandwidth: 20, channels: list("CH", [5660, 5695, 5735, 5770, 5805, 5878, 5914, 5839]) },
  { id: "wsr", name: "Walksnail Avatar race", kind: "digital", bandwidth: 20, channels: race() },
  { id: "ca", name: "Custom, analog", kind: "analog", bandwidth: ANALOG_BANDWIDTH, channels: [] },
  { id: "cd", name: "Custom, digital", kind: "digital", bandwidth: 20, channels: [] },
];

export const getSystem = (id: string): VideoSystem | undefined => VIDEO_SYSTEMS.find((s) => s.id === id);

export interface OnboardSystem {
  id: string;
  name: string;
  lo: number;
  hi: number;
  transmits: boolean;
}

// Frequency-hopping links are counted as the whole band they hop over.
export const ONBOARD_SYSTEMS: OnboardSystem[] = [
  { id: "c868", name: "Control 868", lo: 863, hi: 870, transmits: true },
  { id: "c915", name: "Control 915", lo: 902, hi: 928, transmits: true },
  { id: "c24", name: "Control 2.4 GHz", lo: 2400, hi: 2483.5, transmits: true },
  { id: "c433", name: "Control 433", lo: 433.05, hi: 434.79, transmits: true },
  { id: "gnss", name: "GNSS L1", lo: 1559, hi: 1610, transmits: false },
];
export const LOW_VIDEO_BANDWIDTH = 20;
