# UI-01: Show the Card Back on the Draw Pile

**Priority:** High | **Source:** Reported

## Files affected

| File                                       | Problem                                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `components/gameplay/GameplayCard.vue`     | `backgroundStyle` returns `{}` when `concealed` is true, so no art is drawn (lines 39-42) |
| `components/gameplay/GameplayCardDeck.vue` | Draw pile passes `concealed`, so it shows a blank box labelled "Hidden card"              |

Render card-back art on the draw pile and every concealed card instead of a blank box.

---

## Current situation

- The draw pile renders as an empty cream box with a "Hidden card" fade.
- Opponents' hands use the same path, so they look identical when "Hide hands" is on.
- Card-back art already exists and is unused: `public/images/stupefy/back1.jpg`, `back2.jpg`, `back3.jpg`.

## Proposed fix

- Use one card-back image for every concealed, non-empty card.
- Drop the "Hidden card" text; keep it as accessible text only.
- When the draw pile is truly empty, show the empty-slot treatment from UI-02.

---

## Acceptance criteria

- [x] The draw pile shows card-back art while it has cards.
- [x] Concealed hand cards show the same art.
- [x] No card name or file name of a concealed card reaches the DOM.
- [x] An empty draw pile is visibly different from a full one.

## Issue Status

Closed
