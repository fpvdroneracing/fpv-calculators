# FPV & Drone Calculators, Chrome extension

The twelve calculators from [fpvdrone.racing/tools](https://fpvdrone.racing/tools) in the browser toolbar: ND filter, GSD and mapping mission, FPV range, flight time, motor KV, LiPo battery, thrust-to-weight ratio, Fresnel zone, antenna length, VSWR, FPV channels with intermodulation, and motor noise with the Betaflight RPM filter. English and Romanian.

- Works offline. The maths runs inside the popup.
- Asks for no permissions and makes no network requests.
- No account, no analytics. The only things kept are the language and the calculator you opened last, in the popup's own storage on your computer.
- Every result comes with the list of factors that change the real figure and a no-liability note. Results are estimates for planning.

## Install from source

```sh
git clone https://github.com/fpvdroneracing/fpv-calculators.git
cd fpv-calculators/packages/core && npm ci && npm run build
cd ../.. && node scripts/build-extension.mjs
```

Then open `chrome://extensions`, turn on Developer mode, choose "Load unpacked" and pick the `integrations/chrome-extension` folder.

`scripts/build-extension.mjs` copies the built core into `lib/`, so the popup uses the same code as the package and the MCP server. The `lib/` folder is generated and is not committed.

## Files

```
manifest.json   Manifest V3, a popup and icons, nothing else
popup.html      markup
popup.css       styles
popup.js        tabs and the ten calculators with a simple form; all numbers come from lib/
panel-imd.js    FPV channels and intermodulation
panel-noise.js  motor noise and RPM filter
search-worker.js  search for the best channel sets, off the main thread
ui.js           small DOM helpers
icons/          icon.svg and the PNG sizes made from it
```

The popup is checked against the live calculators before each release: the inputs from the fixture files in `packages/core/test` are typed into the popup in both languages (78 cases), and it must show the same result lines as the site did.

## Privacy

The extension collects nothing and sends nothing. The full policy is at [fpvdrone.racing/privacy](https://fpvdrone.racing/privacy). The links at the bottom of the popup open the matching calculator and the [FPV Line of Sight Map](https://fpvdrone.racing/tools/fpv-line-of-sight-map) on fpvdrone.racing in a new tab. The map is not built in, because it has to download map and elevation tiles. The address carries `utm_source=chrome_extension`, which tells the site the visit came from the extension and nothing about you or your input.

## Licence

[MIT](../../LICENSE)
