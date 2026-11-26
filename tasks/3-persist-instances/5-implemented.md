# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Version 0.3.0 stores instance names and addresses in SQLite through a shared server API. Tabs restore in creation order. Writes update the UI after the server confirms success. The README covers Node.js 22.13+, `DB_PATH` and container storage.

## Verification

All four `npm test` cases passed, including an on-disk restart check for saved edits and removals. `node test/browser.mjs` passed at 1200 × 720 and 390 × 844, including restoring a renamed proxy instance after reload using an isolated database.
