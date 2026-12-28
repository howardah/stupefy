# UI-05: Enlarge and Tighten the Character Selection Dialog

**Priority:** High | **Source:** Reported

## Files affected

| File                                              | Problem                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| `components/gameplay/GameplayCharacterCard.vue`   | Fixed at `h-48 w-32` (128x192px) (line 16)                          |
| `components/gameplay/GameplayChooseCharacter.vue` | Three equal grid columns across a `max-w-5xl` dialog (lines 30, 43) |

Make the character choices large enough to read and close the gaps between them.

---

## Current situation

- In a 1280px window, 128px cards sit in 330px columns, leaving about 200px of empty space between them.
- Cards are left-aligned in their columns, so the row looks off-centre.
- The character's power is printed on the card but is too small to read and half hidden by the fade, so players choose blind.

## Proposed fix

- Size cards to fill the dialog: roughly 260-300px wide on desktop, keeping the 274:374 ratio.
- Centre the row with a 16-24px gap, and shrink the dialog to fit it.
- On phones, use a horizontal snap row or a single column that scrolls inside the dialog.
- Remove the overlay as part of UI-03. The source art is only 274px wide, so sharp rendering on high-density screens may need larger exports.

---

## Acceptance criteria

- [x] The power text is readable at 1280x900 without zooming.
- [x] Gaps between cards are 24px or less and the row is centred.
- [x] All three choices are reachable at 375x812.

## Issue Status

Closed
