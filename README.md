# Orbit-Proxy

A flat-root Scramjet browser starter with Wisp WebSocket routing.

## GitHub file layout

Keep all six files in the repository root:

- `package.json`
- `server.js`
- `index.html`
- `app.js`
- `style.css`
- `README.md`

Do not put the website files in a `public` folder.

## Deploy

Use a Node.js host that supports WebSocket upgrades and persistent services.

- Build command: `npm install`
- Start command: `npm start`
- Node.js: 22 or newer

The `@mercuryworkshop/proxy-bootstrap` server integration serves `/bootstrap-init.js` and the Scramjet runtime assets, handles proxy requests, and routes Wisp WebSocket upgrades. The browser page calls `initBootstrap()` to initialize the client.

## Notes

This is a starter project, not a guarantee that every website will work in a proxied frame. Some sites block embedding or have login, DRM, or browser compatibility restrictions. Before making a public proxy, add reasonable usage limits, monitoring, and an abuse-reporting process.
