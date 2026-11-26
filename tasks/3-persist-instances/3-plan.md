# Plan

[Implementation](#implementation)

## Implementation

1. Use the accepted SQLite suggestion. Store stable IDs, names and entered addresses in a configurable file. Use Node’s built-in SQLite driver and document its runtime requirement.
2. Expose same-origin list, create, update and delete operations. Share address validation with the browser and bind SQL parameters.
3. Restore tabs in creation order. Update the UI only after successful writes and keep failed edits available for retry.
4. Verify CRUD across process restarts and page reloads. Document database location, shared-list behavior and durable container storage.
5. Point browser tests at an isolated API/database, block submissions while a write is pending, and show an explicit recovery message when initial loading fails.
