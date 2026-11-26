# Plan

[Implementation](#implementation)

## Implementation

1. Share the image, mount and application identity between Compose services. Gate application startup on a successful one-shot initializer.
2. Repair ownership and owner permissions of `/data`, the database and its SQLite sidecars. Preserve all content. Keep the image and server non-root by default.
3. Test fresh root-owned storage, a restricted existing database and a non-default identity. Document deployment and failure recovery, and align release metadata.
4. Use descriptor-based changes on known paths, refuse links and unexpected file types, and verify the service dependency blocks startup on refusal.
