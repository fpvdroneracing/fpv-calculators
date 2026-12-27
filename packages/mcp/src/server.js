// MCP server for the drone calculators of fpvdrone.racing: https://fpvdrone.racing/tools
// Ten read-only tools. Every number comes from the core package; this file holds no formulas.
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { cameraPresets, report, LIGHT_EV100, CELL_NOMINAL_V, LIPO_CELL } from 'fpv-calculators';

export const SERVER_NAME = 'fpv-calculators';
export const SERVER_VERSION = '1.2.0';
export const CATALOG_URL = 'https://fpvdrone.racing/tools';

const number = (description, extra = {}) => ({ type: 'number', description, ...extra });
const LOCALE = { type: 'string', enum: ['en', 'ro'], description: 'Language of the result lines, factors and note. Default en.' };
const PRESET_IDS = cameraPresets.map((p) => p.id);
const PRESET_LIST = cameraPresets.map((p) => `${p.id} (${p.name}${p.approximate ? ', approximate focal length' : ''})`).join('; ');

/** Tool definitions: name, core calculator, schema of flat arguments and the mapping to the core input. */
const TOOLS = [
  {
    name: 'calculate_nd_filter',
    key: 'nd',
    title: 'ND filter calculator for drone video',
    when: 'Use when someone asks which ND filter to put on a drone or action camera for video, or what shutter speed the 180-degree rule gives at a frame rate.',
    limits: 'Set mode to known when the user reads the shutter speed the camera chooses without a filter (send shutter_denominator: 2000 for 1/2000 s). Set mode to light to estimate it from the light, aperture and ISO. It models exposure only: colour cast, variable-ND accuracy and creative choices are not covered.',
    properties: {
      mode: { type: 'string', enum: ['known', 'light'], description: 'known: the shutter speed without a filter is known. light: estimate it from light conditions.' },
      fps: number('Frame rate in frames per second, for example 24, 30 or 60.', { exclusiveMinimum: 0 }),
      shutter_angle: number('Shutter angle in degrees, 1 to 360. Default 180.', { minimum: 1, maximum: 360 }),
      shutter_denominator: number('Mode known. Shutter speed the camera shows without a filter, as the number under 1/: 2000 means 1/2000 s.', { exclusiveMinimum: 0 }),
      light: { type: 'string', enum: Object.keys(LIGHT_EV100), description: 'Mode light. snow: bright sun on snow or sand; sun: sunny; haze: hazy sun; overcast; heavyOvercast; shade: open shade.' },
      aperture: number('Mode light. f-number of the lens, for example 2.8.', { exclusiveMinimum: 0 }),
      iso: number('Mode light. ISO, for example 100.', { exclusiveMinimum: 0 }),
    },
    required: ['mode', 'fps'],
    toInput: (a) => (a.mode === 'light'
      ? { mode: 'light', fps: a.fps, angle: a.shutter_angle, light: a.light, aperture: a.aperture, iso: a.iso }
      : { mode: a.mode, fps: a.fps, angle: a.shutter_angle, shutterDenominator: a.shutter_denominator }),
  },
  {
    name: 'calculate_gsd',
    key: 'gsd',
    title: 'GSD calculator for drone mapping',
    when: 'Use when someone plans a mapping or photogrammetry flight and asks for the ground sample distance at a height, the height for a target GSD, the ground footprint of a photo, the spacing between photos and flight lines, or how long a mapping mission over an area takes and how many batteries it needs.',
    limits: `Give camera_preset or all five camera fields. Presets: ${PRESET_LIST}. focal_mm is the real focal length, not the 35 mm equivalent. Height is above the ground being mapped. GSD is not positional accuracy and the result is not a survey. The mission estimate counts the flight lines only: turns and the flight to and from the area are not included. Do not invent the speed or the minutes per battery: ask for them.`,
    properties: {
      camera_preset: { type: 'string', enum: PRESET_IDS, description: 'A built-in camera. Leave out to describe the camera with the five fields below.' },
      sensor_width_mm: number('Sensor width in millimetres.', { exclusiveMinimum: 0 }),
      sensor_height_mm: number('Sensor height in millimetres.', { exclusiveMinimum: 0 }),
      focal_mm: number('Real focal length in millimetres (not the 35 mm equivalent).', { exclusiveMinimum: 0 }),
      image_width_px: number('Image width in pixels.', { exclusiveMinimum: 0 }),
      image_height_px: number('Image height in pixels.', { exclusiveMinimum: 0 }),
      mode: { type: 'string', enum: ['height', 'gsd'], description: 'height: the flight height is known. gsd: a target GSD is wanted.' },
      height_m: number('Mode height. Flight height above the ground in metres.', { exclusiveMinimum: 0 }),
      target_gsd_cm: number('Mode gsd. Wanted GSD in centimetres per pixel.', { exclusiveMinimum: 0 }),
      front_overlap_pct: number('Front overlap in percent, 0 to 94. Default 75.', { minimum: 0, maximum: 94 }),
      side_overlap_pct: number('Side overlap in percent, 0 to 94. Default 65.', { minimum: 0, maximum: 94 }),
      area_ha: number('Area to map in hectares. Default 1.', { minimum: 0 }),
      speed_ms: number('Flight speed on the lines in metres per second. With minutes_per_battery it adds the mission estimate: time between photos, length of the flight lines, time on the lines and batteries needed.', { exclusiveMinimum: 0 }),
      minutes_per_battery: number('Usable flight minutes of one battery, with the landing reserve already taken off.', { exclusiveMinimum: 0 }),
    },
    required: ['mode'],
    toInput: (a) => ({
      camera: a.camera_preset ?? { sensorWidthMm: a.sensor_width_mm, sensorHeightMm: a.sensor_height_mm, focalMm: a.focal_mm, imageWidthPx: a.image_width_px, imageHeightPx: a.image_height_px },
      mode: a.mode, heightM: a.height_m, targetGsdCm: a.target_gsd_cm, frontOverlapPct: a.front_overlap_pct, sideOverlapPct: a.side_overlap_pct, areaHa: a.area_ha, speedMs: a.speed_ms, minutesPerBattery: a.minutes_per_battery,
    }),
  },
  {
    name: 'calculate_fpv_range',
    key: 'range',
    title: 'FPV range calculator (link budget)',
    when: 'Use when someone asks how far an FPV video or control link can theoretically reach, what a change of power, antenna or frequency does to range, how much clearance the Fresnel zone needs, or what EIRP a transmitter and antenna give.',
    limits: 'Free-space line of sight only: obstacles, terrain, interference and antenna orientation are not modelled, so real range is shorter, often much shorter. The result is not a safe flying distance. It does not check the power limits of any country; the note returned for 5800, 2400, 868 and 915 MHz is a reminder to check them.',
    properties: {
      frequency_mhz: number('Frequency in MHz, for example 5800, 2400, 915 or 868.', { exclusiveMinimum: 0 }),
      tx_power_mw: number('Transmitter output power in milliwatts.', { exclusiveMinimum: 0 }),
      tx_gain_dbi: number('Transmitter antenna gain in dBi. Default 2.'),
      rx_gain_dbi: number('Receiver antenna gain in dBi. Default 2.'),
      rx_sensitivity_dbm: number('Receiver sensitivity in dBm from its datasheet, a negative number. Default -90.'),
      fade_margin_db: number('Fade margin in dB, 0 or more. Default 10; 20 to 30 for a link that must be reliable.', { minimum: 0 }),
    },
    required: ['frequency_mhz', 'tx_power_mw'],
    toInput: (a) => ({ freqMhz: a.frequency_mhz, txPowerMw: a.tx_power_mw, txGainDbi: a.tx_gain_dbi, rxGainDbi: a.rx_gain_dbi, rxSensitivityDbm: a.rx_sensitivity_dbm, fadeMarginDb: a.fade_margin_db }),
  },
  {
    name: 'calculate_flight_time',
    key: 'flight',
    title: 'Drone flight time calculator',
    when: 'Use when someone asks how long a multirotor will fly on a battery, or how a bigger pack, more weight or a different cell count changes flight time.',
    limits: 'Set mode to current when the average current is known from the OSD or a log. Set mode to weight to estimate it from all-up weight and hover efficiency in grams per watt from the motor thrust table; that estimate is for hovering, and aggressive flying draws far more. Do not invent the efficiency: ask for it.',
    properties: {
      capacity_mah: number('Battery capacity in mAh.', { exclusiveMinimum: 0 }),
      cells: { type: 'integer', minimum: 1, maximum: 14, description: 'Cells in series: 6 for a 6S pack.' },
      chemistry: { type: 'string', enum: Object.keys(CELL_NOMINAL_V), description: 'lipo (3.7 V per cell), lihv (3.8 V) or liion (3.6 V). Default lipo.' },
      usable_pct: number('Share of the capacity that will be used, 10 to 100. Default 80.', { minimum: 10, maximum: 100 }),
      mode: { type: 'string', enum: ['current', 'weight'], description: 'current: average current is known. weight: estimate it from weight and hover efficiency.' },
      avg_current_a: number('Mode current. Average current in amps.', { exclusiveMinimum: 0 }),
      weight_g: number('Mode weight. All-up weight in grams.', { exclusiveMinimum: 0 }),
      efficiency_g_per_w: number('Mode weight. Hover efficiency in grams of thrust per watt.', { exclusiveMinimum: 0 }),
    },
    required: ['capacity_mah', 'cells', 'mode'],
    toInput: (a) => ({ capacityMah: a.capacity_mah, cells: a.cells, chemistry: a.chemistry, usablePct: a.usable_pct, mode: a.mode, avgCurrentA: a.avg_current_a, weightG: a.weight_g, efficiencyGPerW: a.efficiency_g_per_w }),
  },
  {
    name: 'calculate_motor_kv',
    key: 'kv',
    title: 'Motor KV calculator',
    when: 'Use when someone asks what RPM a brushless motor reaches for its KV and battery, how fast the propeller tips move, or whether a KV, cell count and propeller size fit together.',
    limits: 'RPM is the no-load figure; with a propeller the real RPM is clearly lower. cell_voltage defaults to 4.2 V (a full LiPo cell); use 3.7 for nominal or 4.35 for LiHV. It does not give thrust, current or efficiency.',
    properties: {
      kv: number('Motor KV: RPM per volt without load, from the motor label.', { exclusiveMinimum: 0 }),
      cells: number('Cells in series: 6 for a 6S pack.', { exclusiveMinimum: 0 }),
      cell_voltage: number('Voltage per cell. Default 4.2.', { exclusiveMinimum: 0 }),
      prop_inch: number('Propeller diameter in inches.', { exclusiveMinimum: 0 }),
    },
    required: ['kv', 'cells', 'prop_inch'],
    toInput: (a) => ({ kv: a.kv, cells: a.cells, cellVoltage: a.cell_voltage, propInch: a.prop_inch }),
  },
  {
    name: 'calculate_lipo_battery',
    key: 'lipo',
    title: 'LiPo battery calculator',
    when: 'Use when someone asks what charge current to set for a LiPo pack, how to set the charger for several packs in parallel, what current a pack can deliver for its C rating, what the full, nominal or storage voltage of a pack is, or how many watt-hours it holds for air travel.',
    limits: 'For LiPo and LiHV packs only. charge_rate_c defaults to 1C; use a higher rate only when the user says the battery maker allows it. The storage, landing and parallel-charging voltages are common rules of thumb, and the air travel line follows IATA guidance for one battery: the battery maker, the charger maker and the airline always come first. It does not judge the health of a pack.',
    properties: {
      capacity_mah: number('Capacity of one pack in mAh.', { exclusiveMinimum: 0 }),
      cells: { type: 'integer', minimum: 1, maximum: 14, description: 'Cells in series: 6 for a 6S pack.' },
      chemistry: { type: 'string', enum: Object.keys(LIPO_CELL), description: 'lipo (4.20 V per cell full) or lihv (4.35 V). Default lipo.' },
      c_rating: number('Continuous discharge C rating printed on the pack, for example 100.', { exclusiveMinimum: 0 }),
      charge_rate_c: number('Charge rate in C, above 0 and at most 5. Default 1.', { exclusiveMinimum: 0, maximum: 5 }),
      packs: { type: 'integer', minimum: 1, maximum: 12, description: 'Identical packs charged in parallel. Default 1.' },
    },
    required: ['capacity_mah', 'cells', 'c_rating'],
    toInput: (a) => ({ capacityMah: a.capacity_mah, cells: a.cells, chemistry: a.chemistry, cRating: a.c_rating, chargeRateC: a.charge_rate_c, packs: a.packs }),
  },
  {
    name: 'calculate_thrust_to_weight',
    key: 'thrust',
    title: 'Thrust-to-weight ratio calculator for drones',
    when: 'Use when someone asks for the thrust-to-weight ratio of a multirotor, whether motors are strong enough for a build or a payload, what flying style a ratio suits, or how much thrust per motor a weight needs.',
    limits: 'thrust_per_motor_g is the maximum thrust of one motor with the user\'s propeller and battery, from a thrust table: do not invent it, ask for it. Bench thrust is higher than thrust in flight. The style classes (2:1 minimum, 3:1 cinematic, 5:1 freestyle, 10:1 racing) are rules of thumb, not standards.',
    properties: {
      thrust_per_motor_g: number('Maximum thrust of one motor in grams.', { exclusiveMinimum: 0 }),
      motors: { type: 'integer', minimum: 1, maximum: 12, description: 'Number of motors. Default 4.' },
      weight_g: number('All-up weight in grams, ready to fly.', { exclusiveMinimum: 0 }),
    },
    required: ['thrust_per_motor_g', 'weight_g'],
    toInput: (a) => ({ thrustPerMotorG: a.thrust_per_motor_g, motors: a.motors, weightG: a.weight_g }),
  },
  {
    name: 'calculate_fresnel_zone',
    key: 'fresnel',
    title: 'Fresnel zone calculator for FPV',
    when: 'Use when someone asks how large the Fresnel zone of a radio link is, whether trees or a building between the pilot and the drone get into it, or how high the drone or the antenna has to be.',
    limits: 'One obstacle over flat ground: obstacle height is measured from the same ground level as the pilot and the drone, and real terrain is not modelled. A clear result does not guarantee a working link.',
    properties: {
      frequency_mhz: number('Frequency in MHz, for example 5800, 2400, 915 or 868.', { exclusiveMinimum: 0 }),
      distance_km: number('Distance from the pilot to the drone in kilometres, at most 100.', { exclusiveMinimum: 0, maximum: 100 }),
      obstacle_at_km: number('Distance of the obstacle from the pilot in kilometres, smaller than distance_km.', { exclusiveMinimum: 0 }),
      antenna_height_m: number('Height of the pilot antenna above the ground in metres.', { minimum: 0 }),
      drone_height_m: number('Height of the drone above the ground in metres.', { minimum: 0 }),
      obstacle_height_m: number('Height of the obstacle in metres.', { minimum: 0 }),
    },
    required: ['frequency_mhz', 'distance_km', 'obstacle_at_km', 'antenna_height_m', 'drone_height_m', 'obstacle_height_m'],
    toInput: (a) => ({ freqMhz: a.frequency_mhz, distanceKm: a.distance_km, obstacleAtKm: a.obstacle_at_km, antennaHeightM: a.antenna_height_m, droneHeightM: a.drone_height_m, obstacleHeightM: a.obstacle_height_m }),
  },
  {
    name: 'calculate_antenna_length',
    key: 'antenna',
    title: 'Antenna length calculator (dipole and quarter wave)',
    when: 'Use when someone asks how long a dipole leg or a quarter-wave antenna is for a frequency, or what frequency a wire of a given length is resonant at.',
    limits: 'Simple linear wire antennas only. Do not use it to cut or bend circularly polarised 5.8 GHz video antennas. The real resonance depends on the wire, the insulation and the frame, so measure and trim.',
    properties: {
      mode: { type: 'string', enum: ['length', 'frequency'], description: 'length: lengths for a frequency. frequency: resonant frequency for a length.' },
      frequency_mhz: number('Mode length. Frequency in MHz.', { exclusiveMinimum: 0 }),
      leg_mm: number('Mode frequency. Length of one leg or of the monopole in millimetres.', { exclusiveMinimum: 0 }),
      shortening_factor: number('Shortening factor, 0.6 to 1. Default 0.95.', { minimum: 0.6, maximum: 1 }),
    },
    required: ['mode'],
    toInput: (a) => (a.mode === 'frequency'
      ? { mode: 'frequency', legMm: a.leg_mm, factor: a.shortening_factor }
      : { mode: a.mode, freqMhz: a.frequency_mhz, factor: a.shortening_factor }),
  },
  {
    name: 'calculate_vswr',
    key: 'vswr',
    title: 'VSWR and return loss calculator',
    when: 'Use when someone has a VSWR, return loss or forward and reflected power reading of an antenna and asks how good the match is, how much power is lost, or which video channels are closest to where the antenna measures best.',
    limits: 'The numbers describe the match at the point of measurement only: they say nothing about radiation pattern, gain or polarisation, and a lossy cable makes the reading look better than the antenna is.',
    properties: {
      mode: { type: 'string', enum: ['vswr', 'rl', 'power'], description: 'What was measured: vswr, rl (return loss) or power (forward and reflected).' },
      vswr: number('Mode vswr. The x in x:1, 1 or more.', { minimum: 1 }),
      return_loss_db: number('Mode rl. Return loss in dB, above 0.', { exclusiveMinimum: 0 }),
      forward_mw: number('Mode power. Forward power in mW.', { exclusiveMinimum: 0 }),
      reflected_mw: number('Mode power. Reflected power in mW, less than forward.', { minimum: 0 }),
      best_frequency_mhz: number('Optional. Where the antenna measures best, 900 to 6200 MHz; adds the closest analog and digital video channels.', { minimum: 900, maximum: 6200 }),
    },
    required: ['mode'],
    toInput: (a) => ({ mode: a.mode, vswr: a.vswr, returnLossDb: a.return_loss_db, forwardMw: a.forward_mw, reflectedMw: a.reflected_mw, bestMhz: a.best_frequency_mhz }),
  },
];

