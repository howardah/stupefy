import type { BoardViewState, GameCard } from "../../types";
import { toTurnActionName } from "../../types";
import { cardIndex, cardsInclude } from "../core";
import { tableauProblems } from "../events";
import { hasPower } from "../powers";
import {
  cloneDeckState,
  discardCards,
  ensureReactionState,
  type PushAlert,
  viewerPlayer,
} from "../rules/shared";
import { usesTurnSelection } from "../selection";
import { cycleCleanse } from "../turn-cycle";

function toggleCard(cards: GameCard[], card: GameCard) {
  if (cardsInclude(cards, card)) {
    cards.splice(cardIndex(cards, card), 1);
  } else {
    cards.push(card);
  }
}

function actionForSelection(state: BoardViewState) {
  const { cards } = state.turnCycle;
  const [card] = cards;

  if (cards.length === 1 && card) {
    return hasPower(viewerPlayer(state), "ginny_weasley") && card.name === "protego"
      ? "stupefy"
      : toTurnActionName(card.name);
  }

  const isFelixShot =
    cards.length === 2 &&
    cards.some((entry) => entry.name === "stupefy") &&
    cards.some((entry) => entry.name === "felix_felicis");
  return isFelixShot ? "felix" : "discard";
}

function selectOwnHandCard(state: BoardViewState, card: GameCard): boolean {
  const { turnCycle } = state;

  if (!usesTurnSelection(state, state.playerId)) {
    const selection = ensureReactionState(state, state.playerId);
    toggleCard(selection.cards, card);
    delete selection.action;
    return true;
  }

  switch (turnCycle.phase) {
    case "initial":
    case "selected":
      if (turnCycle.phase === "initial") turnCycle.cards = [];
      toggleCard(turnCycle.cards, card);
      if (turnCycle.cards.length === 0) {
        state.turnCycle = cycleCleanse(turnCycle, state.players, state.turn);
        return true;
      }
      turnCycle.phase = "selected";
      turnCycle.action = actionForSelection(state);
      return true;
    case "stuck-in-azkaban":
    case "selected-stuck-in-azkaban":
      if (turnCycle.phase === "stuck-in-azkaban") turnCycle.cards = [];
      toggleCard(turnCycle.cards, card);
      turnCycle.phase =
        turnCycle.cards.length === 0 ? "stuck-in-azkaban" : "selected-stuck-in-azkaban";
      turnCycle.action = "discard";
      return true;
    case "fred-george-discard":
      turnCycle.cards = cardsInclude(turnCycle.cards, card) ? [] : [card];
      return true;
    default:
      return false;
  }
}

function selectOwnTableauCard(state: BoardViewState, card: GameCard): boolean {
  const { turnCycle } = state;
  const isSelecting =
    turnCycle.phase === "selected-tableau" || turnCycle.phase === "ressurection_stone";

  if (turnCycle.phase !== "initial" && !isSelecting) {
    return false;
  }

  if (turnCycle.phase === "initial") turnCycle.cards = [];
  toggleCard(turnCycle.cards, card);

  if (turnCycle.cards.length === 0) {
    state.turnCycle = cycleCleanse(turnCycle, state.players, state.turn);
    return true;
  }

  const canUseStone =
    turnCycle.cards.length === 1 &&
    turnCycle.cards[0]?.name === "resurrection_stone" &&
    !turnCycle.used.includes("ressurection_stone");
  turnCycle.phase = canUseStone ? "ressurection_stone" : "selected-tableau";
  turnCycle.action = canUseStone ? "ressurection_stone" : "discard";
  return true;
}

function discardSelectedCards(state: BoardViewState, pushAlert: PushAlert): boolean {
  const player = viewerPlayer(state);
  if (!player) return false;

  if (state.turnCycle.cards.length === 0) {
    pushAlert("Select at least one card before discarding.", "info");
    return false;
  }

  const deck = cloneDeckState(state);
  const isStuck = state.turnCycle.phase === "selected-stuck-in-azkaban";
  discardCards(player, deck, state.turnCycle.cards);
  state.deck = deck;
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
  if (isStuck) state.turnCycle.phase = "stuck-in-azkaban";
  return true;
}

function placeSelectedCardOnTableau(
  state: BoardViewState,
  targetPlayerId: number,
  pushAlert: PushAlert,
) {
  const owner = viewerPlayer(state);
  const target = state.players.find((player) => player.id === targetPlayerId);
  const [selectedCard] = state.turnCycle.cards;
  if (!owner || !target || !selectedCard) return;

  const selectedIndex = cardIndex(owner.hand, selectedCard);
  const card = owner.hand[selectedIndex];
  if (!card) return;

  // "The minister cannot be placed in Azkaban."
  const isMinisterJailed = card.name === "azkaban" && target.role === "minister";
  const problem = isMinisterJailed
    ? "The Minister of Magic cannot be placed in Azkaban."
    : tableauProblems([...target.tableau, card]);
  if (problem) {
    pushAlert(problem, "warning");
    return;
  }

  owner.hand.splice(selectedIndex, 1);
  target.tableau.push(card);
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
}

export {
  discardSelectedCards,
  placeSelectedCardOnTableau,
  selectOwnHandCard,
  selectOwnTableauCard,
};
