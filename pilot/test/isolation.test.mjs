import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectBundle } from '../check-bundle.mjs';

test('public waitlist is allowed, pilot modules and signing are excluded', () => {
  inspectBundle('https://cairnfinance.xyz/api/waitlist', ['src/Waitlist.tsx']);
  for (const path of ['../pilot/index.js', 'pilot\\runner.ts', 'node_modules/@stellar/stellar-sdk/index.js']) {
    assert.throws(() => inspectBundle('', [path]), /dependency graph/);
  }
  for (const marker of ['https://soroban-testnet.stellar.org', 'signAuthEntry', 'Test SDF Network']) {
    assert.throws(() => inspectBundle(marker, []), /signing code/);
  }
});
