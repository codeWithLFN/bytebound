# ByteBound Client

Expo/React Native application for discovering books by interest topics, browsing trending and recommended titles, searching, and viewing book detail pages supplied by the ByteBound API.

## Stack

Expo SDK 54, React Native 0.81, React 19, TypeScript, Expo Router and AsyncStorage.

## Get started

Install Node.js and npm, then run these commands in this directory:

```sh
npm ci
npm start
```

Open the app using the Expo CLI options: Android emulator, iOS simulator (macOS/Xcode), web, or a compatible Expo Go/development build.

Platform scripts:

```sh
npm run android
npm run ios
npm run web
npm run lint
```

The API client uses a remote base URL declared in `src/lib/api.ts`. To develop against a local instance, run the [backend](../bytebound-backend/README.md) and point that base URL at an address the emulator/device can reach.

## Source layout

- `src/app/` — Expo Router routes, including tabs and book detail.
- `src/components/` — cards, topic chips, onboarding and themed UI.
- `src/lib/` — API client and locally stored interests.
- `src/types/` — typed API response models.

Only access content that you have permission to use. See [LICENSE](LICENSE) for client licensing.
