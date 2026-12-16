import { pathToFileURL } from 'node:url';
import { StrKey } from '@stellar/stellar-sdk';
import { loadManifest } from './config.mjs';
import { address, connect, observe } from './rpc.mjs';
import { verifyVault } from './verify.mjs';

export function units(num) {
  if (typeof num !== 'bigint' || num < 0n) throw Error('Expected nonnegative integer units');
  return (num / 10000000n) + '.' + String(num % 10000000n).padStart(7, '0');
}

export async function checkSeed(read) {
  const m = loadManifest();
  const { values: v, fromLedger, throughLedger } = await observe(read, {
    backing: [m.vault, 'backing'], supply: [m.share, 'total_supply'],
    xlm: [m.xlm, 'balance', address(m.vault)], usdc: [m.usdc, 'balance', address(m.vault)],
  });
  const { assets, total_shares: supply, backing_per_share: per } = v.backing;
  if (supply !== v.supply || supply <= 0n) throw Error('Empty or inconsistent share supply');
  if (assets.length !== 2 || per.length !== 2) throw Error('Expected two assets');
  for (const [j, id] of [m.xlm, m.usdc].entries()) {
    const a = assets[j];
    if (a.token !== id || a.balance !== a.reserve || a.reconciled !== true ||
        a.balance !== [v.xlm, v.usdc][j]) throw Error('Asset balance mismatch');
  }
  // Cross-multiply before formatting. A one-unit drift can be hidden by a rounded ratio.
  if (v.xlm !== supply || v.usdc * 2n !== supply || per[0] !== 10000000n || per[1] !== 5000000n) {
    throw Error('Backing changed. Do not reseed.');
  }
  if (supply !== 200000000n) throw Error('Supply changed since Day 2. Review activity, do not reseed.');
  return { fromLedger, throughLedger, xlm: units(v.xlm), testUSDC: units(v.usdc),
    supply: units(supply), perShare: per.map(units), action: 'already seeded' };
}

export async function checkRoles(read, owner, feeSource) {
  if (!(StrKey.isValidEd25519PublicKey(owner) || StrKey.isValidContract(owner)) ||
      !StrKey.isValidEd25519PublicKey(feeSource) || owner === feeSource) {
    throw Error('Provide separate Testnet owner and fee source public addresses');
  }
  const m = loadManifest();
  const { values: v, fromLedger, throughLedger } = await observe(read, {
    ownerUSDC: [m.usdc, 'balance', address(owner)],
    ownerXLM: [m.xlm, 'balance', address(owner)],
    ownerShares: [m.share, 'balance', address(owner)],
    feeXLM: [m.xlm, 'balance', address(feeSource)],
  });
  if (v.ownerUSDC < 220000000n || v.feeXLM <= 0n || v.ownerShares !== 0n) {
    throw Error('Expected at least 22 test USDC, no starting shares and a funded fee source');
  }
  return { fromLedger, throughLedger, ownerType: StrKey.isValidContract(owner) ? 'contract' : 'classic',
    ownerUSDC: units(v.ownerUSDC), ownerXLM: units(v.ownerXLM), ownerShares: units(v.ownerShares),
    feeSourceXLM: units(v.feeXLM) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = await connect();
  const identity = await verifyVault(read);
  const seed = await checkSeed(read);
  const { CAIRN_OWNER: owner, CAIRN_FEE_SOURCE: fee } = process.env;
  const roles = owner || fee ? await checkRoles(read, owner, fee) : 'not supplied';
  console.log(JSON.stringify({ identity, seed, roles }, null, 2));
}
