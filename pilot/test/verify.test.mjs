import test from 'node:test';
import assert from 'node:assert/strict';
import { loadManifest } from '../config.mjs';
import { verifyVault } from '../verify.mjs';

const m = loadManifest();
const config = { assets: [m.xlm, m.usdc], decimals: [7, 7], share_token: m.share };
const standard = {
  basket: { id: 2, vault: m.vault, share_token: m.share }, config, vault: m.vault,
  decimals: 7, is_asset_allowed: true, name: 'USDC:' + m.issuer,
};

function fixture(overrides = {}, ledger = 90) {
  const values = { ...standard, ...overrides };
  return async (_, method) => ({ value: values[method], ledger: ledger++ });
}

test('records the range across all nine identity checks', async () => {
  const v = await verifyVault(fixture());
  assert.deepEqual([v.fromLedger, v.throughLedger], [90, 98]);
  assert.deepEqual(v.assets, [m.xlm, m.usdc]);
});

test('fails closed on unregistered or cross-wired deployments', async () => {
  for (const change of [{ basket: null }, { vault: m.share }, { config: { ...config, share_token: m.usdc } },
    { config: { ...config, assets: [m.usdc, m.xlm] } }, { is_asset_allowed: false }]) {
    await assert.rejects(verifyVault(fixture(change)));
  }
});

test('checks issuer, both sources of precision and ledger evidence', async () => {
  await assert.rejects(verifyVault(fixture({ name: 'USDC:wrong' })), /issuer/);
  await assert.rejects(verifyVault(fixture({ decimals: 6 })), /decimals/);
  await assert.rejects(verifyVault(fixture({ config: { ...config, decimals: [6, 7] } })), /decimals/);
  await assert.rejects(verifyVault(fixture({}, NaN)), /ledger/);
});
