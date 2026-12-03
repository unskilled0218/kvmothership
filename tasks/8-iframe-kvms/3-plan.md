# Plan

[Scope](#scope) · [Implementation](#implementation) · [Verification](#verification)

## Scope

Mothership keeps its tabs, add/edit/remove controls and saved device list for several KVMs. Each tab shows its device in an iframe at the saved address. The built-in console proxy, the console ports and their environment variables are removed. A device that blocks framing must be reached through a proxy such as [simple-proxy](https://git.l.an/dev/simple-proxy), added as a device address like any other URL. The code already runs in this direct mode when no proxy variables are set, so this plan removes the proxy path and makes direct mode the only mode.

## Implementation

1. **Server.** In `server.js` remove the `consoleProxy` and `portRange` imports, the `MOTHERSHIP_ORIGIN`, `CONSOLE_DOMAIN` and `CONSOLE_PORTS` handling, the proxy host and origin checks, the WebSocket `upgrade` handler and the console port listeners. Create the API with `instanceApi(process.env.DB_PATH || 'data/instances.sqlite')`. Delete `console-proxy.js` and `port-consoles.js`.
2. **Instance API.** In `instances.js` drop the `proxy` parameter, the `console_ports` table, the port allocation and the `consolePort` and `consoleUrl` fields. Return `{handle}` only; `find` and `findPort` served the proxy. Leave existing `console_ports` rows in place: nothing reads them.
3. **Page.** In `public/app.js` set the iframe `src` to the saved device URL only. Remove `dataset.console`, the `dataset.target` comparison and the 409 message about console ports. Keep the **Open device directly** link. `index.html`, `style.css` and `address.js` need no change.
4. **Tests.** Delete `test/proxy.test.js` and `test/port-consoles.test.js`. In `test/server-fixture.js` remove the `MOTHERSHIP_ORIGIN` and `CONSOLE_PORTS` defaults. Keep `persistence.test.js`, `address.test.js` and `browser.mjs` unchanged; they already run without the proxy.
5. **Docker.** In `Dockerfile` copy `server.js instances.js package.json` and remove the two proxy entries from `.dockerignore`. In `docker-compose.yml` remove `MOTHERSHIP_ORIGIN`, `CONSOLE_PORTS` and the `5110-5141` mapping; keep `init-data`, the `./data` volume and `5009:8080`. Make the same removal in `docker-compose.dev.yml`.
6. **Docs.** Delete `docs/console-proxy.md`. In `docs/console.md` rewrite the **Connection** section: each device opens at its saved address, and a device that blocks embedding needs a proxy such as simple-proxy saved as its address. In `docs/docker.md` remove the console-proxy link. In `README.md` replace the last paragraph with the same embedding note.
7. **Version 1.0.0.** The proxy, its variables and the `consoleUrl` and `consolePort` fields are removed, so this is a breaking change. Update `VERSION`, `package.json`, the Compose image tag and the `notes` path in `scripts/release.json`, and add `docs/releases/1.0.0.md`.

## Verification

`npm test` passes the four remaining tests. `node test/browser.mjs` passes at 1200×720 and 390×844 with tabs, add, edit, remove and the direct iframe. `docker compose config --quiet` and `./scripts/release.sh --validate` succeed. After `npm start`, a tab shows its device at `http://<device>/`.
