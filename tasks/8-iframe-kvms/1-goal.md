# Goal

## Command

- I created [project](https://git.l.an/dev/simple-proxy) that base on this project.
- Remove proxy parts
- Simplify this project to just iframe kvms

## Goal

Remove this project's built-in console proxy and port allocation. Keep only a simple page that embeds JetKVM consoles directly in iframes. Proxying is handled by `simple-proxy`.

## Suggestions

- Confirm whether "iframe kvms" means keeping the current device tabs and saved list without the proxy, or reducing the page to a fixed list of KVM URLs.
- Confirm whether multiple KVMs are required, since the request says "kvms".
- Remove `console-proxy.js`, `port-consoles.js`, proxy environment variables, published console ports, proxy tests and proxy docs.
