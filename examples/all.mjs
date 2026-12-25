// Run after building the core: cd packages/core && npm install && npm run build && cd ../.. && node examples/all.mjs
import { report } from "../packages/core/dist/index.js";

const runs = [
  ["nd", { mode: "known", fps: 30, shutterDenominator: 2000 }],
  ["gsd", { camera: "phantom4rtk", mode: "height", heightM: 100, areaHa: 10, speedMs: 8, minutesPerBattery: 25 }],
  ["range", { freqMhz: 5800, txPowerMw: 25 }],
  ["flight", { mode: "current", capacityMah: 1300, cells: 6, avgCurrentA: 20 }],
  ["kv", { kv: 1950, cells: 6, propInch: 5 }],
  ["lipo", { capacityMah: 1500, cells: 6, cRating: 100, packs: 3 }],
  ["thrust", { thrustPerMotorG: 1500, motors: 4, weightG: 650 }],
];

for (const [tool, input] of runs) {
  const r = report(tool, input);
  console.log(`\n${r.title}\n  input: ${JSON.stringify(input)}`);
  for (const row of r.rows) console.log(`  ${row.label}: ${row.value}`);
  for (const note of r.notes) console.log(`  Note: ${note}`);
  console.log(`  ${r.disclaimer}`);
}
