# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Removed the built-in console proxy, console port allocation, proxy environment variables and WebSocket routing. `server.js` now serves the dashboard, assets and instance API only. `instances.js` keeps the saved device list and CRUD endpoints without `consolePort` or `consoleUrl`.

Tabs now iframe each saved device URL directly. The generic save error remains; the console-port exhaustion message is gone.

Docker and Compose no longer publish the `5110–5141` range or set `MOTHERSHIP_ORIGIN` and `CONSOLE_PORTS`. Storage and the `init-data` service remain.

Deleted the proxy modules, proxy tests and proxy setup guide. Updated the console and Docker docs to explain direct iframes and `simple-proxy` for devices that block embedding. Bumped the version to 1.0.0 and added release notes.

## Verification

- `npm test`: 4 tests passed.
- `node test/browser.mjs`: passed at 1200×720 and 390×844.
- `docker compose config --quiet`: passed.
- `./scripts/release.sh --validate`: configuration valid.
- Manual `npm start` with a temporary database: page returned 200, device POST returned `{id,name,address}`, list returned the saved device.
