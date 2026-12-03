# Brooks-Lint Health Dashboard

**Mode:** Health Dashboard
**Scope:** Branch `8-iframe-kvms` changes vs `main`: commit `95c3151` against `303f039`, 21 files
**Composite Score:** 99/100

| Dimension | Score | Deduction | Retained findings |
|-----------|-------|-----------|-------------------|
| Code Quality | 94/100 | 6 | PR-1 (R1, warning); PR-2 (R2, suggestion) |
| Architecture | 100/100 | 0 | None |
| Tech Debt | 100/100 | 0 | None |
| Test Quality | 100/100 | 0 | None |

Preset: `balanced`.
Weighted sum: `25 × 94 + 30 × 100 + 25 × 100 + 20 × 100 = 9850`; retained weight: `100`.
Half-up rounding is applied once to `9850/100`.

The scores cover the changed files and the abbreviated checks below. A dimension without deductions passed those checks; this is not proof that no other risk exists.

## Module Dependency Graph

```mermaid
graph TD
    server[server.js - HTTP, static assets, API dispatch] --> instances[instances.js - saved devices in SQLite]
    instances --> address[public/address.js - deviceUrl]
    server -. serves .-> app[public/app.js - tabs and iframe]
    app --> address
    server -. serves .-> page[public/index.html and style.css]
    fixture[test/server-fixture.js] --> server
    persistence[test/persistence.test.js] --> fixture
    addressTest[test/address.test.js] --> address
    browser[test/browser.mjs - optional Playwright check] --> fixture
    image[Dockerfile and Compose files] -. packages .-> server
```

No cycles. The entry point depends on the instance API, which depends on the shared address helper. The page script reuses that helper. Two modules and two test files were deleted, and no reference to them remains.

## Findings used in scoring

### Code Quality (PR)

**PR-1 · R1 Cognitive Overload — The API accepts any `Host` header after the proxy removal (Warning)**
Symptom: `server.js` on this branch handles every request whatever its `Host` header. The removed line `if (proxy && req.headers.host?.toLowerCase() !== proxy.dashboard) return proxy.forward(...)` was the only `Host` check. `instances.js` rejects only `sec-fetch-site: cross-site`. Executed on this branch with `Host: evil.example`: `GET /api/instances` returned 200, `GET /` returned 200, and `POST /api/instances` with `Origin: http://evil.example` and `Sec-Fetch-Site: same-origin` returned 201 and added a device. Executed on the `main` code with the proxy variables from the 0.6.0 Compose file: `GET /api/instances` with `Host: evil.example` returned 404.
Source: Code Complete — Defensive Programming; validate the input that selects the target before trusting same-origin checks.
Consequence: A page on another hostname that resolves to the Mothership address sends its own `Host`, `Origin` and `Sec-Fetch-Site: same-origin` values, so the API reads and rewrites the saved device list for that page. The attacker can add a device whose console is their own page, or remove devices. Nothing else is exposed: the API holds no secrets. Some browsers ask or block before a public page reaches a local address; do not rely on it. The 0.6.0 Compose setup rejected these requests, so this is a protection gap in changed behavior, not a new feature.
Remedy: Accept `/api/` requests only when `Host` matches the dashboard origin. Keep one variable for that origin, for example `MOTHERSHIP_ORIGIN` without the proxy, and return 403 otherwise. Add a test that a foreign `Host` is refused for GET and POST.

**PR-2 · R2 Change Propagation — The upgrade step for saved devices is missing from the notes (Suggestion)**
Symptom: `docs/releases/1.0.0.md` and `docs/console.md` say that a device which blocks embedding needs a proxy saved as its address. They do not say that devices saved as bare IP addresses stop rendering after the upgrade. The deleted `console-proxy.js` removed `X-Frame-Options` from device responses and rewrote `frame-ancestors`, so those devices were embeddable only through the proxy.
Source: Software Engineering at Google — Hyrum's Law and backward compatibility; a saved configuration depended on behavior that no setting declared.
Consequence: After the upgrade, every saved device that sends framing headers shows an empty console and no error. The user must work out that each address has to change to a simple-proxy URL. This was not executed: no device was available, and the claim rests on the removed code.
Remedy: Add two sentences to the release notes and to `docs/console.md`: after upgrading, edit each device that blocks embedding and save its simple-proxy address instead of the bare IP address.

### Architecture

No retained findings. The graph is acyclic and every arrow points from an entry point or a test to a leaf. The image packages `server.js`, `instances.js`, `public/` and `scripts/init-data.js`.

### Tech Debt

No retained findings. `server.js` is 23 lines and `instances.js` no longer carries port allocation. The page script sets one source for the iframe, the saved device address.

### Test Quality

No retained findings. The four remaining tests kept their names and assertions. The fixture change only removes two unused environment defaults.

## Additional observations

Not scored; no behavior consequence was established.

- Executed in this review: `npm test` passed 4 tests; `node test/browser.mjs` passed at 1200×720 and 390×844 with tabs, add, edit, remove and the direct iframe; `docker compose config --quiet` passed; `./scripts/release.sh --validate` passed. Not executed: image build and a real device render.
- Checked against `3-plan.md`: all seven steps are implemented. No deviation found.
- Existing databases keep the unused `console_ports` table. Nothing reads it, and it does not block startup.
- The version literal appears in `VERSION`, `package.json`, `docker-compose.yml`, `docs/docker.md` and `scripts/release.json`. This is the existing convention described in `docs/release.md`; the release script checks only `VERSION` and the notes path.
- The simple-proxy note is repeated in `README.md`, `docs/console.md` and `docs/docker.md`.
- The page's direct iframe is verified only by the optional Playwright script, not by `npm test`. This split existed before this change.

## Recommendation

Fix PR-1 before the merge. It restores a guard that the 0.6.0 setup had and takes a few lines plus one test. Add the PR-2 sentences in the same commit. Code Quality needs the most attention here; the other dimensions passed the abbreviated checks. A full `brooks-review` pass is optional for a change that mostly deletes code.
