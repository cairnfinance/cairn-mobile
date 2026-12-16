import { pathToFileURL } from 'node:url';
import { loadManifest } from './config.mjs';
import { address, connect, observe, u32 } from './rpc.mjs';

export async function verifyVault(read) {
  const m = loadManifest();
  const { values: v, fromLedger, throughLedger } = await observe(read, {
    basket: [m.factory, 'basket', u32(m.basketId)],
    config: [m.vault, 'config'],
    ownerVault: [m.share, 'vault'],
    shareDecimals: [m.share, 'decimals'],
    xlmAllowed: [m.factory, 'is_asset_allowed', address(m.xlm)],
    usdcAllowed: [m.factory, 'is_asset_allowed', address(m.usdc)],
    xlmDecimals: [m.xlm, 'decimals'],
    usdcDecimals: [m.usdc, 'decimals'],
    usdcName: [m.usdc, 'name'],
  });
  if (v.basket?.id !== m.basketId || v.basket.vault !== m.vault ||
      v.basket.share_token !== m.share) throw Error('Factory registration mismatch');
  if (v.config?.share_token !== m.share || v.ownerVault !== m.vault) {
    throw Error('Vault and share token must point to each other');
  }
  const { assets, decimals } = v.config;
  if (!Array.isArray(assets) || assets.length !== 2 || assets[0] !== m.xlm ||
      assets[1] !== m.usdc) throw Error('Unexpected asset order');
  if (v.xlmAllowed !== true || v.usdcAllowed !== true) throw Error('Factory approval missing');
  if (v.usdcName !== 'USDC:' + m.issuer) throw Error('USDC issuer mismatch');
  if (!Array.isArray(decimals) || decimals.length !== 2 ||
      ![...decimals, v.xlmDecimals, v.usdcDecimals, v.shareDecimals].every(d => d === 7)) {
    throw Error('Unexpected decimals');
  }
  return { fromLedger, throughLedger, basketId: m.basketId, vault: m.vault, share: m.share,
    assets, issuer: m.issuer, decimals, shareDecimals: v.shareDecimals };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await verifyVault(await connect()), null, 2));
}
