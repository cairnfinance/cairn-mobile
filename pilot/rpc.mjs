import {
  Account, Address, Contract, StrKey, TransactionBuilder, nativeToScVal, rpc, scValToNative, xdr,
} from '@stellar/stellar-sdk';
import { loadManifest } from './config.mjs';

export const address = id => new Address(id).toScVal();
export const u32 = value => nativeToScVal(value, { type: 'u32' });
export const i128 = value => nativeToScVal(value, { type: 'i128' });
export const vector = items => xdr.ScVal.scvVec(items);

export async function connect() {
  const manifest = loadManifest();
  const server = new rpc.Server(manifest.rpc, { timeout: 15000 });
  if ((await server.getNetwork()).passphrase !== manifest.passphrase) throw Error('Wrong RPC network');

  // Read-only simulation. This placeholder account is never funded or signed.
  const source = StrKey.encodeEd25519PublicKey(new Uint8Array(32));
  return async function read(id, method, ...args) {
    const tx = new TransactionBuilder(new Account(source, '0'), {
      networkPassphrase: manifest.passphrase, fee: '100',
    }).addOperation(new Contract(id).call(method, ...args)).setTimeout(60).build();
    const sim = await server.simulateTransaction(tx);
    if (!rpc.Api.isSimulationSuccess(sim) || !sim.result || sim.restorePreamble) {
      throw Error('Cannot read ' + method + '. Check Testnet deployment, TTL and liquidity.');
    }
    if (sim.result.auth?.length) throw Error('Unexpected authorization in read-only ' + method);
    return { ledger: sim.latestLedger, value: scValToNative(sim.result.retval) };
  };
}

// Report the whole observation interval. Independent reads need not hit the same ledger.
export async function observe(read, calls) {
  const entries = Object.entries(calls);
  const values = {};
  const ledgers = [];
  for (let offset = 0; offset < entries.length; offset += 4) {
    const batch = entries.slice(offset, offset + 4);
    const results = await Promise.all(batch.map(([, args]) => read(...args)));
    results.forEach(({ ledger, value }, i) => {
      if (!Number.isSafeInteger(ledger) || ledger <= 0) throw Error('Missing ledger number');
      values[batch[i][0]] = value;
      ledgers.push(ledger);
    });
  }
  return { values, fromLedger: Math.min(...ledgers), throughLedger: Math.max(...ledgers) };
}
