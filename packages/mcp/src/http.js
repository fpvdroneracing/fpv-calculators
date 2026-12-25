#!/usr/bin/env node
// Streamable HTTP entry point. Stateless: each POST /mcp gets a fresh server and transport, so calls share nothing.
// Logs hold counters only. Request bodies, results, client addresses and headers are never written anywhere.
import { createServer as createHttpServer } from 'node:http';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer, SERVER_NAME, SERVER_VERSION, toolNames } from './server.js';

const LOCAL = new Set(['127.0.0.1', '::1', 'localhost']);
const csv = (v) => (v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const whole = (v, fallback) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? fallback : Math.max(0, Math.floor(Number(v))));

/** Settings from environment variables. The README lists them. */
export function configFromEnv(env = process.env) {
  return {
    host: env.MCP_HOST || '127.0.0.1',
    port: whole(env.MCP_PORT, 8790),
    allowedHosts: csv(env.MCP_ALLOWED_HOSTS),
    allowedOrigins: csv(env.MCP_ALLOWED_ORIGINS),
    maxBodyBytes: whole(env.MCP_MAX_BODY_BYTES, 65536),
    rateLimitPerMinute: whole(env.MCP_RATE_LIMIT_PER_MIN, 300),
    trustProxy: env.MCP_TRUST_PROXY === '1',
    requestTimeoutMs: whole(env.MCP_REQUEST_TIMEOUT_MS, 10000),
    statsIntervalSeconds: whole(env.MCP_STATS_INTERVAL_S, 300),
  };
}

const parseHost = (header) => { try { const u = new URL(`http://${header}`); return { name: u.hostname.replace(/^\[|\]$/g, '').toLowerCase(), port: u.port === '' ? 80 : Number(u.port) }; } catch { return { name: '', port: -1 }; } };

function send(res, status, body, headers = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(text), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
  res.end(text);
}
const fail = (res, status, code, message, headers) => send(res, status, { jsonrpc: '2.0', error: { code, message }, id: null }, headers);

/** One-minute window per client address (IPv6 by /64). Addresses live in memory only and are dropped after the window. */
function limiter(perMinute) {
  const seen = new Map();
  const group = (ip) => (ip.includes(':') && !ip.startsWith('::ffff:') ? ip.split(':').slice(0, 4).join(':') : ip);
  const timer = setInterval(() => { const now = Date.now(); for (const [k, v] of seen) if (v.until <= now) seen.delete(k); }, 60000);
  timer.unref();
  return {
    stop: () => clearInterval(timer),
    /** Seconds to wait, or 0 when the request may go on. */
    wait(ip) {
      if (!perMinute) return 0;
      const now = Date.now(), k = group(ip);
      let e = seen.get(k);
      if (!e || e.until <= now) { if (seen.size >= 50000) seen.clear(); e = { n: 0, until: now + 60000 }; seen.set(k, e); }
      e.n += 1;
      return e.n > perMinute ? Math.max(1, Math.ceil((e.until - now) / 1000)) : 0;
    },
  };
}

function body(req, limit) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0, settled = false;
    const end = (fn, v) => { if (!settled) { settled = true; fn(v); } };
    req.on('data', (c) => { size += c.length; if (size > limit) { end(reject, Object.assign(new Error('too large'), { status: 413 })); req.resume(); } else if (!settled) parts.push(c); });
    req.on('end', () => end(resolve, Buffer.concat(parts)));
    req.on('error', (e) => end(reject, e));
  });
}

/**
 * Starts the HTTP server.
 * @param {Partial<ReturnType<typeof configFromEnv>> & { log?: (line: string) => void }} [options]
 * @returns {Promise<{ url: string, port: number, close: () => Promise<void> }>}
 */
