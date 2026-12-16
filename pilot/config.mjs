import { Asset, Networks, StrKey } from '@stellar/stellar-sdk';
import { readFileSync } from 'node:fs';

// Reviewed public deployments. Never trust a caller to choose an RPC origin,
// issuer or contract simply because the address passes a checksum.
const pinned = {
  passphrase: Networks.TESTNET,
  rpc: 'https://soroban-testnet.stellar.org',
  basketId: 2,
  issuer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
  factory: 'CAQ3QRZL5K423OFSTCPPZPLBAHOTJSLSDXI2TOJXQBGUKTH4DLJDNF7W',
  vault: 'CC7M3FR6WNBV4O24L5P42Q4I7JZ4QGPSNLM27LCZZHMA4C2D4BMS5IZ4',
  share: 'CDG2OT5S2RLDKXXW54TK4F4YQRXSQB2NZH77A74XUMCC2BPDKZG6KIT4',
  router: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
  dexFactory: 'CDP3HMUH6SMS3S7NPGNDJLULCOXXEPSHY4JKUKMBNQMATHDHWXRRJTBY',
  pool: 'CCBX3NZTCQLQFSPG7HBOKL4P2RVPOPVFHDNRTOSCCJWBTPL2GHEH7RQS',
};
pinned.xlm = Asset.native().contractId(Networks.TESTNET);
pinned.usdc = new Asset('USDC', pinned.issuer).contractId(Networks.TESTNET);
const roles = ['xlm', 'usdc', 'factory', 'vault', 'share', 'router', 'dexFactory', 'pool'];

export function validateManifest(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Invalid manifest');
  for (const [name, value] of Object.entries(pinned)) {
    if (!Object.hasOwn(input, name) || input[name] !== value) {
      throw Error('Missing or unexpected Testnet field: ' + name);
    }
  }
  if (Object.keys(input).length !== Object.keys(pinned).length) throw Error('Unknown manifest field');
  const ids = roles.map(role => input[role]);
  if (!ids.every(id => StrKey.isValidContract(id)) || new Set(ids).size !== ids.length) {
    throw Error('Invalid or reused contract ID');
  }
  return Object.freeze({ ...pinned });
}

export function loadManifest() {
  return validateManifest(JSON.parse(readFileSync(new URL('./testnet.json', import.meta.url), 'utf8')));
}
