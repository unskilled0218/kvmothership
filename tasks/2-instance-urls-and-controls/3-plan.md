# Plan

[Scope](#scope) · [Implementation](#implementation)

## Scope

Implement the approved four boards for session-only instance management.

## Implementation

1. Extend `deviceUrl` to accept explicit HTTP(S) URLs without changing bare IP handling. Test destinations with ports and paths and reject unsupported schemes.
2. Reuse the Add form for Edit. Retain the entered address for editing and use one resolved destination for both the frame and direct link. Update a renamed console without reloading it.
3. Add responsive toolbar controls and a named removal confirmation. Restore focus on cancellation; select the adjacent tab after removal or return to the empty state.
4. Exercise add, edit, validation, keyboard use and removal at both approved viewport sizes. Update the README, console guide and package version.
5. Allocate tab IDs independently of count. Test document continuity after renaming, next/previous selection on removal, unique IDs after re-adding, and focus after removing the last instance.
