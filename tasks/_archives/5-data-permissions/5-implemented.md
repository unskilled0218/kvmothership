# Implementation

[Changes](#changes) · [Verification](#verification)

## Changes

Version 0.4.1 adds a one-shot Compose initializer for the `/data` bind mount. `APP_USER` sets the owner and the app process identity together. Only the initializer runs as root. It checks file types and adjusts metadata without opening files for writing.

## Verification

Built the image and ran a disposable Compose project. A fresh root-owned mode-0500 directory supported an API insert as `1000:1000`. After replacing the containers and making the database root-owned and mode 0400, `1234:2345` retrieved and deleted the saved instance. An unrelated file kept its permissions. A symlink in place of the database caused initialization to fail and blocked app startup. All four application tests, release validation and Compose validation passed.
