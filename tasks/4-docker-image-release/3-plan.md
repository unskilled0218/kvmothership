# Plan

[Implementation](#implementation)

## Implementation

1. Build a production Node image that listens on port 8080, runs as `1000:1000`, and keeps SQLite under `/data`.
2. Add deployment Compose settings with an editable user, persistent volume and host port 5009. Preserve the separate development configuration.
3. Adopt the release scripts from template commit `fb9ed14e74eac368b02d381836bf6b1fd3c13235` and configure the project version, registry target and notes.
4. Validate the release configuration and test SQLite writes and restoration across replacement containers. Document deployment and publication prerequisites.
5. Use a fresh disposable volume, assert the running process UID and GID, then read its saved instance from a replacement container on the same volume.
