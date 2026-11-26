# Goal

[Command](#command) · [Goal](#goal-1)

## Command

- Make JetKVM embedding work entirely by LAN IP. For example, open Mothership at `http://192.168.0.15:5009`, add `http://192.168.0.9/`, and use the console inside its tab. Require no Pi-hole, wildcard DNS, hosts-file edits, or external reverse proxy.
- Have Mothership automatically assign each saved device a stable proxy endpoint on the server’s IP, such as a dedicated port. Adding a device must not require editing Compose or choosing a port manually.
- Keep HTTP and WebSocket traffic and login sessions isolated per device. Cookies are shared across ports on the same host, so port separation alone is not sufficient for session isolation.
- Document the Docker setup and verify the IP-only workflow with live video and keyboard input through the iframe.

## Goal

Open a JetKVM tab by entering its LAN IP, with Mothership handling routing and session isolation.
