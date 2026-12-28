import type { BoardViewState, GameState } from "../types";
import { isResolutionEvent } from "./events";

/** Browsers slow hidden tabs to one check a minute, so anything shorter would flag them as away. */
const AWAY_AFTER_MS = 90_000;

/** Players whose browser has stopped checking in. Someone never seen counts from the last move. */
function getAwayPlayers(state: GameState, now = Date.now()): number[] {
  return state.players
    .map((player) => player.id)
    .filter((id) => now - (state.lastSeen?.[id] ?? state.last_updated ?? 0) > AWAY_AFTER_MS);
}

/** The players the game cannot continue without right now. */
function getAwaitedPlayers(
  state: Pick<BoardViewState, "events" | "outcome" | "players" | "turn">,
): number[] {
  if (state.outcome) return [];

  const choosing = state.players.filter((player) => Array.isArray(player.character));
  if (choosing.length > 0) return choosing.map((player) => player.id);

  const prompt = state.events.find((event) => !isResolutionEvent(event));
  return prompt ? prompt.target.map(Number) : [state.turn];
}

export { AWAY_AFTER_MS, getAwaitedPlayers, getAwayPlayers };
