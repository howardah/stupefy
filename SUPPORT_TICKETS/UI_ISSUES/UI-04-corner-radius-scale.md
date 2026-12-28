# UI-04: Reduce Corner Rounding and Define a Radius Scale

**Priority:** Medium | **Source:** Reported

## Files affected

| File                                       | Problem                                                                                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `assets/css/main.css`                      | Has colour variables but no radius tokens                                                           |
| `components/gameplay/*.vue`                | Panels use `1.6rem`, `1.75rem`, `1.8rem`, `2rem`; characters `1.35rem` and `1.4rem`; cards `0.5rem` |
| `components/*.vue`                         | Panels use `2rem`; inner items use `rounded-2xl` and `rounded-3xl`                                  |
| `pages/play.vue`, `pages/waiting-room.vue` | Loading panels use `2rem`                                                                           |

Replace nine ad hoc radii of up to 32px with a small shared scale.

---

## Current situation

- Panels are rounded to about 29-32px while buttons and inputs beside them are about 6px.
- Character cards are rounded to about 22px, which clips the printed frame. Playing cards use 8px, so the two card types do not match.

## Proposed fix

- Define tokens in `main.css`. Suggested start: card 6px, control 6px, inner item 8px, panel 12px.
- Replace every `rounded-[...]`, `rounded-2xl` and `rounded-3xl` in `components/` and `pages/`.
- Use the same radius for playing and character cards. Keep `rounded-full` for health pips only.

---

## Acceptance criteria

- [x] No arbitrary `rounded-[...]` values remain in `components/` or `pages/`.
- [x] Panels are at most 12px unless a different value is agreed.
- [x] Playing cards and character cards share one radius.

## Issue Status

Closed
