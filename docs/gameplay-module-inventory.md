# Gameplay Module Inventory

This inventory groups the original React gameplay code into migration units for the Vue/Nuxt port. The `.recovered-react/` files it names are kept out of the repository.

## Board Container

- `.recovered-react/components/board.jsx`
- Responsibilities:
  - room socket lifecycle
  - board-local UI state
  - click routing
  - turn progression
  - event emission

## Presentational Components

- `.recovered-react/components/player.jsx`
- `.recovered-react/components/card.jsx`
- `.recovered-react/components/character.jsx`
- `.recovered-react/components/character-card.jsx`
- `.recovered-react/components/card-deck.jsx`
- `.recovered-react/components/table.jsx`
- `.recovered-react/components/sidebar.jsx`
- `.recovered-react/components/alert.jsx`
- `.recovered-react/components/action.jsx`
- `.recovered-react/components/choose-character.jsx`

## Turn-Cycle Helpers

- `.recovered-react/components/utils/setup-cycle.js`
- `.recovered-react/components/utils/cycle-cleanse.js`
- `.recovered-react/components/utils/cycle-beginning.js`
- `.recovered-react/components/utils/end-turn.js`
- `.recovered-react/components/utils/turn-tools.js`
- `.recovered-react/components/utils/turn-tools/count-cards.js`
- `.recovered-react/components/utils/turn-tools/discard-selected.js`

Ported into:

- `utils/gameplay/core.ts`
- `utils/gameplay/turn-cycle.ts`
- `utils/gameplay/bootstrap.ts`

## Targeting Helpers

- `.recovered-react/components/utils/get-targets.js`
- `.recovered-react/components/utils/card-targets.js`

Ported into:

- `utils/gameplay/targeting.ts`

## Event / Popup Helpers

- `.recovered-react/components/utils/tools.js`
- `.recovered-react/components/utils/resolve-event.jsx`
- `.recovered-react/components/utils/character-events.jsx`

Ported into:

- `utils/gameplay/events.ts`

## Card Rule Handlers

- `.recovered-react/components/card-rules/*.js`
- `.recovered-react/components/card-rules/spells/*.js`

These remain unported and are the Phase 6 / Phase 8 input set.

## Commands and Player Views

- `utils/gameplay/commands/`: every move a player can make. `parse.ts` checks the shape of untrusted input, `apply.ts` runs a command against the full game state, and each handler checks turn, phase and targets itself.
- `utils/gameplay/player-view.ts`: the only shape of a game that may leave the server. New state fields stay private until they are listed there.
- `utils/gameplay/power-actions.ts`: which character powers are available, shared by the board and the server.
- `utils/gameplay/status.ts`: the line that tells a player what is happening and what they can do.
- `utils/gameplay/selection.ts`: which cards a player has picked. Everyone but the active player has a private selection, and all of them are cleared when an attack starts or ends.
- `utils/gameplay/outcome.ts`: who has won, and closing the game when somebody has.
- `utils/gameplay/log.ts`: moves results out of the prompt queue and into the game log, so they never block anyone.
- `utils/gameplay/absence.ts`: who the game is waiting for and who has disconnected. `commands/skip-absent.ts` answers for them.

The browser sends a command to `server/routes/database/players/command.post.ts` and draws the view it gets back. It never applies rules itself. Cards in other hands are placeholders, so moves against them name a position instead of a card id.

## Board Layout

`GameplayBoard.vue` scrolls the opponents, table and the player's own cards above `GameplayDock.vue`, which holds the status or prompt, both piles, the hand and End turn. The dock has its own space, so prompts never cover cards. `.stu-table` in `assets/css/main.css` sets this up.

## Composable Targets

- `composables/gameplay/useRoomState.ts`
- `composables/gameplay/useBoardController.ts`: what this player can do, and their clicks as commands.
- `composables/gameplay/useFocusRecovery.ts`: keeps keyboard focus on the board when a button disappears.
- `composables/gameplay/useRealtimeRoom.ts`

These are the intended state boundaries for the board port. They currently provide typed derived state and placeholders without migrating the board UI itself.
