# Support Tickets

Tickets are grouped by category. For what to work on next, see [TICKET_PRIORITIES.md](./TICKET_PRIORITIES.md).

| Category                                      | IDs   | Covers                                               | Open | Closed |
| --------------------------------------------- | ----- | ---------------------------------------------------- | ---- | ------ |
| [UI_ISSUES](./UI_ISSUES/index.md)             | UI-\* | Visual design, layout, copy and accessibility        | 5    | 6      |
| [GAMEPLAY_ISSUES](./GAMEPLAY_ISSUES/index.md) | GP-\* | Rules, turn flow, and freezes or corrupted games     | 3    | 12     |
| [APP_ISSUES](./APP_ISSUES/index.md)           | AP-\* | Security, syncing, lobby backend, CI and maintenance | 3    | 8      |
| [STYLE_ISSUES](./STYLE_ISSUES/index.md)       | SI-\* | Code structure and style guide refactors             | 0    | 7      |

## Priority levels

- **Critical:** breaks or exposes a game.
- **High:** wrong results or a poor core experience.
- **Medium:** worth doing soon.
- **Low:** tidy-up.

## Adding a ticket

1. Create `<ID>-<short-name>.md` in the matching category, using the next free number and an existing ticket as the template.
2. Add it to that category's `index.md`.
3. Add it to `TICKET_PRIORITIES.md` and update the open count above.

## Closing a ticket

1. Tick its acceptance criteria and set **Issue Status** to Closed.
2. Tick it in the category's `index.md`.
3. Remove it from `TICKET_PRIORITIES.md` and update the counts above.
