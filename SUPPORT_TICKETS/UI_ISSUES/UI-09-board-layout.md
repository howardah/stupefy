# UI-09: Rework the Board Layout So Your Hand Stays in View

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                      | Problem                                                 |
| ----------------------------------------- | ------------------------------------------------------- |
| `components/gameplay/GameplayBoard.vue`   | Stacks sidebar, deck, table and every player vertically |
| `components/gameplay/GameplaySidebar.vue` | Takes about 325px above the board                       |
| `components/gameplay/GameplayAction.vue`  | Fixed prompt covers the lower part of the board         |

The hand sits far below the fold, so most turns need scrolling, especially on phones.

---

## Current situation

- At 375x812 the page is 3107px tall in a two-player game, and your hand starts at 1897px.
- At 1280x900 your hand is also off screen on load.
- An attack prompt asks you to pick a Protego from a hand you may need to scroll to, while the prompt covers the bottom of the screen.

## Proposed fix

- Dock the viewer's hand and End turn at the bottom of the viewport.
- Show opponents as compact panels: character, health, tableau and hand count.
- Collapse turn order into the opponent row.
- Prototype this before building; it interacts with UI-02, UI-03 and UI-07.

---

## Acceptance criteria

- [x] Hand, draw pile and End turn are visible together at 1280x900.
- [x] Your hand is reachable without scrolling at 375x812.
- [x] Prompts never cover the cards needed to answer them.

## Issue Status

Closed
