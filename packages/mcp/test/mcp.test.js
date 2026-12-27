// End-to-end tests through the official SDK client, over stdio and over Streamable HTTP on 127.0.0.1.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { request } from 'node:http';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { TOOL_TEXTS } from 'fpv-calculators';
import { startHttpServer } from '../src/http.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// Result lines that the calculators on fpvdrone.racing showed for these inputs.
const cases = ['site', 'rf'].flatMap((n) => JSON.parse(readFileSync(here(`../../core/test/${n}-fixtures.json`), 'utf8')).cases);
const NAMES = ['calculate_nd_filter', 'calculate_gsd', 'calculate_fpv_range', 'calculate_flight_time', 'calculate_motor_kv', 'calculate_lipo_battery', 'calculate_thrust_to_weight', 'calculate_fresnel_zone', 'calculate_antenna_length', 'calculate_vswr'];
const NAME_OF = { nd: NAMES[0], gsd: NAMES[1], range: NAMES[2], flight: NAMES[3], kv: NAMES[4], lipo: NAMES[5], thrust: NAMES[6], fresnel: NAMES[7], antenna: NAMES[8], vswr: NAMES[9] };

/** Core input of a fixture case, written as the flat arguments of the MCP tool. */
const ARGS = {
  nd: (i) => ({ mode: i.mode, fps: i.fps, shutter_angle: i.angle, shutter_denominator: i.shutterDenominator, light: i.light, aperture: i.aperture, iso: i.iso }),
  gsd: (i) => ({ camera_preset: i.camera, mode: i.mode, height_m: i.heightM, target_gsd_cm: i.targetGsdCm, front_overlap_pct: i.frontOverlapPct, side_overlap_pct: i.sideOverlapPct, area_ha: i.areaHa, speed_ms: i.speedMs, minutes_per_battery: i.minutesPerBattery }),
  range: (i) => ({ frequency_mhz: i.freqMhz, tx_power_mw: i.txPowerMw, tx_gain_dbi: i.txGainDbi, rx_gain_dbi: i.rxGainDbi, rx_sensitivity_dbm: i.rxSensitivityDbm, fade_margin_db: i.fadeMarginDb }),
  flight: (i) => ({ capacity_mah: i.capacityMah, cells: i.cells, chemistry: i.chemistry, usable_pct: i.usablePct, mode: i.mode, avg_current_a: i.avgCurrentA, weight_g: i.weightG, efficiency_g_per_w: i.efficiencyGPerW }),
  kv: (i) => ({ kv: i.kv, cells: i.cells, cell_voltage: i.cellVoltage, prop_inch: i.propInch }),
  lipo: (i) => ({ capacity_mah: i.capacityMah, cells: i.cells, chemistry: i.chemistry, c_rating: i.cRating, charge_rate_c: i.chargeRateC, packs: i.packs }),
  thrust: (i) => ({ thrust_per_motor_g: i.thrustPerMotorG, motors: i.motors, weight_g: i.weightG }),
  fresnel: (i) => ({ frequency_mhz: i.freqMhz, distance_km: i.distanceKm, obstacle_at_km: i.obstacleAtKm, antenna_height_m: i.antennaHeightM, drone_height_m: i.droneHeightM, obstacle_height_m: i.obstacleHeightM }),
  antenna: (i) => ({ mode: i.mode, frequency_mhz: i.freqMhz, leg_mm: i.legMm, shortening_factor: i.factor }),
  vswr: (i) => ({ mode: i.mode, vswr: i.vswr, return_loss_db: i.returnLossDb, forward_mw: i.forwardMw, reflected_mw: i.reflectedMw, best_frequency_mhz: i.bestMhz }),
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

function raw(port, { method = 'POST', path = '/mcp', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, method, path, headers: { accept: 'application/json, text/event-stream', ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers } }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => { const text = Buffer.concat(chunks).toString('utf8'); let json; try { json = JSON.parse(text); } catch { json = undefined; } resolve({ status: res.statusCode, headers: res.headers, text, json }); });
    });
    req.on('error', reject);
    req.end(body);
  });
}
const rpc = (id, method, params) => JSON.stringify({ jsonrpc: '2.0', id, method, params });

let http, stdio, viaHttp;
const logLines = [];
before(async () => {
  http = await startHttpServer({ port: 0, rateLimitPerMinute: 0, statsIntervalSeconds: 0, log: (l) => logLines.push(l) });
  stdio = new Client({ name: 'test-stdio', version: '0.0.0' });
  await stdio.connect(new StdioClientTransport({ command: process.execPath, args: [here('../src/stdio.js')], stderr: 'pipe' }));
  viaHttp = new Client({ name: 'test-http', version: '0.0.0' });
  await viaHttp.connect(new StreamableHTTPClientTransport(new URL(http.url)));
});
after(async () => { await stdio?.close(); await viaHttp?.close(); await http?.close(); });
const clients = () => [['stdio', stdio], ['http', viaHttp]];

test('both transports list the ten read-only tools with closed schemas', async () => {
  for (const [label, client] of clients()) {
    assert.equal(client.getServerVersion().name, 'fpv-calculators', label);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name), NAMES, label);
    for (const t of tools) {
      assert.equal(t.inputSchema.additionalProperties, false, t.name);
      assert.deepEqual(t.annotations.readOnlyHint, true, t.name);
      assert.equal(t.annotations.openWorldHint, false, t.name);
      assert.ok(t.outputSchema.required.includes('disclaimer'), t.name);
      assert.match(t.description, /no-liability note/, t.name);
      for (const r of t.inputSchema.required) assert.ok(r in t.inputSchema.properties, `${t.name}.${r}`);
    }
  }
});

