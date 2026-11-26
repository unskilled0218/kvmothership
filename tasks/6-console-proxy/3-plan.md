# Plan

[Implementation](#implementation)

## Implementation

1. Configure the exact dashboard origin and console DNS suffix. Give each database ID a stable hostname. Resolve every console request against the current saved record.
2. Forward HTTP and WebSocket traffic to the saved device only. Limit upstream connections to private LAN addresses. Scope response cookies to the console host and framing to the dashboard.
3. Embed the generated console URL. Keep the entered URL as a direct fallback. Document wildcard DNS, browser and server prerequisites, and that WebRTC media still needs device connectivity.
4. Test HTTP, upgrade, editing, deletion and denied routes with a disposable upstream. Verify real-device rendering and report any hardware checks that need operator input.
5. Pin the connection to a validated private IP, enforce host and origin boundaries for dashboard writes and upgrades, and disconnect live upstreams on address changes and deletion.
