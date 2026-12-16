import test from 'node:test';
import assert from 'node:assert/strict';
import { Networks } from '@stellar/stellar-sdk';
import { loadManifest, validateManifest } from '../config.mjs';

const m = loadManifest();

test('the reviewed fixture derives the XLM and test USDC contracts from Stellar', () => {
  assert.equal(m.passphrase, Networks.TESTNET);
  assert.ok(Object.isFrozen(m));
  assert.deepEqual(validateManifest({ ...m }), m);
});

test('missing fields, an unexpected signer field and other networks fail closed', () => {
  for (const key of Object.keys(m)) {
    const partial = { ...m };
    delete partial[key];
    assert.throws(() => validateManifest(partial), new RegExp(key));
  }
  for (const change of [{ passphrase: Networks.PUBLIC }, { rpc: 'https://example.org' },
    { seed: 'dummy' }, { issuer: '' }, { basketId: '2' }]) {
    assert.throws(() => validateManifest({ ...m, ...change }));
  }
});

test('valid addresses in the wrong contract roles are rejected', () => {
  for (const [a, b] of [['usdc', 'xlm'], ['vault', 'share'], ['router', 'pool'],
    ['factory', 'dexFactory']]) {
    assert.throws(() => validateManifest({ ...m, [a]: m[b], [b]: m[a] }), new RegExp(a + '|' + b));
  }
});
