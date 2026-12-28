import type { BoardViewState, GameCard, PlayerState } from "../../types";
import { cardIndex, getPrimaryCharacter } from "../core";
import { createResolutionEvent } from "../events";
import { hasHallowsProtection } from "../powers";
import { cycleCleanse } from "../turn-cycle";
import { applyDamage } from "./damage";
import { applyAdvancedDeaths } from "./death";
import {
  activePlayer,
  clearCurrentEvent,
  cloneDeckState,
  getPlayerById,
  type PushAlert,
  type RuleResult,
} from "./shared";

function displayName(player: PlayerState) {
  return getPrimaryCharacter(player)?.shortName || player.name;
}

/** The card says "Remove this card from the game after use", so only the Stupefy is discarded. */
function spendFelixCards(state: BoardViewState, shooter: PlayerState, cards: GameCard[]) {
  const deck = cloneDeckState(state);

  for (const selected of cards) {
    const index = cardIndex(shooter.hand, selected);
    const [spent] = index === -1 ? [] : shooter.hand.splice(index, 1);
    if (spent && spent.name !== "felix_felicis") deck.serveCard(spent);
  }
  state.deck = deck;
}

/** Two targets are hit once each and a single target twice. Holding all three Hallows is immunity. */
function hitFelixTargets(state: BoardViewState, shooter: PlayerState, targets: PlayerState[]) {
  const hits = targets.length === 1 ? 2 : 1;

  for (const target of targets.filter((entry) => !hasHallowsProtection(state, entry))) {
    for (let hit = 0; hit < hits; hit += 1) {
      applyDamage(state, target, 1, { attacker: shooter, source: "stupefy" });
    }
  }
}

function describeFelixShot(shooter: PlayerState, targets: PlayerState[]) {
  const names = targets.map(displayName).join(" and ");
  const verb = targets.length === 2 ? "were both" : "was";
  return createResolutionEvent(
    `${names} ${verb} shot by your Felix-fortified Stupefy.`,
    [shooter.id],
    `${names} ${verb} shot by ${displayName(shooter)}'s Felix-fortified Stupefy.`,
  );
}

function handleFelixChoice(
  state: BoardViewState,
  action: string,
  pushAlert: PushAlert,
): RuleResult {
  const shooter = activePlayer(state);
  if (!shooter) return { handled: false };

  if (action === "cancel") {
    clearCurrentEvent(state);
    state.turnCycle.phase = "selected";
    state.turnCycle.felix = [];
    return { handled: true };
  }

  if (action !== "shoot") return { handled: false };

  const targets = state.turnCycle.felix.flatMap((id) => getPlayerById(state, id) ?? []);
  if (targets.length === 0) {
    pushAlert("Choose at least one player before using Felix Felicis.", "warning");
    return { handled: true };
  }

  spendFelixCards(state, shooter, state.turnCycle.cards);
  clearCurrentEvent(state);
  state.events.push(describeFelixShot(shooter, targets));
  hitFelixTargets(state, shooter, targets);
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
  applyAdvancedDeaths(state);
  return { handled: true };
}

export { handleFelixChoice };
