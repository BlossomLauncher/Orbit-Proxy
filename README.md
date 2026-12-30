# Orbit — Scramjet + Wisp browser

A small browser-style frontend using Scramjet for proxied page rendering and the official `@mercuryworkshop/proxy-bootstrap` server integration for runtime assets and Wisp WebSocket routing.

## Requirements

- Node.js 22 or newer
- npm
- A host that supports a persistent Node.js process and WebSocket upgrades

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3030

For development with automatic server restarts:

```bash
npm run dev
```

## How the integration works

- `server.js` calls `bootstrap({ transport: "libcurl", wispPath: "/wisp/" })`.
- The returned `routeRequest` serves Scramjet's runtime and service-worker assets.
- The returned `routeUpgrade` handles WebSocket upgrades, including the Wisp endpoint.
- `public/app.js` calls `window.initBootstrap(...)`, waits for the controller, creates Scramjet frames, and navigates them.

This is a starter project. Some websites may not work inside an embedded proxy frame because of their own security policies, login restrictions, DRM, or browser compatibility.

## Deployment

Deploy to a Node.js host that supports WebSockets. Do not deploy this as a static-only site (for example, a plain GitHub Pages site): the Wisp WebSocket server and Scramjet request handler need a running Node server.

Set the host's start command to `npm start`. If the platform supplies a `PORT` environment variable, the server uses it automatically.

## Responsible operation

Only use the proxy with websites and content you are allowed to access. Add appropriate usage limits, monitoring, and abuse protections before making a public service available.
