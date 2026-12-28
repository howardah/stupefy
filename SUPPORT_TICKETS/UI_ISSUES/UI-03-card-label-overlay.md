# UI-03: Remove the Black Label Fade from Cards

**Priority:** High | **Source:** Reported

## Files affected

| File                                            | Problem                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| `components/gameplay/GameplayCard.vue`          | Gradient label over the art; prints the raw `card.name` (lines 66-78) |
| `components/gameplay/GameplayCharacter.vue`     | Same gradient over in-play characters (lines 46-53)                   |
| `components/gameplay/GameplayCharacterCard.vue` | Same gradient over character choices (lines 24-31)                    |

Drop the gradient label, which hides rules text and shows raw IDs, and crop the art's black border.

---

## Current situation

- The art already prints the card's title and rules, so the label repeats the title and covers the rules text.
- The label shows internal IDs: `resurrection_stone`, `diagon_alley`. `weasleys_wizard_weezes` is cut off.
- House is a bare letter ("S", "G").
- The source images (274x374) have a thick black border baked in, which makes every card look heavy.
- The "Draw pile" and "Discard" pills also cover the card title.

## Proposed fix

- Remove the gradient and the tint layer. Let the art carry the title.
- House is not printed on the card face but matters for Azkaban, Fiendfyre and hiding, so show it as a small crest or corner chip.
- Crop the black border by scaling the image inside the frame.
- Move pile labels above or below the pile.
- Add a larger preview on hover, focus or tap so rules text is readable.
- Use a display-name helper wherever a name is shown as text.

---

## Acceptance criteria

- [x] No gradient covers card art, and rules text is not obscured.
- [x] No underscore-separated ID is visible to players.
- [x] House is still visible on every face-up card.
- [x] The baked-in black border is not visible.
- [x] Players can enlarge any face-up card to read it.

## Issue Status

Closed