const RESULT_NOTE = 'Returns the result lines rounded as on the web calculator, the unrounded values, the factors that make real results differ and a no-liability note. '
  + 'Always pass the note and the relevant factors on to the user: the numbers are estimates for planning. '
  + 'Invalid input returns a message and no numbers. Ask the user for any required value you do not have instead of guessing it.';
const ANNOTATIONS = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const RESULT_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    tool: { type: 'string' },
    title: { type: 'string' },
    message: { type: 'string', description: 'Present when ok is false: what to fix.' },
    lines: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } }, required: ['label', 'value'] } },
    notes: { type: 'array', items: { type: 'string' } },
    values: { type: 'object', description: 'Unrounded values. Present when ok is true.' },
    factors_title: { type: 'string' },
    factors: { type: 'array', items: { type: 'string' } },
    disclaimer: { type: 'string' },
    calculator_url: { type: 'string' },
  },
  required: ['ok', 'tool', 'title', 'lines', 'notes', 'factors_title', 'factors', 'disclaimer', 'calculator_url'],
};

const byName = new Map(TOOLS.map((t) => [t.name, t]));
export const toolNames = TOOLS.map((t) => t.name);

/** Tool definitions for tools/list. */
export function listTools() {
  return TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: `${t.when} ${t.limits} ${RESULT_NOTE} Web version: ${CATALOG_URL}`,
    inputSchema: { type: 'object', properties: { ...t.properties, locale: LOCALE }, required: t.required, additionalProperties: false },
    outputSchema: RESULT_SCHEMA,
    annotations: { title: t.title, ...ANNOTATIONS },
  }));
}

