# Instance URLs and controls

[Review](#review) · [Operator flow](#operator-flow) · [Layout and accessibility](#layout-and-accessibility)

## Review

Status: Draft v1. The label “URL or IP address” is accepted. The four boards below await approval. No other questions remain.

Editable Penpot file: `jetkvm-mothership` (`a4387b0c-78f4-80f7-8009-011af1b189cd`), page `2-instance-urls-and-controls` (`43289d42-2571-80a6-8009-011ff68dd4c8`). SVG previews reflect the editable board layers.

- Desktop, 1200 × 720: [Console toolbar](design/desktop-console.svg) · [Edit instance](design/desktop-edit.svg).
- Mobile, 390 × 844: [Invalid address](design/mobile-invalid.svg) · [Confirm removal](design/mobile-remove.svg).

## Operator flow

Add opens a blank form; Edit opens the same form with the selected instance’s name and address. Accept full HTTP and HTTPS URLs, including ports and paths, or bare IPv4 and IPv6 addresses. Keep existing HTTP behavior for bare IPs. Show an inline error after leaving an invalid field and disable submission until both fields are valid.

After adding, select the new tab. After editing, keep the same tab selected. Use the saved destination for both the iframe and “Open device directly.” A name-only edit should not interrupt the console. During navigation, show the destination without claiming the device is online. Keep the direct link available even if embedding fails. These states reuse the console toolbar.

Remove asks for confirmation by device name. Cancel keeps the instance. Confirm removes only its Mothership entry and selects the next tab, or the previous tab if there is no next tab. Removing the last instance returns to the existing “No instances yet” screen.

## Layout and accessibility

Keep Edit and Remove in the selected device’s toolbar, outside the tab strip. On phones, place actions below the address, scroll tabs horizontally, and keep Add visible. Reuse the 440 px dialog with 24 px padding and 16 px minimum screen margins. Use system sans serif, 14–16 px labels and 24 px headings, 8 px action gaps and 44 px targets.

Use charcoal navigation (`#202A35`), pale text (`#F3F6F9`), blue actions (`#91C6FF`), pink errors (`#FFBDC5`) and a 3 px blue focus ring (`#75B8FF`). Include text with every error. Target WCAG AA contrast: 4.5:1 for normal text and 3:1 for focus and control boundaries.

Arrow keys move between tabs; Enter or Space selects. Tab reaches the direct link, Edit and Remove. Associate labels and errors with inputs. Focus the name field on add/edit and Cancel on removal. Keep focus inside each dialog; Escape cancels and restores focus to the opener. After saving or removing, focus the selected tab or Add when empty. Keyboard behavior, assistive technology and contrast have not been tested in these static previews.
