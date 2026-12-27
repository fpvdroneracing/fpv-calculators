# FPV and drone calculators

Twelve calculators for drone pilots, as plain TypeScript functions with tests. This is the maths behind the free tools at [fpvdrone.racing/tools](https://fpvdrone.racing/tools), published so anyone can read it, check it and reuse it.

**[Try it online](https://fpvdrone.racing/tools)**: no account, English and Romanian.

**[Use the code](#use-it)**: clone, build and run the example.

| Calculator | What it answers | Online version |
|---|---|---|
| ND filter | Which ND filter gives the shutter speed of the 180° rule at your frame rate | [open](https://fpvdrone.racing/tools/nd-filter-calculator) |
| GSD and mapping mission | Ground sample distance for a camera and flight height, the height for a target GSD, photo footprint and spacing for your overlap; for an area: photo count, time between photos, length of the flight lines, time on the lines and batteries needed | [open](https://fpvdrone.racing/tools/gsd-calculator) |
| FPV range | Theoretical line-of-sight range from frequency, power, antennas and receiver sensitivity, with Fresnel zone and EIRP | [open](https://fpvdrone.racing/tools/fpv-range-calculator) |
| Flight time | Minutes in the air from battery capacity and average current, or from weight and hover efficiency | [open](https://fpvdrone.racing/tools/flight-time-calculator) |
| Motor KV | No-load RPM from KV and voltage, propeller tip speed and its share of the speed of sound | [open](https://fpvdrone.racing/tools/motor-kv-calculator) |
| LiPo battery | Charge current at a C rate, also for packs in parallel, maximum current by C rating, full, nominal and storage voltage, watt-hours and the air travel class | [open](https://fpvdrone.racing/tools/lipo-battery-calculator) |
| Thrust to weight | Thrust-to-weight ratio from motor thrust and all-up weight, the share of thrust needed to hover, the flying style it suits and the thrust per motor for other styles | [open](https://fpvdrone.racing/tools/thrust-to-weight-calculator) |
| Fresnel zone | Size of the Fresnel zone, whether an obstacle gets into it and how high the drone or the antenna has to be | [open](https://fpvdrone.racing/tools/fresnel-zone-calculator) |
| Antenna length | Dipole and quarter-wave lengths for a frequency, or the resonant frequency of a wire | [open](https://fpvdrone.racing/tools/antenna-length-calculator) |
| VSWR | VSWR, return loss and power lost from an analyzer reading, and the video channels closest to the best frequency of the antenna | [open](https://fpvdrone.racing/tools/vswr-calculator) |
| FPV channels and IMD | Which video channels of a group disturb each other: third-order intermodulation with the 0–100 score for analog sets, overlap between analog, DJI, HDZero and Walksnail channels, harmonics of control links and 1.2/1.3 GHz video, and the best sets for 2 to 6 pilots | [open](https://fpvdrone.racing/tools/fpv-imd-calculator) |
| Motor noise and RPM filter | At which frequencies the motors make noise from idle to full throttle, which part the Betaflight RPM filter follows, where aliasing starts, eRPM to RPM and the CLI lines | [open](https://fpvdrone.racing/tools/motor-noise-filter-calculator) |

Texts and number formats are available in English and Romanian, the two languages of the site.

## Estimates only

Every result is an estimate for planning. Real flights differ: light changes, batteries age, terrain and interference shorten radio range, and so on. Each calculator returns the list of factors that change the real result and a short no-liability note, and any app built on this code should show them next to the numbers, as the site does.

The range calculator gives a theoretical figure, not a safe flying distance. It does not check the power limits of your country. The GSD calculator is not a survey. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

## Use it

The package is not on npm. Clone the repository and build the core:

```sh
git clone https://github.com/fpvdroneracing/fpv-calculators.git
cd fpv-calculators/packages/core
npm install
npm run build
cd ../..
node examples/all.mjs
```

```js
import { report } from "./packages/core/dist/index.js";

const r = report("kv", { kv: 1950, cells: 6, propInch: 5 });
for (const row of r.rows) console.log(`${row.label}: ${row.value}`);
console.log(r.disclaimer);
```

Output:

```
Pack voltage: 25.20 V
No-load RPM: 49,140 RPM
Propeller tip speed: 326.8 m/s
Propeller tip speed (km/h): 1,176 km/h
Share of the speed of sound: 95.3 %
This calculator gives an estimate for comparison and planning only, not a measured value. Check your motor and propeller makers' limits. fpvdrone.racing accepts no liability for decisions or results based on these numbers.
```

`report(tool, input, locale)` checks the input, runs the maths and returns the values, the formatted lines, the factors and the note. `tool` is `"nd"`, `"gsd"`, `"range"`, `"flight"`, `"kv"`, `"lipo"`, `"thrust"`, `"fresnel"`, `"antenna"` or `"vswr"`; `locale` is `"en"` (default) or `"ro"`. If the input is not valid, `ok` is `false` and `message` says what to fix; no number is returned.

The lower layers are exported too:

- `computeNd`, `computeGsd`, `computeRange`, `computeFlight`, `computeKv`, `computeLipo`, `computeThrust`, `computeFresnel`, `computeAntenna`, `computeVswr` return raw values without rounding.
- The single formulas (`targetShutter`, `pickNd`, `gsdCm`, `heightForGsd`, `flightPlan`, `fsplDb`, `maxRangeKm`, `fresnelMidRadiusM`, `eirpMw`, `flightMinutes`, `hoverCurrentA`, `noLoadRpm`, `tipSpeedMs` and others) are pure functions with no dependencies.
- `cameraPresets` holds four DJI cameras for the GSD calculator. Three of them carry `approximate: true`: DJI does not publish their real focal length, so the value comes from photo metadata in published tests. Check your own camera.

Inputs for each calculator are described by the types in [`packages/core/src/compute.ts`](packages/core/src/compute.ts). The formulas and their sources are in [`docs/formulas.md`](docs/formulas.md).

### FPV channels and motor noise

These two have inputs and results of their own, so they are separate entry points: `fpv-calculators/imd` and `fpv-calculators/motor-noise`.

```js
import { bestSetsReport, imdReport, newRow } from "./packages/core/dist/imd/index.js";
import { noiseReport } from "./packages/core/dist/motor-noise/index.js";

const r = imdReport({ rows: [newRow("an", "R1"), newRow("an", "R2"), newRow("an", "R3")] });
console.log(r.headline, r.changes, r.disclaimer);
console.log(bestSetsReport({ pilots: 4, bands: ["R", "F"] }).sets);

const n = noiseReport({ kv: 1950, cells: 6, loop: 4000 });
console.log(n.table, n.checks, n.cli, n.disclaimer);
```

`imdReport` compares frequencies only: power, distance and filter quality are not in it, and it does not know which channels are legal in your country. `noiseReport` never suggests raising a filter cutoff or switching a filter off. Confirm its result with a blackbox log and check motor temperature after any filter change.

## How the numbers are checked

```sh
cd packages/core
npm test
```

- `src/calculators.test.ts` checks the formulas against published reference values: the Pix4D worked example for GSD, free-space path loss figures including a Campbell Scientific example, the Sunny 16 rule and others.
- `test/site.test.ts` compares the package with a saved snapshot of the live calculators (captured 25–27 December 2026). It does not open the site. `test/site-fixtures.json` holds the result lines that fpvdrone.racing showed for 24 inputs in each language, and `test/rf-fixtures.json` holds 12 more for the Fresnel, antenna and VSWR calculators. The package must return the same lines, character for character.
- `test/imd.site.test.ts` and `test/motor-noise.site.test.ts` do the same for 15 inputs of the channel and motor noise calculators in each language.
- `src/imd` and `src/motor-noise` have their own tests with published values, for example the IMDTabler score 29 of the IMD6C set.
- `test/compute.test.ts` covers the input checks.

## Line-of-sight maths

The terrain calculation behind the [FPV Line of Sight Map](https://fpvdrone.racing/tools/fpv-line-of-sight-map) is in `packages/core/src/los` and is imported as `fpv-calculators/los`. It decodes Terrarium elevation tiles, builds a grid and marks every cell as clear, marginal (60% of the first Fresnel zone obstructed) or blocked, with Earth curvature at k = 4/3. It contains no map and makes no requests on its own: you pass a function that loads a tile.

It is a terrain-only estimate. Trees, buildings and interference are not included, and radio line of sight is not the legal visual line of sight (VLOS) requirement.

## MCP server

[`packages/mcp`](packages/mcp) lets an AI assistant (Claude, Cursor and other MCP clients) run ten of the calculators (all except FPV channels and motor noise). Read-only tools, stdio and Streamable HTTP. Setup is in its [README](packages/mcp/README.md).

## Chrome extension

[`integrations/chrome-extension`](integrations/chrome-extension) puts the twelve calculators in the browser toolbar. It works offline and asks for no permissions. The version in the Chrome Web Store may be older than this folder. Install steps are in its [README](integrations/chrome-extension/README.md).

## Each calculator on its own

The same code is also published as small repositories. The Fresnel, antenna and VSWR calculators are only here for now:

- [nd-filter-calculator](https://github.com/fpvdroneracing/nd-filter-calculator)
- [gsd-calculator](https://github.com/fpvdroneracing/gsd-calculator)
- [fpv-range-calculator](https://github.com/fpvdroneracing/fpv-range-calculator)
- [drone-flight-time-calculator](https://github.com/fpvdroneracing/drone-flight-time-calculator)
- [motor-kv-calculator](https://github.com/fpvdroneracing/motor-kv-calculator)
- [lipo-battery-calculator](https://github.com/fpvdroneracing/lipo-battery-calculator)
- [thrust-to-weight-calculator](https://github.com/fpvdroneracing/thrust-to-weight-calculator)
- [fpv-imd-calculator](https://github.com/fpvdroneracing/fpv-imd-calculator)
- [motor-noise-filter-calculator](https://github.com/fpvdroneracing/motor-noise-filter-calculator)
- [fpv-line-of-sight](https://github.com/fpvdroneracing/fpv-line-of-sight): the terrain calculation of the line-of-sight map

## What is in the repository

```
packages/core/                   the calculators (TypeScript, no runtime dependencies)
packages/mcp/                    MCP server built on the core
integrations/chrome-extension/   Chrome extension built on the core
examples/                        one script that runs all twelve
docs/                            formulas and sources
```

## Found a wrong number?

[Open an issue](https://github.com/fpvdroneracing/fpv-calculators/issues) with the calculator, your input, the result you expected and a source for it. Please leave out locations and personal data. Formula changes also have to match the site, so read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Privacy

The code runs where you run it. The core makes no network requests, reads no files and stores nothing. The MCP server logs counters only, never tool arguments. The extension keeps your language and last opened calculator on your computer and sends nothing.

## Licence

[MIT](LICENSE). The regulatory notes for radio bands were checked on 12 December 2026 against CEPT ERC/REC 70-03 and ANCOM RO-IR 01; rules change and differ by country, so check the ones that apply where you fly.

Made by [FPV Drone Racing](https://fpvdrone.racing), a drone filming studio in Sibiu, Romania.
