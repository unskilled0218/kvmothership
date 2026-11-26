# Run the image

[Start](#start) · [Storage and identity](#storage-and-identity)

## Start

After the release is published, use its updated `docker-compose.yml`, run `docker compose up -d` and open `http://localhost:5009`. To use a local build before publication, run `docker build -t git.lan/dev/jetkvm-mothership:0.4.1 .` followed by `docker compose up -d --pull never`.

## Storage and identity

Compose mounts `./data` at `/data`. Set `APP_USER=1234:1234` in `.env` to change the default `1000:1000`. Stop the old app before changing its identity or moving an existing database.

During `docker compose up`, `init-data` briefly runs as root to prepare the directory, `instances.sqlite`, and its journal, WAL and SHM files. It does not change unrelated files. The app starts as `APP_USER` after initialization succeeds. If startup fails, run `docker compose logs init-data` and verify the bind mount permits ownership changes. Once corrected, run `docker compose up -d` again. Standalone `docker run` deployments must provide a writable mount themselves.
