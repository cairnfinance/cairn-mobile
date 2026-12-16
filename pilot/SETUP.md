# Verify the Day 2 fixture

This is the founder’s Testnet setup. It does not implement the future single-asset entry. The seeder used both assets in an existing vault interface. The intended proof owner and fee source are separate test identities. No Android passkey transaction has been demonstrated by these checks.

## Repeat safely

1. Use the pinned dependencies in this directory. Run `npm ci --ignore-scripts` and `npm test` with Node 24.
2. Run `node verify.mjs`. Check the verified issuer, XLM then test USDC order, factory ID 2 registration, seven-decimal precision and vault/share links against `testnet.json`. The factory address and its basket index are separate fields.
3. Run `node fixture.mjs`. The observed ledger range covers several read-only RPC simulations. At the Day 2 baseline the share supply is 20. The vault has 20 XLM and 10 test USDC. A share corresponds to 1 XLM and 0.5 test USDC. The 50/50 design weights are independent of these quantities.
4. For a local readiness report, set both `CAIRN_OWNER` and `CAIRN_FEE_SOURCE` to **public Testnet addresses** in the process environment. Do not put secret keys or personal wallet data in these fields. Rerun the command. The owner needs at least 22 test USDC and zero starting shares. A positive XLM balance identifies a funded fee source. Check actual available fees at signing time. Without both accounts no wallet readiness is claimed.
5. An already seeded result means stop. A changed supply, balance discrepancy, expired contract, missing registration or changed ratio requires review. Recheck after a ledger change. Never automatically fund an existing or unknown vault.

## Recreate only on a fresh, authorized Testnet deployment

Use dedicated disposable test identities, never a personal account. Use the Stellar Testnet faucet for XLM. If using classic accounts, establish the test USDC trustline for the exact issuer in the manifest. Acquire 10 test USDC for the seeder and 25 for the rehearsal owner through a test faucet or a separately reviewed, capped Testnet swap. Keep the fee source separate. These are setup operations.

- Verify the factory and its allowed assets. On a fresh deployment call `create_basket` with the seeder as creator and a new basket using the manifest asset IDs in XLM, USDC order, weights [5000, 5000] in basis points, name “Cairn Testnet Pilot” and symbol PILOT. Record the returned index, vault and share addresses and the transaction hash. Never assume that a new index will be 2.
- Independently check the returned addresses and their contract links. Review and update the pins and manifest together in a separate checkout for a replacement fixture. Do not relax validation.
- For that newly created vault alone, check `backing()` for zero supply, both balances and both reserves at zero, and reconciliation flags true. Stop on any other state. Confirm `preview_deposit([200000000, 100000000])` returns 200000000 base share units.
- Simulate and review `deposit(seeder, [200000000, 100000000], 200000000)`. Authorize once with the dedicated seeder on Testnet. Keep the calculated hash before submitting. On a missing result, reconcile the original hash and balances before making any decision. No automatic retries.
- Verify the seeder received 20 shares, the supply is 20, and both reserves match the balances. Archive the ledger, transaction references and redacted outputs before a network reset. Following later joins the strict baseline check will intentionally fail. Inspect the activity instead of repeating the seed.

## Original setup receipts

- [Create the dedicated basket, ledger 6285188](https://stellar.expert/explorer/testnet/tx/914d909a80d2d34551de1d12a541374b63ddcdb54c053fbe90b4ccab471a50b6)
- [Seed both reserves, ledger 6285199](https://stellar.expert/explorer/testnet/tx/e82dbbfdc1d8218cd05c42e607f318305884c9cd71d93d44bf0182c2966308a4)

These public Testnet receipts are setup evidence only. Testnet data may expire. No interview records or app credentials are needed.
