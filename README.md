# Cairn mobile preview

An Expo SDK 58 React Native app for iOS and Android. The Explore screen uses sample XLM and USDC reserves. The waitlist writes to the live Cairn service only after the user submits the form. The preview has no signing or wallet connection.

## Run locally

Use Node.js 24 LTS. From this folder, run `npm ci` on a fresh checkout and `npm start` to start Expo Go. Use the same local network on the computer and phone. On Android scan the QR code in Expo Go. On iPhone sign in on the computer with `npx expo login` before starting the server, sign in to Expo Go with the same account, and scan with Camera.

If a VPN changes which address Expo advertises, set `REACT_NATIVE_PACKAGER_HOSTNAME` to the computer’s current LAN IPv4 address in the terminal before launching Expo. The address may change on another network.

For a browser preview use `npm run web`, or open the HTTP address of the running Metro server. The preview uses Metro’s same-origin waitlist route. The native app calls https://cairnfinance.xyz/api/waitlist directly. An exported static web site would need its own same-origin API route.

## Checks

- `npm test` checks sample math, validation, consent, removal and API failures.
- `npm run typecheck` checks TypeScript.
- `npx expo-doctor` checks the Expo configuration.
- `npx expo export --platform android --platform ios` creates native JS bundles, which require a compatible runtime.

## Sample model

For a selected whole-share count, multiply each reserve by the count and divide by the basket’s total shares. The three fixtures have exact hundredths per share. The sample calculations are local illustrations and never query a wallet or a market price.

The Everyday example and Cairn logo follow the existing Cairn landing site. The two other reserve sets are illustrative. The app bundles the brand fonts and art for the preview.

## Developer pilot

The [standalone pilot](pilot/README.md) has its own dependencies and tests. It is excluded from the sample app and its release bundle.
