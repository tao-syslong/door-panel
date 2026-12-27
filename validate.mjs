/* Static sanity checks for the door panel project.
 * Run from the project root: node tools/validate.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const exists = (name) => fs.existsSync(path.resolve(root, name.replace(/^\.\//, '')));

const html = read('index.html');
const js = read('app.js');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));

const problems = [];

// --- element ids -----------------------------------------------------------
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) problems.push(`duplicate HTML ids: ${[...new Set(duplicateIds)].join(', ')}`);

const usedIds = [...js.matchAll(/\$\('([^']+)'\)/g)].map((match) => match[1]);
const missingIds = [...new Set(usedIds)].filter((id) => !ids.includes(id));
if (missingIds.length) problems.push(`JS references missing ids: ${missingIds.join(', ')}`);

// --- duplicate function declarations ---------------------------------------
const functions = [...js.matchAll(/function\s+([A-Za-z0-9_]+)\s*\(/g)].map((match) => match[1]);
const duplicateFunctions = functions.filter((name, index) => functions.indexOf(name) !== index);
if (duplicateFunctions.length) {
  problems.push(`duplicate function names: ${[...new Set(duplicateFunctions)].join(', ')}`);
}

// --- referenced assets -----------------------------------------------------
const htmlAssets = [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((match) => match[1]);
for (const asset of htmlAssets) {
  if (!exists(asset)) problems.push(`HTML references missing asset: ${asset}`);
}

const shellBlock = sw.match(/const APP_SHELL = \[([\s\S]*?)\];/);
if (!shellBlock) {
  problems.push('could not find APP_SHELL in sw.js');
} else {
  const shellAssets = [...shellBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  for (const asset of shellAssets) {
    if (asset !== './' && !exists(asset)) problems.push(`service worker references missing asset: ${asset}`);
  }
  const knownAppFiles = new Set([
    './',
    './index.html', './styles.css', './app.js', './manifest.webmanifest',
    ...htmlAssets,
    ...(manifest.icons || []).map((icon) => icon.src)
  ]);
  for (const asset of shellAssets) {
    if (!knownAppFiles.has(asset)) problems.push(`service worker asset is not referenced by the app: ${asset}`);
  }
}

// --- manifest icons --------------------------------------------------------
for (const icon of manifest.icons || []) {
  if (!exists(icon.src)) problems.push(`manifest references missing icon: ${icon.src}`);
}

if (problems.length) {
  console.error(`FAILED (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log('OK');
console.log(`  HTML ids: ${ids.length}`);
console.log(`  JS-referenced ids: ${new Set(usedIds).size}`);
console.log(`  functions: ${functions.length}`);
console.log(`  cached app-shell assets: ${(shellBlock[1].match(/'/g) || []).length / 2}`);
console.log(`  manifest icons: ${(manifest.icons || []).length}`);
