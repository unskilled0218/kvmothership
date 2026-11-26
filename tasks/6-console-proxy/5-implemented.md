# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Version 0.5.0 routes each saved instance through `device-<id>.<console domain>`. The ID remains stable after edits and restarts. Each connection uses the private IP resolved for its saved destination. Editing the address or deleting the entry disconnects active proxy traffic. The iframe uses the console hostname; the direct link keeps the device address.

## Verification

Five automated tests passed, including route deletion, rejected destinations, framing headers, cookie scoping and closing an upgraded connection after editing. Existing desktop and mobile browser tests passed. Compose configuration and release settings validated.

A disposable Docker deployment used isolated DNS aliases and a real JetKVM at `192.168.0.9`. Through the dashboard’s Add dialog, Chromium opened the device on its generated hostname, exchanged WebSocket signaling messages and decoded live video. Sending Caps Lock changed the device’s LED indicator; sending it again restored its original state. This device did not require credentials, so password-protected login remains unverified. Production Pi-hole records were not modified.
