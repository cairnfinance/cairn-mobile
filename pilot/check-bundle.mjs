import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const networkOrSigning = /(?:soroban-testnet\.stellar\.org|friendbot\.stellar\.org|Test SDF Network|router_get_amounts_in|signAuthEntry|@stellar\/stellar-sdk)/i;

export function inspectBundle(source, files) {
  if (files.some(p => /(?:^|[\\/])(?:pilot|@stellar)(?:[\\/]|$)/i.test(p))) {
    throw new Error('Pilot module in app dependency graph');
  }
  if (networkOrSigning.test(source)) throw new Error('Stellar endpoint or signing code in preview');
}

export function inspectExport(root) {
  const files = readdirSync(root, { recursive: true });
  const maps = files.filter(p => /\.(?:js|hbc)\.map$/.test(p));
  if (!maps.length) throw new Error('Export with --source-maps before inspection');
  for (const name of maps) {
    const map = JSON.parse(readFileSync(resolve(root, name), 'utf8'));
    if (!map.sources?.length) throw new Error('No module list in ' + name);
    inspectBundle(readFileSync(resolve(root, name.slice(0, -4)), 'latin1'), map.sources);
  }
  return maps.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('Clean mapped bundles:', inspectExport(resolve(process.argv[2] ?? '../dist')));
}
