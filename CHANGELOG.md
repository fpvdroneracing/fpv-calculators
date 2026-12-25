# Changelog

## 1.1.0 (unreleased)

- New calculators: LiPo battery (charge current, C rating, parallel charging, storage voltage, watt-hours) and thrust-to-weight ratio.
- GSD: mission estimate for an area (time between photos, length of the flight lines, time on the lines, batteries needed) when a speed and the usable minutes per battery are given.
- MCP server (`packages/mcp`): seven read-only tools over stdio and Streamable HTTP.
- Chrome extension (`integrations/chrome-extension`): the seven calculators in a popup, offline, no permissions.

## 1.0.0 (2026-12-25)

- First public version: ND filter, GSD, FPV range, flight time and motor KV calculators.
- English and Romanian texts, factors and no-liability notes.
- Tests against published reference values and against the live calculators on fpvdrone.racing.
