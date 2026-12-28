# UI Issues

Visual design, layout, copy and accessibility.

Critical: breaks or exposes a game. High: wrong results or a poor core experience. Medium: worth doing soon. Low: tidy-up.

| Done | ID    | Priority | Writeup                                                                      | Summary                                                                                             |
| ---- | ----- | -------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [x]  | UI-01 | High     | [UI-01-draw-pile-card-back.md](./UI-01-draw-pile-card-back.md)               | Render card-back art on the draw pile and every concealed card instead of a blank box.              |
| [x]  | UI-02 | High     | [UI-02-empty-slot-design.md](./UI-02-empty-slot-design.md)                   | Replace the fake "Empty slot" cards with a quiet drop target that only stands out when usable.      |
| [x]  | UI-03 | High     | [UI-03-card-label-overlay.md](./UI-03-card-label-overlay.md)                 | Drop the gradient label, which hides rules text and shows raw IDs, and crop the art's black border. |
| [x]  | UI-04 | Medium   | [UI-04-corner-radius-scale.md](./UI-04-corner-radius-scale.md)               | Replace nine ad hoc radii of up to 32px with a small shared scale.                                  |
| [x]  | UI-05 | High     | [UI-05-character-selection-dialog.md](./UI-05-character-selection-dialog.md) | Make the character choices large enough to read and close the gaps between them.                    |
| [x]  | UI-06 | High     | [UI-06-board-notices.md](./UI-06-board-notices.md)                           | Board notices render as a 30px-wide strip, cannot be closed, and duplicate the toast.               |
| [x]  | UI-07 | Medium   | [UI-07-debug-copy.md](./UI-07-debug-copy.md)                                 | Remove internal IDs, phases and migration messages, and tell players what to do next.               |
| [x]  | UI-08 | Medium   | [UI-08-pending-character-state.md](./UI-08-pending-character-state.md)       | Players who have not chosen yet are shown as their first option, with health and all.               |
| [x]  | UI-09 | Medium   | [UI-09-board-layout.md](./UI-09-board-layout.md)                             | The hand sits far below the fold, so most turns need scrolling, especially on phones.               |
| [x]  | UI-10 | Low      | [UI-10-lobby-forms.md](./UI-10-lobby-forms.md)                               | Enter does not submit, inputs are narrow and cut off, and pages have no title.                      |
| [x]  | UI-11 | Medium   | [UI-11-board-accessibility.md](./UI-11-board-accessibility.md)               | Dialogs, card buttons and Apparate targets lack the semantics needed without a mouse.               |
