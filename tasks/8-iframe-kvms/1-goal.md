# Goal

## Command

- I created [project](https://git.l.an/dev/simple-proxy) that base on this project.
- Remove proxy parts
- Simplify this project to just iframe kvms

## Goal

Remove the built-in console proxy and port allocation. Keep the current tabs, add/edit/remove controls and saved device list for multiple KVMs. Open each saved device directly in an iframe. Proxying is handled by `simple-proxy`.

## Suggestions

- Remove `console-proxy.js`, `port-consoles.js`, proxy environment variables, published console ports, proxy tests and proxy docs.
- Keep the direct-device URL as the iframe source, including bare IP handling.
- Update Docker and documentation to drop proxy setup and the extra port range.
