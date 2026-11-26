# Run the image

[Start](#start) · [Storage and identity](#storage-and-identity)

## Start

After the release is published, run `docker compose up -d` and open `http://localhost:5009`. To use a local build before publication, run `docker build -t git.lan/dev/jetkvm-mothership:0.4.0 .` followed by `docker compose up -d --pull never`.

## Storage and identity

The service runs as `1000:1000`. The named volume `instances` stores `/data/instances.sqlite` across container replacements. Keep the volume when stopping the service; `docker compose down -v` removes it. To use an existing database, stop its writer and bind-mount the containing directory at `/data` instead. Changing `user` in Compose also requires granting that UID and GID write access to the mounted directory and database files.
