#!/usr/bin/env node
// Single source of truth for the app version: APP_VERSION in index.html.
// This script bumps it and keeps the service worker cache name (sw.js VERSION = 'hr-v' + APP_VERSION) in step.
//   node tools/bump-version.mjs            bump patch (1.2.3 -> 1.2.4)
//   node tools/bump-version.mjs minor      bump minor (1.2.3 -> 1.3.0)
//   node tools/bump-version.mjs major      bump major (1.2.3 -> 2.0.0)
//   node tools/bump-version.mjs 2.0.0      set an exact version
//   node tools/bump-version.mjs --sync     copy APP_VERSION into sw.js without bumping
//   node tools/bump-version.mjs --check    exit 1 if sw.js does not match index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const idxPath = join(root, 'index.html');
const swPath = join(root, 'sw.js');
const appRe = /const APP_VERSION='(\d+)\.(\d+)\.(\d+)';/;
const swRe = /const VERSION='hr-v[^']*';/;

let html = readFileSync(idxPath, 'utf8');
let sw = readFileSync(swPath, 'utf8');
const m = appRe.exec(html);
if (!m) { console.error('APP_VERSION not found in index.html'); process.exit(1); }
if (!swRe.test(sw)) { console.error("const VERSION='hr-v...' not found in sw.js"); process.exit(1); }
const [a, b, c] = m.slice(1, 4).map(Number);
const cur = `${a}.${b}.${c}`;
const arg = process.argv[2] || 'patch';

if (arg === '--check') {
  const ok = sw.includes(`const VERSION='hr-v${cur}';`);
  console.log(ok ? `OK: version ${cur}` : `sw.js cache name does not match APP_VERSION ${cur}. Run: node tools/bump-version.mjs --sync`);
  process.exit(ok ? 0 : 1);
}

const next = arg === '--sync' ? cur
  : arg === 'major' ? `${a + 1}.0.0`
  : arg === 'minor' ? `${a}.${b + 1}.0`
  : arg === 'patch' ? `${a}.${b}.${c + 1}`
  : /^\d+\.\d+\.\d+$/.test(arg) ? arg : null;
if (!next) { console.error('Usage: node tools/bump-version.mjs [patch|minor|major|x.y.z|--sync|--check]'); process.exit(1); }

html = html.replace(appRe, `const APP_VERSION='${next}';`);
sw = sw.replace(swRe, `const VERSION='hr-v${next}';`);
writeFileSync(idxPath, html);
writeFileSync(swPath, sw);
console.log(cur === next ? `Synced sw.js to ${next}` : `Version ${cur} -> ${next}`);
