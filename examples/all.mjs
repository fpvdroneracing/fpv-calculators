// Run after building the core: cd packages/core && npm install && npm run build && cd ../.. && node examples/all.mjs
import { report } from "../packages/core/dist/index.js";
import { bestSetsReport, imdReport, newRow } from "../packages/core/dist/imd/index.js";
import { noiseReport } from "../packages/core/dist/motor-noise/index.js";

const runs = [
  ["nd", { mode: "known", fps: 30, shutterDenominator: 2000 }],
  ["gsd", { camera: "phantom4rtk", mode: "height", heightM: 100, areaHa: 10, speedMs: 8, minutesPerBattery: 25 }],
  ["range", { freqMhz: 5800, txPowerMw: 25 }],
  ["flight", { mode: "current", capacityMah: 1300, cells: 6, avgCurrentA: 20 }],
  ["kv", { kv: 1950, cells: 6, propInch: 5 }],
  ["lipo", { capacityMah: 1500, cells: 6, cRating: 100, packs: 3 }],
  ["thrust", { thrustPerMotorG: 1500, motors: 4, weightG: 650 }],
  ["fresnel", { freqMhz: 5800, distanceKm: 2, obstacleAtKm: 1, antennaHeightM: 2, droneHeightM: 60, obstacleHeightM: 20 }],
  ["antenna", { mode: "length", freqMhz: 868 }],
  ["vswr", { mode: "vswr", vswr: 1.5, bestMhz: 5800 }],
];

for (const [tool, input] of runs) {
  const r = report(tool, input);
  console.log(`\n${r.title}\n  input: ${JSON.stringify(input)}`);
  for (const row of r.rows) console.log(`  ${row.label}: ${row.value}`);
  for (const note of r.notes) console.log(`  Note: ${note}`);
  console.log(`  ${r.disclaimer}`);
}

const imd = imdReport({ rows: [newRow("an", "R1"), newRow("an", "R2"), newRow("an", "R3")] });
console.log(`\n${imd.title}\n  R1 + R2 + R3: ${imd.headline}\n  ${imd.changes.join("\n  ")}`);
for (const s of bestSetsReport({ pilots: 4 }).sets) console.log(`  Best for 4 pilots: ${s.channels}: ${s.result}`);
console.log(`  ${imd.disclaimer}`);

const noise = noiseReport({ kv: 1950, cells: 6, loop: 3200 });
console.log(`\n${noise.title}`);
for (const line of [noise.tableHead, ...noise.table]) console.log(`  ${line.join(" | ")}`);
for (const c of noise.checks) console.log(`  ${c.text}`);
console.log(`  ${noise.disclaimer}`);