export async function startHttpServer(options = {}) {
  const cfg = { ...configFromEnv({}), ...options };
  const local = LOCAL.has(cfg.host);
  if (!local && cfg.allowedHosts.length === 0) throw new Error('MCP_ALLOWED_HOSTS is required when MCP_HOST is not a loopback address. Set it to the public host name, for example mcp.example.com.');
  const log = cfg.log ?? ((line) => process.stderr.write(line + '\n'));
  const limit = limiter(cfg.rateLimitPerMinute);

  // Counters only: tool name, status, timing and rejected HTTP statuses.
  let calls = {}, refused = {};
  const onCall = ({ tool, status, ms }) => { const c = (calls[tool] ??= { ok: 0, error: 0, ms: 0 }); c[status] += 1; c.ms += ms; };
  const refuse = (status) => { refused[status] = (refused[status] ?? 0) + 1; };
  const flush = () => {
    if (!Object.keys(calls).length && !Object.keys(refused).length) return;
    const tools = Object.fromEntries(Object.entries(calls).map(([n, c]) => [n, { ok: c.ok, error: c.error, avg_ms: Number((c.ms / (c.ok + c.error)).toFixed(3)) }]));
    log(JSON.stringify({ event: 'stats', window_s: cfg.statsIntervalSeconds, server_version: SERVER_VERSION, tools, rejected_http: refused }));
    calls = {}; refused = {};
  };
  const stats = cfg.statsIntervalSeconds ? setInterval(flush, cfg.statsIntervalSeconds * 1000) : null;
  stats?.unref();

  const hostOk = (header, port) => {
    const h = parseHost(header ?? '');
    if (cfg.allowedHosts.includes(h.name) || cfg.allowedHosts.includes((header ?? '').toLowerCase())) return true;
    return local && LOCAL.has(h.name) && h.port === port;
  };
  const originOk = (origin, port) => {
    if (cfg.allowedOrigins.includes(origin.toLowerCase())) return true;
    if (!local) return false;
    try { const u = new URL(origin); return u.protocol === 'http:' && LOCAL.has(u.hostname.replace(/^\[|\]$/g, '')) && Number(u.port || 80) === port; } catch { return false; }
  };
  const ipOf = (req) => (cfg.trustProxy ? String(req.headers['x-forwarded-for'] ?? '').split(',').map((s) => s.trim()).filter(Boolean).pop() : undefined) || req.socket.remoteAddress || 'unknown';

  const http = createHttpServer(async (req, res) => {
    const port = http.address().port;
    const path = (req.url ?? '').split('?')[0];
    try {
      if (!hostOk(req.headers.host, port)) { refuse(403); return fail(res, 403, -32000, 'Forbidden: host not allowed.'); }
      const origin = req.headers.origin;
      if (origin !== undefined && !originOk(origin, port)) { refuse(403); return fail(res, 403, -32000, 'Forbidden: origin not allowed.'); }
      const cors = origin === undefined ? {} : {
        'access-control-allow-origin': origin, vary: 'Origin', 'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id', 'access-control-max-age': '600',
      };
      if (path === '/healthz') {
        if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' }, { allow: 'GET, HEAD' });
        return send(res, 200, { status: 'ok', name: SERVER_NAME, version: SERVER_VERSION, tools: toolNames.length });
      }
      if (path !== '/mcp') return send(res, 404, { error: 'Not found. The MCP endpoint is POST /mcp.' });

      const wait = limit.wait(ipOf(req));
      if (wait) { refuse(429); return fail(res, 429, -32000, 'Too many requests. Try again later.', { 'retry-after': String(wait), ...cors }); }
      if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
      // No sessions and no server-initiated stream, so only POST is served.
      if (req.method !== 'POST') { refuse(405); return fail(res, 405, -32000, 'Method not allowed. Use POST.', { allow: 'POST, OPTIONS', ...cors }); }

      const tooLarge = () => { refuse(413); res.setHeader('connection', 'close'); return fail(res, 413, -32000, `Request body is larger than ${cfg.maxBodyBytes} bytes.`, cors); };
      if (Number(req.headers['content-length'] ?? 0) > cfg.maxBodyBytes) return tooLarge();
      let message;
      try { message = JSON.parse((await body(req, cfg.maxBodyBytes)).toString('utf8')); } catch (e) {
        if (e.status === 413) return tooLarge();
        refuse(400); return fail(res, 400, -32700, 'Parse error: the body is not valid JSON.', cors);
      }
      if (Array.isArray(message) && message.length > 20) { refuse(400); return fail(res, 400, -32600, 'Too many messages in one request.', cors); }

      for (const [k, v] of Object.entries(cors)) res.setHeader(k, v);
      res.setHeader('cache-control', 'no-store');
      const server = createServer({ onCall });
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      res.on('close', () => { transport.close().catch(() => {}); server.close().catch(() => {}); });
      await server.connect(transport);
      await transport.handleRequest(req, res, message);
    } catch {
      // The error is not logged: it can carry parts of the request.
      refuse(500);
      if (!res.headersSent) fail(res, 500, -32603, 'Internal server error.'); else res.end();
    }
  });
  http.requestTimeout = cfg.requestTimeoutMs;
  http.headersTimeout = Math.min(cfg.requestTimeoutMs, 10000);
  http.keepAliveTimeout = 5000;
  http.maxHeadersCount = 64;

  await new Promise((resolve, reject) => { http.once('error', reject); http.listen(cfg.port, cfg.host, resolve); });
  const { port } = http.address();
  return {
    port,
    url: `http://${cfg.host.includes(':') ? `[${cfg.host}]` : cfg.host}:${port}/mcp`,
    close: () => new Promise((resolve) => { if (stats) clearInterval(stats); limit.stop(); flush(); http.close(() => resolve()); http.closeAllConnections(); }),
  };
}

const isMain = (() => { try { return realpathSync(process.argv[1] ?? '') === fileURLToPath(import.meta.url); } catch { return false; } })();
if (isMain) {
  try {
    const running = await startHttpServer(configFromEnv());
    process.stderr.write(JSON.stringify({ event: 'listening', url: running.url, healthz: running.url.replace(/\/mcp$/, '/healthz'), server_version: SERVER_VERSION }) + '\n');
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { running.close().then(() => process.exit(0)); });
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}
