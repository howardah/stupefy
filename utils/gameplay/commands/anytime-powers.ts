import type { BoardViewState, GameCard, PlayerState } from "../../types";
import { cardIndex, getPrimaryCharacter } from "../core";
import { createResolutionEvent } from "../events";
import {
  cloneDeckState,
  discardCards,
  ensureReactionState,
  maybeRewardHermione,
  resetTurnSelection,
} from "../rules/shared";
import { selectedHandCards, usesTurnSelection } from "../selection";

function clearSelection(state: BoardViewState, playerId: number) {
  if (usesTurnSelection(state, playerId)) {
    resetTurnSelection(state);
    return;
  }
  const selection = ensureReactionState(state, playerId);
  selection.cards = [];
  delete selection.action;
}

function healWithNeville(state: BoardViewState, player: PlayerState) {
  const character = getPrimaryCharacter(player)!;
  const deck = cloneDeckState(state);
  discardCards(player, deck, selectedHandCards(state, player.id));
  state.deck = deck;
  character.health = Math.min(character.health + 1, character.maxHealth);
  clearSelection(state, player.id);

  const name = character.shortName || player.name;
  state.events.push(
    createResolutionEvent(
      "You discarded two cards and regained one life point.",
      [player.id],
      `${name} discarded two cards and regained one life point.`,
    ),
  );
  maybeRewardHermione(state, player);
}

/** Molly picks who gets the Protego next, without touching another player's selection. */
function offerProtego(state: BoardViewState, player: PlayerState) {
  if (usesTurnSelection(state, player.id)) {
    state.turnCycle.phase = "selected";
    state.turnCycle.action = "molly_protego";
    return;
  }
  ensureReactionState(state, player.id).action = "molly_protego";
}

function isOfferingProtego(state: BoardViewState, player: PlayerState): boolean {
  return usesTurnSelection(state, player.id)
    ? state.turnCycle.phase === "selected" && state.turnCycle.action === "molly_protego"
    : state.turnCycle[`id${player.id}`]?.action === "molly_protego";
}

function giveProtego(state: BoardViewState, molly: PlayerState, target: PlayerState) {
  const [selected]: GameCard[] = selectedHandCards(state, molly.id);
  if (selected?.name !== "protego") return;

  const [gift] = molly.hand.splice(cardIndex(molly.hand, selected), 1);
  if (gift) target.hand.unshift(gift);
  clearSelection(state, molly.id);

  const from = getPrimaryCharacter(molly)?.shortName || molly.name;
  const to = getPrimaryCharacter(target)?.shortName || target.name;
  const message = `${from} gave a Protego card to ${to}.`;
  state.events.push(createResolutionEvent(message, [molly.id, target.id], message));
  maybeRewardHermione(state, molly);
}

export { giveProtego, healWithNeville, isOfferingProtego, offerProtego };
