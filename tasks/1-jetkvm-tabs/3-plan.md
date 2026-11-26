# Implementation plan

[Scope](#scope) · [Steps](#steps)

## Scope

Build the approved v1 desktop and mobile console as a static page. The browser connects directly to the selected JetKVM; no proxy or backend is needed.

## Steps

1. Build the tab strip, empty state and native Add dialog from the five previews. Keep Add visible while tabs scroll.
2. Accept a nonblank name and canonical dotted IPv4 or literal IPv6. Build HTTP URLs with IPv6 brackets; reject URLs, ports, credentials and ambiguous IPv4 shortcuts. Keep devices in page memory. Select and focus the new tab after Add.
3. Implement manual keyboard tab activation, a named frame, destination feedback and a direct link for recovery.
4. Provide a local start command and usage notes. Check validation, switching, modal focus and both approved viewport sizes with synthetic devices.
