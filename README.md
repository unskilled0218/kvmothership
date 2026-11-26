# JetKVM Mothership

[Run](#run)

## Run

Docker Compose prepares SQLite storage automatically and runs the app as a non-root user. See [Run the image](docs/docker.md) or [Release process](docs/release.md).

Run `npm start` with Node.js 22.13 or newer (with built-in SQLite) and open `http://127.0.0.1:8080`. No package installation is required. Set `HOST` and `PORT` to change the listening address. Run `npm test` to check addresses and persistence.

Mothership saves instances in `data/instances.sqlite`. Set `DB_PATH` to choose another file. In containers, mount its parent directory on persistent storage.

Add devices by IP address or HTTP(S) URL, including reverse proxy URLs. See [Using the device console](docs/console.md) to switch, edit or remove instances.

Open Mothership by LAN IP and add the JetKVM’s IP. See [IP-only console setup](docs/console-proxy.md) for the Docker ports and session behavior.
