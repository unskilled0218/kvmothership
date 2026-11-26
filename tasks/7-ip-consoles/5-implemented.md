# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Version 0.6.0 defaults to IP-only Docker deployment. SQLite stores stable console port assignments. Retired origins are not reassigned; the service reports pool exhaustion without saving a partial record. Device cookies are authenticated, encrypted and scoped to the selected port before HTTP or WebSocket forwarding.

## Verification

Seven automated tests passed, including port migration, retirement, restart, capacity rollback and cookie replay rejection. Desktop and mobile browser checks passed. Docker build, Compose configuration and release validation passed. A disposable container exposed an IP-only dashboard at `192.168.0.15:45009`. A bare IP entry for the real `192.168.0.9` displayed a decoded live video frame at port 45110. Two Caps Lock presses changed and restored the device’s keyboard indicator. No DNS changes or production database writes were used.
