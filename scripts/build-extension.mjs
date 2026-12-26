#!/usr/bin/env node
// Copies the built core (packages/core/dist) into integrations/chrome-extension/lib so the popup can import it.
// Run after `npm run build` in packages/core. The lib folder is generated and not committed.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'packages/core/dist');
const lib = join(root, 'integrations/chrome-extension/lib');
if (!existsSync(join(dist, 'index.js'))) {
  console.error('packages/core/dist is missing. Run: cd packages/core && npm ci && npm run build');
  process.exit(1);
}
rmSync(lib, { recursive: true, force: true });
mkdirSync(lib, { recursive: true });
// Top level: the seven calculators with a shared form. imd and motor-noise: their panels. los: texts for the link only.
const files = ['', 'imd', 'motor-noise'].flatMap((dir) => readdirSync(join(dist, dir)).filter((f) => f.endsWith('.js')).map((f) => join(dir, f)));
files.push('los/page.js');
for (const f of files) cpSync(join(dist, f), join(lib, f));
console.log(`extension lib: ${files.length} files copied from packages/core/dist`);
