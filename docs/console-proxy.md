# Built-in console proxy

[One-time setup](#one-time-setup) · [Add a device](#add-a-device) · [Troubleshooting](#troubleshooting)

## One-time setup

Point the dashboard DNS record (for example `dev.lan`) and the wildcard `*.kvm.lan` at the Mothership server. A dnsmasq-compatible Pi-hole rule such as `address=/kvm.lan/192.168.0.10` maps the console zone to Mothership; replace the IP with your server’s address. Apply the rule using your Pi-hole version’s custom dnsmasq settings. Verify a generated name such as `device-1.kvm.lan` resolves from the browser machine.

Compose defaults to `MOTHERSHIP_ORIGIN=http://dev.lan:5009` and `CONSOLE_DOMAIN=kvm.lan`. Set these in `.env` if your names or port differ. Access the dashboard at that exact origin. The container must use a resolver that knows your device records. For a standalone Node deployment set the same variables before `npm start`; without `MOTHERSHIP_ORIGIN` it retains direct iframe mode.

## Add a device

In Pi-hole, point `kvm-a.lan` at the physical JetKVM (for example `192.168.0.5`). In Mothership choose **Add instance** and enter `http://kvm-a.lan/`. The iframe opens on its own hostname, such as `device-1.kvm.lan:5009`. Numeric IDs keep names unique across renames and duplicate device labels. **Open device directly** still opens the original address. No Nginx Proxy Manager entry is needed.

The proxy forwards HTTP and WebSockets only to saved private LAN destinations. Use it on a trusted management network: anyone with dashboard access can manage devices. Use separate entries for separate physical devices, since browser sessions belong to the instance hostname. Removing an entry disables its route. WebRTC video and input still require browser-to-device connectivity.

## Troubleshooting

Unknown hosts return 404. Check wildcard DNS and make sure your dashboard URL matches `MOTHERSHIP_ORIGIN`. A 502 can indicate failed device DNS, unreachable HTTP or a TLS certificate the server does not trust. A 403 can indicate a non-private destination or unexpected origin. If iframe login cookies are blocked, use a common parent domain for the dashboard and console hosts. For HTTPS, terminate TLS for the dashboard and wildcard console hosts and forward their original Host headers and WebSocket upgrades.
