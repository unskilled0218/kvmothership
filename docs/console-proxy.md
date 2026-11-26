# IP-only console proxy

[Setup](#setup) · [Add a device](#add-a-device) · [Sessions and capacity](#sessions-and-capacity)

## Setup

In `docker-compose.yml` set `MOTHERSHIP_ORIGIN` to the dashboard’s LAN URL (default `http://192.168.0.15:5009`). Start Compose and open that address. Allow the dashboard port and console ports `5110–5141` on your trusted management LAN. No DNS, hosts-file or external proxy configuration is required.

## Add a device

Choose **Add instance**, enter a name and a bare device IP such as `192.168.0.9`, and save. Mothership embeds the device through its own port, for example `http://192.168.0.15:5110/`. **Open device directly** goes to the original device address. Your browser still needs connectivity to the device for WebRTC.

## Sessions and capacity

Each device gets a distinct browser origin. Mothership wraps upstream cookies as encrypted HttpOnly cookies and forwards only those authenticated for the selected port, including during WebSocket setup. Restarting Mothership preserves the port assignments but expires cookie-based logins. Keep other services on the same IP trusted because browsers send host cookies across ports.

Existing saved instances get ports automatically. Renaming preserves the port. Deleting a device or editing its upstream origin retires the old port so another device cannot inherit its browser storage. The default pool supports 32 lifetime assignments. If exhausted, extend `CONSOLE_PORTS` and the matching Docker port mapping together, preserving existing ports, then recreate the service. One process supports up to 256 ports. Adding a device within the available pool needs no deployment edits.
