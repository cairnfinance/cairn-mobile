import { pathToFileURL } from 'node:url';
import { loadManifest } from './config.mjs';
import { checkSeed, units } from './fixture.mjs';
import { address, connect, i128, observe, vector } from './rpc.mjs';
import { verifyVault } from './verify.mjs';

const target = 200000000n; // 20 XLM with seven decimal places

export async function probeRoute(read) {
  const m = loadManifest();
  const { values, fromLedger, throughLedger } = await observe(read, {
    factory: [m.router, 'get_factory'],
    pool: [m.dexFactory, 'get_pair', address(m.usdc), address(m.xlm)],
    first: [m.pool, 'token_0'],
    second: [m.pool, 'token_1'],
    reserves: [m.pool, 'get_reserves'],
  });
  if (values.factory !== m.dexFactory || values.pool !== m.pool ||
      values.first !== m.usdc || values.second !== m.xlm) {
    throw Error('Unexpected router, pool or token order');
  }
  const balances = values.reserves;
  if (!Array.isArray(balances) || balances.length !== 2 ||
      balances.some(v => typeof v !== 'bigint' || v <= 0n) || balances[1] <= target) {
    throw Error('Insufficient Testnet liquidity for 20 XLM');
  }
  const path = [m.usdc, m.xlm];
  const { ledger, value: amounts } = await read(m.router, 'router_get_amounts_in',
    i128(target), vector(path.map(address)));
  if (!Number.isSafeInteger(ledger) || ledger < throughLedger) throw Error('Missing or stale quote ledger');
  if (!Array.isArray(amounts) || amounts.length !== 2 || typeof amounts[0] !== 'bigint' ||
      amounts[0] <= 0n || amounts[1] !== target) throw Error('Invalid exact-output quote');
  return {
    mode: 'read-only simulation', signingEnabled: false, router: m.router, pool: m.pool,
    path, fromLedger, throughLedger, reserves: balances.map(units), quoteLedger: ledger,
    inputTestUSDC: units(amounts[0]), outputXLM: units(target),
  };
}

export async function report(read) {
  const identity = await verifyVault(read);
  const seed = await checkSeed(read);
  const quote = await probeRoute(read);
  return { observedAt: new Date().toISOString(), identity, seed, quote };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await report(await connect()), null, 2));
  } catch (error) {
    console.error(JSON.stringify({ signingEnabled: false, status: 'unavailable', reason: error.message }));
    process.exitCode = 1;
  }
}
