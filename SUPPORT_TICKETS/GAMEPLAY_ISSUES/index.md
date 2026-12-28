# Gameplay Issues

Rules, turn flow and anything that can freeze or corrupt a game.

Critical: breaks or exposes a game. High: wrong results or a poor core experience. Medium: worth doing soon. Low: tidy-up.

| Done | ID    | Priority | Writeup                                                                | Summary                                                                                                 |
| ---- | ----- | -------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [x]  | GP-01 | Critical | [GP-01-dismissable-prompts.md](./GP-01-dismissable-prompts.md)         | Closing an attack or Azkaban prompt cancels it and freezes the game for everyone.                       |
| [x]  | GP-02 | Critical | [GP-02-power-stupefy-response.md](./GP-02-power-stupefy-response.md)   | Targets of these powers cannot take the hit or block, so the game freezes.                              |
| [x]  | GP-03 | Critical | [GP-03-discard-pile-phases.md](./GP-03-discard-pile-phases.md)         | Fred & George get stuck every turn, and tableau cards can never be discarded.                           |
| [x]  | GP-04 | Critical | [GP-04-death-interruption-flow.md](./GP-04-death-interruption-flow.md) | Lily's and Molly's powers leave the old attack open, so victims are hit twice or the dead must respond. |
| [x]  | GP-05 | Critical | [GP-05-dead-player-state.md](./GP-05-dead-player-state.md)             | If everyone dies the browser hangs; dead players also keep their turn and can be healed.                |
| [x]  | GP-06 | High     | [GP-06-felix-no-damage.md](./GP-06-felix-no-damage.md)                 | Felix announces a hit but nobody loses health.                                                          |
| [x]  | GP-07 | High     | [GP-07-harry-immortal.md](./GP-07-harry-immortal.md)                   | Harry's "already saved" marker is lost on every save, so his power triggers forever.                    |
| [x]  | GP-08 | High     | [GP-08-biased-shuffles.md](./GP-08-biased-shuffles.md)                 | In two-player games the person who joins is always the Minister.                                        |
| [x]  | GP-09 | High     | [GP-09-no-target-soft-locks.md](./GP-09-no-target-soft-locks.md)       | Dementors or the Resurrection Stone can start an effect nobody can finish.                              |
| [x]  | GP-10 | High     | [GP-10-card-conservation.md](./GP-10-card-conservation.md)             | Butterbeer at full health destroys the card, and Draco's power duplicates one.                          |
| [x]  | GP-11 | High     | [GP-11-win-conditions.md](./GP-11-win-conditions.md)                   | Games never end: there is no win check, role reveal or summary.                                         |
| [x]  | GP-12 | High     | [GP-12-waiting-overlay.md](./GP-12-waiting-overlay.md)                 | One absent player can freeze everyone, and even Leave table is covered.                                 |
| [x]  | GP-13 | Medium   | [GP-13-player-count-limits.md](./GP-13-player-count-limits.md)         | Games can start with 1 or 10+ players, who then get no roles.                                           |
| [ ]  | GP-14 | Low      | [GP-14-reaction-state-cleanup.md](./GP-14-reaction-state-cleanup.md)   | Selected defence cards carry over, and mass-attack summaries never appear.                              |
| [x]  | GP-15 | Medium   | [GP-15-missing-powers.md](./GP-15-missing-powers.md)                   | Mad-Eye, Holly Wand and House Ghosts do nothing, and several powers are limited.                        |
