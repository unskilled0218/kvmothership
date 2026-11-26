# Plan

[Implementation](#implementation)

## Implementation

Publish one fixed port range in Compose, assign stable slots in SQLite, and route HTTP and WebSockets through the existing proxy. Bind cookie credentials to the device. Document setup and test persistence, isolation, live video and keyboard feedback.

Never reuse retired browser origins for another device. Rotate the slot when the upstream origin changes. Reject mismatched listener/Host pairs and report port exhaustion before saving changes.