/** Plain-text version of a result for clients that do not read structured content. */
export function resultText(s) {
  const lines = [s.title];
  if (!s.ok) lines.push(`Nothing was calculated. ${s.message}`);
  for (const l of s.lines) lines.push(`- ${l.label}: ${l.value}`);
  for (const n of s.notes) lines.push(`Note: ${n}`);
  lines.push('', s.factors_title, ...s.factors.map((f) => `- ${f}`), '', s.disclaimer, `Web version: ${s.calculator_url}`);
  return lines.join('\n');
}

/** Runs one tool call and shapes the MCP result. Returns undefined for a name that is not one of the tools. */
export function callTool(name, args) {
  const t = byName.get(name);
  if (!t) return undefined;
  const a = args !== null && typeof args === 'object' && !Array.isArray(args) ? args : {};
  const locale = a.locale === 'ro' ? 'ro' : 'en';
  const unknown = Object.keys(a).filter((k) => k !== 'locale' && !(k in t.properties));
  const r = report(t.key, unknown.length ? null : t.toInput(a), locale);
  const structuredContent = {
    ok: r.ok,
    tool: name,
    title: r.title,
    ...(r.ok ? {} : { message: unknown.length ? `Unknown field: ${unknown.join(', ')}. ${r.message}` : r.message }),
    lines: r.rows,
    notes: r.notes,
    ...(r.ok ? { values: r.values } : {}),
    factors_title: r.factorsTitle,
    factors: [...r.factors],
    disclaimer: r.disclaimer,
    calculator_url: r.url,
  };
  return { content: [{ type: 'text', text: resultText(structuredContent) }], structuredContent, isError: !r.ok };
}

