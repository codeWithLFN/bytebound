# ByteBound

A book discovery application with an Expo/React Native client and a Fastify REST backend. It supports topic-based discovery, search, metadata, cover images and source links.

## Repository layout

| Directory | Purpose |
| --- | --- |
| [bytebound](bytebound/README.md) | Expo 54 / React Native client, Expo Router, TypeScript |
| [bytebound-backend](bytebound-backend/README.md) | Node.js / Fastify 5 API and tests |

## Development

Use Node.js 20 or newer.

Backend (first terminal):

```sh
cd bytebound-backend
npm ci
npm run dev
```

Client (second terminal):

```sh
cd bytebound
npm ci
npm start
```

The client currently has a remote API base URL in `bytebound/src/lib/api.ts`; point it to your local API if testing both components together. Follow the component README files for more details.

## Verification

Backend tests: `cd bytebound-backend && npm test`. Client lint: `cd bytebound && npm run lint`.

Third-party content availability can change. Only use source links and files you have permission to access or distribute.
