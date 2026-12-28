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
- A game without a Minister never ends by itself. The app always deals one.

The rules live in `utils/gameplay/outcome.ts`. A finished game shows every role and accepts no more moves. "Play again" reopens the same waiting room with the same seats.

## Rounds

A round runs from the start of one of a player's turns to the start of their next. Harry Potter's power spares him once per round, so it is ready again when his own turn starts.

## Players

A game takes 2 to 9 players. The limits live in `utils/room-limits.ts`.

## Reading the cards

Where a card leaves room for doubt, the game does this:

- **Gray cards (Minerva):** cards with a gray border, so spells but not wands and other purple cards.
- **At any point (Neville, Molly):** also on other players' turns and while under attack, but not while a death is being settled.
- **Voldemort:** heals two and gains two more life points per death, up to the seven wands on his card, or eight as Minister.
- **"All the cards of that player" (Umbridge, Molly's heir):** the hand and the cards in front of them.
- **Draco:** takes a card after any hit from another player, not only Stupefy.
- **Bellatrix:** two Protego cards are needed against her Stupefy only. One stops her Garroting Gas.
- **Holly Wand:** saves the last life point from a Stupefy cast by the Yew Wand's holder.
- **Dumbledore:** on his turn, cards in front of others do nothing, including the Deathly Hallows, Holly Wand and Vanishing Cabinet.
- **Resurrection Stone:** taking a discard replaces a draw. Borrowing a dead player's power does not, and it lasts until the holder's next turn.
- **Tonks and Mad-Eye:** Mad-Eye sees Death Eaters only. Tonks cannot copy him.
- **Dead players:** have no further part in the game. No card mentions a ghost ability.

## Cards in play

Stupefy, Wizard's Duel, Garroting Gas, Dementors, Diagon Alley and Fiendfyre lie on the table until everyone has answered them, and only then go to the discard pile. They are kept in `inPlay`, apart from the cards players may pick from the table.

## Felix Felicis

The card says to remove it from the game after use, so it never reaches the discard pile. The Stupefy played with it is discarded. A player holding all three Deathly Hallows takes no damage from it.

## Absent players

A player counts as away 90 seconds after their browser last checked in. If the game is waiting for them, anyone else at the table can choose to continue without them. The server then:

- picks their first character option, if they had not chosen
- takes the hit, or declines the optional power
- ends their turn, discarding down to their hand limit

They keep their seat and can carry on as soon as they reconnect. A player who is connected but slow cannot be skipped.
