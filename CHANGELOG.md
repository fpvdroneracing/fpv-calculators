# Changelog

## 1.3.0 (2026-12-27)

- New calculators: Fresnel zone and antenna height, antenna length (dipole and quarter wave), VSWR and return loss with the closest video channels.
- MCP server 1.2.0: ten tools.
- Chrome extension 1.3.0: twelve calculators in four rows of tabs.

## 1.2.0 (2026-12-26)

- New: FPV channels and intermodulation as `fpv-calculators/imd`: IMDTabler score, overlap of analog and digital channels, harmonics, search for the best channel sets.
- New: motor noise and RPM filter as `fpv-calculators/motor-noise`: harmonics from KV, battery and prop, RPM filter coverage in Betaflight 2026.12, aliasing check, eRPM converter, CLI lines.
- Line-of-sight maths as `fpv-calculators/los`: Terrarium elevation decoding, tile grid, terrain viewshed with Earth curvature (k = 4/3) and a 60% first Fresnel zone check. No map and no network code: you supply the tiles.
- Chrome extension 1.2.0: tabs for both new calculators and a link to the line-of-sight map. Still offline and without permissions.

## 1.1.0 (2026-12-25)

- New calculators: LiPo battery (charge current, C rating, parallel charging, storage voltage, watt-hours) and thrust-to-weight ratio.
- GSD: mission estimate for an area (time between photos, length of the flight lines, time on the lines, batteries needed) when a speed and the usable minutes per battery are given.
- MCP server (`packages/mcp`): seven read-only tools over stdio and Streamable HTTP.
- Chrome extension (`integrations/chrome-extension`): the seven calculators in a popup, offline, no permissions.

## 1.0.0 (2026-12-25)

- First public version: ND filter, GSD, FPV range, flight time and motor KV calculators.
- English and Romanian texts, factors and no-liability notes.
- Tests against published reference values and against the live calculators on fpvdrone.racing.
