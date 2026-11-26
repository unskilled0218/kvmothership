# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Version 0.2.0 supports full HTTP(S) URLs and bare IPs, reuses one destination for the console and direct link, and adds edit and remove controls. Renaming preserves the iframe document. Removal confirms the name and moves focus to a neighboring tab or Add.

## Verification

`npm test` passed all three address tests. `node test/browser.mjs` passed at 1200 × 720 and 390 × 844 with simulated device and proxy responses. It checked URL edits, document continuity, validation, tab navigation, removal and focus. A live reverse proxy and physical device session were not tested.
