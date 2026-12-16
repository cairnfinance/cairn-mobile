import test from 'node:test';
import assert from 'node:assert/strict';
import { StrKey, scValToNative } from '@stellar/stellar-sdk';
import { checkSeed, checkRoles, units } from '../fixture.mjs';
import { loadManifest } from '../config.mjs';

const m = loadManifest();
const fixture = {
  total_shares: 200000000n, backing_per_share: [10000000n, 5000000n],
  assets: [m.xlm, m.usdc].map((token, j) => ({
    token, reconciled: true, balance: 200000000n >> BigInt(j), reserve: 200000000n >> BigInt(j),
  })),
};
function readFor(b, supply = b.total_shares) {
  return async (id, method) => {
    const value = { backing: b, total_supply: supply,
      balance: b.assets.find(a => a.token === id)?.balance }[method];
    assert.notEqual(value, undefined);
    return { value, ledger: 500 };
  };
}

test('repeated checks only read the same seed and display exact quantities', async () => {
  const read = readFor(fixture);
  const report = await checkSeed(read);
  assert.deepEqual(await checkSeed(read), report);
  assert.deepEqual(report.perShare, ['1.0000000', '0.5000000']);
  assert.equal(units(1n), '0.0000001');
  assert.throws(() => units(-1n));
});

test('empty, inconsistent or changed backing never instructs another deposit', async () => {
  await assert.rejects(checkSeed(readFor({ ...fixture, total_shares: 0n })), /supply/);
  await assert.rejects(checkSeed(readFor(fixture, 1n)), /supply/);
  const b = structuredClone(fixture);
  b.assets[1].balance++;
  await assert.rejects(checkSeed(readFor(b)), /balance/);
  b.assets[1].reserve++;
  await assert.rejects(checkSeed(readFor(b)), /Backing/);
  b.assets[1].reserve = b.assets[1].balance = 200000000n;
  b.assets[0].reserve = b.assets[0].balance = b.total_shares = 400000000n;
  await assert.rejects(checkSeed(readFor(b)), /Supply changed/);
});

test('checks the owner and fee account separately without printing their addresses', async () => {
  const account = k => StrKey.encodeEd25519PublicKey(new Uint8Array(32).fill(k));
  const owner = account(1), payer = account(2);
  let funds = 250000000n;
  const read = async (id, method, who) => {
    assert.equal(method, 'balance');
    const fee = scValToNative(who) === payer;
    return { ledger: 50, value: fee ? 20000000n : id === m.usdc ? funds : 0n };
  };
  await assert.rejects(checkRoles(read, owner, owner), /separate/);
  const report = await checkRoles(read, owner, payer);
  assert.equal(report.ownerUSDC, '25.0000000');
  assert.equal(report.feeSourceXLM, '2.0000000');
  assert.ok(!JSON.stringify(report).includes(owner));
  funds = 219999999n;
  await assert.rejects(checkRoles(read, owner, payer), /22 test USDC/);
});
