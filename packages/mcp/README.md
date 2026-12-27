# FPV calculators MCP server

An MCP server that gives an AI assistant ten drone calculators: ND filter, GSD and mapping mission, FPV range, flight time, motor KV, LiPo battery, thrust-to-weight ratio, Fresnel zone, antenna length and VSWR. The numbers come from the same code as the calculators at [fpvdrone.racing/tools](https://fpvdrone.racing/tools).

The tools only calculate. They read no files, call no other service and keep nothing between calls.

## Tools

| Tool | What it returns |
|---|---|
| `calculate_nd_filter` | The ND filter for the 180° shutter rule at a frame rate, from the shutter speed without a filter or from the light, aperture and ISO |
| `calculate_gsd` | Ground sample distance at a flight height, or the height for a target GSD; photo footprint, spacing and photo count; with a speed and minutes per battery, the mission time and batteries needed |
| `calculate_fpv_range` | Theoretical line-of-sight range, Fresnel zone radius and EIRP |
| `calculate_flight_time` | Flight time from battery and average current, or from weight and hover efficiency |
| `calculate_motor_kv` | No-load RPM, propeller tip speed and its share of the speed of sound |
| `calculate_lipo_battery` | Charge current (also for packs in parallel), maximum current by C rating, full, nominal and storage voltage, watt-hours and the air travel class |
| `calculate_thrust_to_weight` | Thrust-to-weight ratio, share of thrust needed to hover, the flying style it suits and the thrust per motor for other styles |
| `calculate_fresnel_zone` | Fresnel zone radius, clearance over an obstacle and the drone or antenna height needed |
| `calculate_antenna_length` | Dipole and quarter-wave lengths, or the resonant frequency for a length |
| `calculate_vswr` | VSWR, return loss, reflected power, mismatch loss and the closest video channels |

Every tool takes `locale` (`"en"` or `"ro"`). Every answer carries the result lines, the list of factors that change the real result, a no-liability note and the link to the online calculator. If the input is not valid, the answer is an error with a message and no numbers.

Results are estimates for planning. The range figure is theoretical and is not a safe flying distance; the server does not check the radio power limits of your country.

## Run it locally (stdio)

The package is not on npm. Clone and build:

```sh
git clone https://github.com/fpvdroneracing/fpv-calculators.git
cd fpv-calculators/packages/core && npm ci && npm run build
cd ../mcp && npm ci
```

Then point your MCP client at `src/stdio.js`. Use the full path to the folder you cloned into:

```json
{
  "mcpServers": {
    "fpv-calculators": {
      "command": "node",
      "args": ["/full/path/to/fpv-calculators/packages/mcp/src/stdio.js"]
    }
  }
}
```

With Claude Code:

```sh
claude mcp add fpv-calculators -- node /full/path/to/fpv-calculators/packages/mcp/src/stdio.js
```

## Run it over HTTP

```sh
npm start
```

This starts a stateless Streamable HTTP server on `127.0.0.1:8790` with `POST /mcp` and `GET /healthz`.

| Variable | Default | Meaning |
|---|---|---|
| `MCP_HOST` | `127.0.0.1` | Address to listen on |
| `MCP_PORT` | `8790` | Port |
| `MCP_ALLOWED_HOSTS` | local names | Comma-separated `Host` values to accept. Required when `MCP_HOST` is not a local address |
| `MCP_ALLOWED_ORIGINS` | none | Comma-separated browser origins to accept. Requests without an `Origin` header are accepted |
| `MCP_MAX_BODY_BYTES` | `65536` | Largest request body |
| `MCP_RATE_LIMIT_PER_MIN` | `300` | Requests per minute per client address; `0` turns the limit off |
| `MCP_TRUST_PROXY` | off | Set to `1` behind your own reverse proxy to read the client address from `X-Forwarded-For` |
| `MCP_REQUEST_TIMEOUT_MS` | `10000` | Request timeout |
| `MCP_STATS_INTERVAL_S` | `300` | How often the counters are logged, in seconds |

The server has no authentication, because it exposes nothing but arithmetic. Put it behind a reverse proxy with TLS if you publish it.

Logs hold counters only: number of requests, calls per tool, errors. Tool arguments and client addresses are not logged.

## Tests

```sh
npm run lint
npm test
```

The tests call every tool over both transports with the inputs from `packages/core/test/site-fixtures.json` and require the same result lines as the live calculators showed. They also cover invalid input, host and origin checks, the body limit and the rate limit.

## Licence

[MIT](LICENSE)
