import assert from 'node:assert/strict';
import test from 'node:test';
import { scValToNative } from '@stellar/stellar-sdk';
import { loadManifest } from '../config.mjs';
import { probeRoute, report } from '../quote.mjs';

const m = loadManifest();
function stub(overrides = {}, quoteLedger = 101) {
  const values = { get_factory: m.dexFactory, get_pair: m.pool, token_0: m.usdc,
    token_1: m.xlm, get_reserves: [880000000n, 1000000000n],
    router_get_amounts_in: [117500000n, 200000000n], ...overrides };
  const calls = [];
  const read = async (id, method, ...args) => {
    calls.push(method);
    assert.ok(Object.hasOwn(values, method));
    if (method === 'router_get_amounts_in') {
      assert.equal(id, m.router);
      assert.equal(scValToNative(args[0]), 200000000n);
      assert.deepEqual(scValToNative(args[1]), [m.usdc, m.xlm]);
      return { ledger: quoteLedger, value: values[method] };
    }
    return { ledger: 100, value: values[method] };
  };
  return { read, calls };
}

test('requests exact output in the right direction and never issues a signing permit', async () => {
  const q = await probeRoute(stub().read);
  assert.equal(q.inputTestUSDC, '11.7500000');
  assert.equal(q.outputXLM, '20.0000000');
  assert.equal(q.quoteLedger, 101);
  assert.equal(q.signingEnabled, false);
});

test('stops before the quote for wrong roles or missing pool liquidity', async () => {
  for (const change of [{ get_factory: m.factory }, { get_pair: null }, { token_0: m.xlm },
    { get_reserves: [0n, 400000000n] }, { get_reserves: [100n, 200000000n] }]) {
    const { read, calls } = stub(change);
    await assert.rejects(probeRoute(read), /Unexpected|liquidity/);
    assert.ok(!calls.includes('router_get_amounts_in'));
  }
});

test('rejects malformed input, partial output, extra hops and stale ledgers', async () => {
  for (const value of [null, [0n, 200000000n], [10n, 199999999n], [1n, 3n, 200000000n]]) {
    await assert.rejects(probeRoute(stub({ router_get_amounts_in: value }).read), /exact-output/);
  }
  await assert.rejects(probeRoute(stub({}, 99).read), /ledger/);
});

test('an unavailable network does not produce an old or sample quote', async () => {
  await assert.rejects(report(async () => { throw Error('offline'); }), /offline/);
});