/**
 * Creates a server with the ten tools. It keeps no state between calls.
 * @param {{ onCall?: (event: { tool: string, status: 'ok' | 'error', ms: number }) => void }} [options]
 *   onCall receives the tool name, status and duration only. Arguments and results are never passed to it.
 */
export function createServer(options = {}) {
  const server = new Server(
    { name: SERVER_NAME, title: 'FPV and drone calculators by fpvdrone.racing', version: SERVER_VERSION, websiteUrl: CATALOG_URL },
    {
      capabilities: { tools: {} },
      instructions: 'Ten deterministic drone calculators: ND filter, GSD and mapping mission, FPV range, flight time, motor KV, LiPo battery, thrust-to-weight ratio, Fresnel zone, antenna length and VSWR. Each call only computes numbers from its arguments: nothing is stored, fetched or sent anywhere else. '
        + 'Pass the numbers the user gave and ask for missing required values instead of inventing them. Every result is an estimate for planning: show the user the no-liability note and the factors that apply. '
        + `The same calculators are available as web pages at ${CATALOG_URL}`,
    },
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: listTools() }));
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const started = performance.now();
    const result = callTool(request.params.name, request.params.arguments);
    if (!result) throw new McpError(ErrorCode.InvalidParams, `Unknown tool: ${request.params.name}`);
    options.onCall?.({ tool: request.params.name, status: result.isError ? 'error' : 'ok', ms: performance.now() - started });
    return result;
  });
  return server;
}
