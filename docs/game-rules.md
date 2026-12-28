# Game Rules

Decisions the code relies on, for rules that players see but no single card explains.

## Winning

The role cards set the goals:

| Role              | Card text                                                         | Wins when                                  |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Minister of Magic | Kill all the Death Eaters and the Werewolf!                       | Alive, and no Death Eater or Werewolf is   |
| Auror             | Protect the Minister! Kill all the Death Eaters and the Werewolf! | The Minister wins, even if the Auror died  |
| Death Eater       | Kill the Minister of Magic!                                       | The Minister dies, even if they died first |
| Werewolf          | Kill all other players!                                           | They are the last player alive             |

- When the Minister dies, the Death Eaters win unless a single Werewolf is the only player left.
- If everyone dies at once, the Minister is dead, so the Death Eaters win.
- In games with two Werewolves, only the last one standing can win as a Werewolf.
- Garroting Gas and Dementors count as one moment: every target answers before a winner is declared.
- A game without a Minister, such as a solo test game, never ends by itself.

The rules live in `utils/gameplay/outcome.ts`. A finished game shows every role and accepts no more moves. "Play again" reopens the same waiting room with the same seats.

## Rounds

A round runs from the start of one of a player's turns to the start of their next. Harry Potter's power spares him once per round, so it is ready again when his own turn starts.

## Felix Felicis

The card says to remove it from the game after use, so it never reaches the discard pile. The Stupefy played with it is discarded. A player holding all three Deathly Hallows takes no damage from it.

## Absent players

A player counts as away 90 seconds after their browser last checked in. If the game is waiting for them, anyone else at the table can choose to continue without them. The server then:

- picks their first character option, if they had not chosen
- takes the hit, or declines the optional power
- ends their turn, discarding down to their hand limit

They keep their seat and can carry on as soon as they reconnect. A player who is connected but slow cannot be skipped.
