import type { BoardViewState, GameOutcome, GameState, Role } from "../types";
import { cycleCleanse } from "./turn-cycle";

const MASS_ATTACKS = ["dementors", "garroting_gas"];

/**
 * The win rules printed on the role cards (see docs/game-rules.md). Returns null while undecided,
 * and always for games without a Minister, such as a solo test game.
 */
function getGameOutcome({
  deadPlayers = [],
  players,
}: Pick<GameState, "deadPlayers" | "players">): GameOutcome | null {
  if (!players.some((player) => player.role === "minister")) return null;

  const idsOf = (...roles: Role[]) =>
    players.filter((player) => player.role && roles.includes(player.role)).map(({ id }) => id);
  const living = players.filter((player) => !deadPlayers.includes(player.id));

  if (living.some((player) => player.role === "minister")) {
    const hasEnemy = living.some(
      (player) => player.role === "death eater" || player.role === "werewolf",
    );
    return hasEnemy ? null : { side: "ministry", winners: idsOf("minister", "auror") };
  }

  if (living.length === 1 && living[0]!.role === "werewolf") {
    return { side: "werewolf", winners: [living[0]!.id] };
  }
  return { side: "death eaters", winners: idsOf("death eater") };
}

/** A mass attack is one moment, so everyone answers it before a winner is declared. */
function isStillResolving(state: BoardViewState) {
  return (
    state.turnCycle.phase === "death" ||
    state.events.some((event) => MASS_ATTACKS.includes(event.cardType ?? ""))
  );
}

/** Closes the game once a side has won: open prompts are dropped and nobody can act. */
function finishDecidedGame(state: BoardViewState) {
  if (state.outcome || isStillResolving(state)) return;

  const outcome = getGameOutcome(state);
  if (!outcome) return;

  state.outcome = outcome;
  state.events = [];
  state.turnCycle = {
    ...cycleCleanse(state.turnCycle, state.players, state.turn),
    phase: "unset",
  };
}

export { finishDecidedGame, getGameOutcome };
