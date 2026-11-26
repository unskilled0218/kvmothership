# JetKVM tabs

[Review](#review) · [Flow and states](#flow-and-states) · [Layout and accessibility](#layout-and-accessibility)

## Review

Status: Draft v1. The visual direction is agreed; the five boards await approval. Editable source: `jetkvm-mothership` → `JetKVM tabs · v1`, page ID `43289d42-2571-80a6-8009-011b364d6063`.

- Desktop, 1200 × 720: [Empty](design/desktop-empty.svg), [Add instance](design/desktop-add.svg), [Selected console](design/desktop-console.svg).
- Mobile, 390 × 844: [Selected console](design/mobile-console.svg), [Invalid address](design/mobile-invalid.svg).

## Flow and states

An operator chooses **Add instance**, enters a custom name and IP address, then submits. Select the newly named tab and show its device in the iframe. This confirms creation without claiming the device is online. The remote login prompt illustrates device content only.

Keep Add disabled until both values are valid. Show an inline error after leaving an invalid field. Cancel discards the draft. When switching devices, identify the destination while loading. If the frame stays blank, offer “Open device directly”; do not infer network failure from an iframe event. These transient and recovery states reuse the console area rather than separate screens.

## Layout and accessibility

Reuse a 56 px tab strip, device tabs, labeled fields, 44 px buttons and one modal. Use a system sans serif, 15–16 px body and 24 px dialog heading. Use 24 px dialog padding; cap width at 440 px with at least 16 px side margins on phones. Scroll tabs horizontally and keep Add fixed at the right. Give the iframe the remaining height.

Use charcoal `#202A35` for navigation, pale text `#F3F6F9`, and `#75B8FF` for the active underline and keyboard focus ring. Indicate selection with weight and shape as well as color. Target WCAG AA contrast: 4.5:1 for normal text and 3:1 for control boundaries and focus indicators.

Arrow keys move tab focus; Enter or Space selects. Title the iframe with the device name. Focus the name field on dialog entry, contain focus, and associate errors with their fields. Escape returns focus to Add; success focuses the new tab. Keyboard behavior, screen reader output and contrast have not been tested. Open review question: are these boards ready for planning?
