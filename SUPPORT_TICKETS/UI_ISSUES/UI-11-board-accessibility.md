# UI-11: Make the Board Usable by Keyboard and Screen Reader

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                              | Problem                                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `components/gameplay/GameplayChooseCharacter.vue` | Full-screen overlay with no dialog role or focus handling                             |
| `components/gameplay/GameplayAction.vue`          | Dialog has no accessible name; the close button is icon-only (lines 24-43)            |
| `components/gameplay/GameplayCard.vue`            | Art is a CSS background with no text alternative; unusable cards are disabled buttons |
| `components/gameplay/GameplayPlayer.vue`          | Apparate target is a clickable `div` (lines 129-140)                                  |

Dialogs, card buttons and Apparate targets lack the semantics needed without a mouse.

---

## Current situation

- This carries forward the open board items from `docs/ui-audit-2026-03-12.md`.
- Once UI-03 removes the visible label, cards will have no accessible name at all, so do this with or right after UI-03.
- A disabled End turn button looks almost the same as an enabled one (75% opacity).
- Amber text on pale amber looks low-contrast; measure it.

## Proposed fix

- Use the Nuxt UI modal for character selection, with focus trapping.
- Give each card an accessible name with display name, house and selected state.
- Turn the Apparate target into a button.
- Give disabled buttons a distinct style and fix any contrast below WCAG AA.

---

## Acceptance criteria

- [x] A full turn can be played by keyboard alone.
- [x] Every card, dialog and icon button has an accessible name.
- [x] Text contrast meets WCAG AA.
- [x] Enabled and disabled End turn are clearly different.

## Issue Status

Closed
