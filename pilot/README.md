# Isolated Testnet pilot

This workspace is for developers. It is outside the Expo dependency graph, app TypeScript project and Android release dependencies. Do not load it from a screen or add pilot credentials to Expo settings.

Use Node 24. In this directory run `npm ci --ignore-scripts` and `npm test`. Tests run offline.

From the app root, verify isolation against the actual export.

```sh
npm ci
npm test
npm run typecheck
npx expo export --platform android --platform ios --source-maps
node pilot/check-bundle.mjs dist
```

Keep source maps and local evidence out of Git. The production waitlist endpoint is expected in the preview. Stellar RPC, contract access and signing belong only in the separate workspace.

## Verify the deployment and request a fresh quote

Follow the [setup and verification instructions](SETUP.md) first. From this directory run the read-only checks in order.

```sh
node verify.mjs
node fixture.mjs
node quote.mjs
```

The final command repeats the identity and seeded balance checks, verifies the Soroswap router, factory and pool, then simulates an exact-output quote for 20 XLM. The path and pool reserves are in test USDC, XLM order. The vault uses the opposite order. The result includes the observation time and ledger numbers. It excludes the direct test USDC deposit and the XLM network fee.

The [Soroswap Testnet deployment](https://github.com/soroswap/core/blob/main/public/testnet.contracts.json) identifies the pinned router and factory. Network resets or a changed deployment require an independent review of all pins. There is no default fallback price. Any failed check exits nonzero and no command in this workspace signs or submits transactions.

A quote only describes the observed ledger. Request a new simulation before any later entry. The phone signing and combined swap and deposit are separate future tests.

[Day 2 observations](evidence/day-02.json) preserve one historical run. The CI job only runs offline tests. Run the live checks above for a new observation.
