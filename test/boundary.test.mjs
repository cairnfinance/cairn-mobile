import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import config from '../metro.config.js';

test('Metro excludes the complete pilot directory on Windows and Unix', () => {
  const blocked = p => config.resolver.blockList.some(pattern => pattern.test(p));
  for (const p of [resolve('pilot/setup.js'), 'C:\\repo\\pilot\\node_modules\\pkg\\index.js', '/repo/pilot/main.ts']) {
    assert.equal(blocked(p), true);
  }
  assert.equal(blocked(resolve('src/Explore.tsx')), false);
});

test('the preview installs independently of the pilot', () => {
  const read = file => JSON.parse(readFileSync(file, 'utf8'));
  assert.ok(read('tsconfig.json').exclude.includes('pilot'));
  assert.ok(!Object.keys(read('package-lock.json').packages).some(
    name => /(^|\/)(@stellar|pilot)(\/|$)/.test(name)
  ));
});
