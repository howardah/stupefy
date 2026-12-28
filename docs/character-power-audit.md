# Character Power Audit

Every character power now works as printed. [character-card-status.md](./character-card-status.md) describes each one, and [game-rules.md](./game-rules.md) records how unclear wording was read.

| Where                                       | What it holds                                                 |
| ------------------------------------------- | ------------------------------------------------------------- |
| `utils/gameplay/powers.ts`                  | Who has a power, and passive effects                          |
| `utils/gameplay/power-actions.ts`           | Powers offered as buttons, shared by the board and the server |
| `utils/gameplay/commands/anytime-powers.ts` | Neville and Molly, who may act between turns                  |
| `utils/gameplay/rules/gained-powers.ts`     | Powers borrowed through Tonks or the Resurrection Stone       |
| `utils/gameplay/rules/reactions.ts`         | Powers used while defending                                   |
| `utils/gameplay/rules/death.ts`             | Powers triggered by a death                                   |
| `utils/gameplay/rules/character-*.test.ts`  | A test per power, quoting the card                            |
