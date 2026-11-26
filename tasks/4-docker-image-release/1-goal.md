# Goal

[Command](#command) · [Goal](#goal-1) · [Suggestions](#suggestions)

## Command

- release as docker image
- Run as user 1000:1000
  - edit from docker-compose.yml
- reference: https://git.lan/dev/release-template

## Goal

Publish JetKVM Mothership as a Docker image following the release template. Configure `docker-compose.yml` to run the image as UID 1000 and GID 1000 and let operators change both values there.

## Suggestions

Verify that the configured user can write to the mounted SQLite data directory and that saved instances survive container replacement.
