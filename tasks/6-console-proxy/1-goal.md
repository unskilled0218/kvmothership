# Goal

[Command](#command) · [Goal](#goal-1)

## Command

- Add a built-in reverse proxy so the per-device workflow is: create the device DNS record in Pi-hole, then add its URL to JetKVM Mothership. No per-device Nginx Proxy Manager configuration should be required.
- Document one-time wildcard DNS setup: point `*.kvm.lan` at Mothership. Keep device DNS records separate: for example, `rack-a.lan` points to the JetKVM itself.
- Give each saved instance a stable, distinct console hostname. For example, adding `http://rack-a.lan` should let Mothership embed it through `http://rack-a.kvm.lan:5009`. Update the route when the instance is edited and remove it when deleted.
- Forward HTTP requests and WebSocket connections only to the device mapped to that hostname. Reject unknown hosts and arbitrary target URLs. Keep device sessions isolated and allow framing only by the configured Mothership origin.
- Verify the complete flow with a real JetKVM: add the device, log in through the iframe, view live video, and confirm keyboard input reaches the intended device.

## Goal

Add a JetKVM by its Pi-hole address and open its isolated console without configuring Nginx Proxy Manager.
