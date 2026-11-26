# Goal

[Command](#command) · [Goal](#goal-1) · [Suggestions](#suggestions)

## Command

- During Docker initialization, ensure the configured UID and GID (default `1000:1000`) can write to the bind-mounted `/data` directory and any existing SQLite database files before the app starts.
- Preserve saved instances and run the app as the configured non-root user. Starting with a fresh, root-owned `./data` directory should not require a manual `chown`.

## Goal

Start Mothership on a new or previously used data mount without manual permission changes or loss of saved instances.

## Suggestions

Limit permission changes to the mount directory and SQLite’s own files.