test('every site case returns the same lines as the live calculator, with the note and factors', async () => {
  assert.equal(cases.length, 72);
  for (const [label, client] of clients()) {
    for (const c of cases) {
      const res = await client.callTool({ name: NAME_OF[c.tool], arguments: clean({ ...ARGS[c.tool](c.input), locale: c.locale }) });
      const s = res.structuredContent, id = `${label} ${c.locale} ${c.id}`;
      assert.deepEqual(s.lines, c.rows, id);
      assert.equal(Boolean(res.isError), c.message !== null, id);
      if (c.message !== null) { assert.equal(s.message, c.message, id); assert.equal(s.values, undefined, id); }
      assert.deepEqual(s.notes, c.notes, id);
      const text = TOOL_TEXTS[c.tool][c.locale];
      assert.equal(s.disclaimer, text.disclaimer, id);
      assert.deepEqual(s.factors, [...text.factors], id);
      assert.ok(res.content[0].text.includes(text.disclaimer), id);
      for (const row of c.rows) assert.ok(res.content[0].text.includes(`${row.label}: ${row.value}`), id);
    }
  }
});

test('bad input gives a message and no numbers', async () => {
  for (const [label, client] of clients()) {
    for (const [name, args] of [
      ['calculate_motor_kv', {}],
      ['calculate_motor_kv', { kv: '1950', cells: 6, prop_inch: 5 }],
      ['calculate_motor_kv', { kv: 1950, cells: 6, prop_inch: 5, extra: 1 }],
      ['calculate_gsd', { mode: 'height', height_m: 100 }],
      ['calculate_gsd', { camera_preset: 'nope', mode: 'height', height_m: 100 }],
      ['calculate_nd_filter', { mode: 'other', fps: 30 }],
      ['calculate_fpv_range', { frequency_mhz: 5800, tx_power_mw: -5 }],
      ['calculate_flight_time', { capacity_mah: 1300, cells: 6.5, mode: 'current', avg_current_a: 20 }],
    ]) {
      const res = await client.callTool({ name, arguments: args });
      assert.equal(res.isError, true, `${label} ${name} ${JSON.stringify(args)}`);
      assert.deepEqual(res.structuredContent.lines, []);
      assert.equal(res.structuredContent.values, undefined);
      assert.ok(res.structuredContent.message.length > 10);
      assert.match(res.structuredContent.disclaimer, /no liability/);
    }
    await assert.rejects(client.callTool({ name: 'no_such_tool', arguments: {} }), /Unknown tool/, label);
  }
});

test('HTTP: health, method, host, origin and size checks', async () => {
  const port = http.port, host = `127.0.0.1:${port}`;
  const health = await raw(port, { method: 'GET', path: '/healthz', headers: { host } });
  assert.equal(health.status, 200);
  assert.deepEqual(health.json, { status: 'ok', name: 'fpv-calculators', version: '1.2.0', tools: 10 });
  assert.equal((await raw(port, { method: 'GET', headers: { host } })).status, 405);
  assert.equal((await raw(port, { method: 'GET', path: '/other', headers: { host } })).status, 404);
  assert.equal((await raw(port, { headers: { host: 'evil.example' }, body: rpc(1, 'tools/list') })).status, 403);
  assert.equal((await raw(port, { headers: { host, origin: 'https://evil.example' }, body: rpc(1, 'tools/list') })).status, 403);
  assert.equal((await raw(port, { headers: { host, origin: `http://127.0.0.1:${port}` }, body: rpc(1, 'tools/list') })).status, 200);
  assert.equal((await raw(port, { headers: { host }, body: '{not json' })).status, 400);
  assert.equal((await raw(port, { headers: { host }, body: JSON.stringify({ pad: 'x'.repeat(70000) }) })).status, 413);
  const list = await raw(port, { headers: { host }, body: rpc(7, 'tools/list') });
  assert.equal(list.json.result.tools.length, 10);
  assert.equal(list.headers['cache-control'], 'no-store');
});

test('HTTP: rate limit, public bind needs a host list, logs carry no input', async () => {
  const limited = await startHttpServer({ port: 0, rateLimitPerMinute: 2, statsIntervalSeconds: 0, log: () => {} });
  try {
    const host = `127.0.0.1:${limited.port}`;
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await raw(limited.port, { headers: { host }, body: rpc(i, 'tools/list') })).status);
    assert.deepEqual(statuses, [200, 200, 429, 429]);
  } finally { await limited.close(); }
  await assert.rejects(startHttpServer({ host: '0.0.0.0', port: 0 }), /MCP_ALLOWED_HOSTS is required/);

  const lines = [];
  const logged = await startHttpServer({ port: 0, rateLimitPerMinute: 0, statsIntervalSeconds: 0, log: (l) => lines.push(l) });
  const host = `127.0.0.1:${logged.port}`;
  await raw(logged.port, { headers: { host }, body: rpc(1, 'tools/call', { name: 'calculate_motor_kv', arguments: { kv: 31337, cells: 6, prop_inch: 5 } }) });
  await logged.close();
  assert.equal(lines.length, 1);
  assert.deepEqual(JSON.parse(lines[0]).tools, { calculate_motor_kv: { ok: 1, error: 0, avg_ms: JSON.parse(lines[0]).tools.calculate_motor_kv.avg_ms } });
  assert.ok(!lines[0].includes('31337') && !lines[0].includes('127.0.0.1'));
});
