import type {
  BoardViewState,
  GameCard,
  PlayerState,
  TurnCyclePhase,
  TurnCyclePlayerKey,
} from "../types";
import { isAlive, playerIndex } from "./core";
import { hasPower } from "./powers";

type SelectionState = Pick<BoardViewState, "deadPlayers" | "players" | "turn" | "turnCycle">;

/** Before the game starts and while a death is being settled, nobody may slip a power in. */
const CLOSED_PHASES = ["death", "unset"];

/** The active player selects for their turn. Everyone else, and any attack, uses a private one. */
function usesTurnSelection({ turn, turnCycle }: SelectionState, playerId: number): boolean {
  return turn === playerId && turnCycle.phase !== "attack";
}

function isTurnSelection(state: SelectionState, playerId: number): boolean {
  return usesTurnSelection(state, playerId) && state.turnCycle.phase === "selected";
}

/** Neville's and Molly's cards set no moment for their powers, so they work between turns too. */
function canUseAnytimePower(state: SelectionState, player: PlayerState): boolean {
  return (
    (hasPower(player, "molly_weasley") || hasPower(player, "neville_longbottom")) &&
    isAlive(player, state.deadPlayers) &&
    !CLOSED_PHASES.includes(state.turnCycle.phase) &&
    !usesTurnSelection(state, player.id)
  );
}

/** The hand cards a player has picked and still holds. */
function selectedHandCards(state: SelectionState, playerId: number): GameCard[] {
  const player = state.players[playerIndex(state.players, playerId)];
  const picked = usesTurnSelection(state, playerId)
    ? isTurnSelection(state, playerId)
      ? state.turnCycle.cards
      : []
    : (state.turnCycle[`id${playerId}`]?.cards ?? []);
  return picked.filter((card) => player?.hand.some((held) => held.id === card.id));
}

/** Drops picked cards that have since been stolen or discarded. */
function pruneSelections(state: SelectionState) {
  for (const player of state.players) {
    const selection = state.turnCycle[`id${player.id}`];
    if (!selection) continue;
    selection.cards = selection.cards.filter((card) =>
      player.hand.some((held) => held.id === card.id),
    );
    if (selection.cards.length === 0) delete selection.action;
  }
}

/**
 * Forgets everyone's picked cards and answers when an attack starts or is over, so none count
 * towards the next one. A death prompt can interrupt an attack, which then carries on.
 */
function clearReactionsBetweenAttacks(
  { turnCycle }: SelectionState,
  previousPhase: TurnCyclePhase,
) {
  const { phase } = turnCycle;
  const isInAttack = (value: TurnCyclePhase) => value === "attack" || value === "death";
  if (isInAttack(previousPhase) === isInAttack(phase)) return;

  for (const key of Object.keys(turnCycle)) {
    if (isPlayerKey(key)) delete turnCycle[key];
  }
}

function isPlayerKey(key: string): key is TurnCyclePlayerKey {
  return /^id\d+$/.test(key);
}

export {
  canUseAnytimePower,
  clearReactionsBetweenAttacks,
  pruneSelections,
  selectedHandCards,
  usesTurnSelection,
};
