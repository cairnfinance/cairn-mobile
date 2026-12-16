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
