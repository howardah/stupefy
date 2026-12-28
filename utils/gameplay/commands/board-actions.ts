import type { BoardViewState, GameCard, PlayerState } from "../../types";
import {
  canApparateBetween,
  EMPTY_CARD,
  isCharacterTargetClickable,
  isDeckTargetClickable,
  isHandTargetClickable,
  isTableCardClickable,
  isTableauTargetClickable,
  rotatePlayersForViewer,
  type TargetContext,
} from "../board-ui";
import { getPrimaryCharacter } from "../core";
import { createResolutionEvent } from "../events";
import { hasPower } from "../powers";
import { handleRuleCharacterClick } from "../rules/character-handler";
import { handleRuleDeckClick } from "../rules/deck-handler";
import { handleRuleHandClick } from "../rules/hand-handler";
import {
  cloneDeckState,
  discardCards,
  drawCardsForPlayer,
  getPlayerById,
  type PushAlert,
  viewerPlayer,
} from "../rules/shared";
import { handleRuleTableauClick, handleRuleTableClick } from "../rules/table-handler";
import { getAvailableTargets, getCardTargets } from "../targeting";
import { cycleCleanse } from "../turn-cycle";
import { giveProtego, isOfferingProtego } from "./anytime-powers";
import {
  discardSelectedCards,
  placeSelectedCardOnTableau,
  selectOwnHandCard,
  selectOwnTableauCard,
} from "./selections";
import type { GameplayCommand } from "./types";

type CommandOf<Type extends GameplayCommand["type"]> = Extract<GameplayCommand, { type: Type }>;

const NOT_ALLOWED = "You cannot do that right now.";
const DISCARD_PHASES = [
  "fred-george-discard",
  "ressurection_stone",
  "selected-stuck-in-azkaban",
  "selected-tableau",
];

function targetContext(state: BoardViewState): TargetContext {
  return {
    deadPlayers: state.deadPlayers,
    orderedPlayers: rotatePlayersForViewer(state.players, state.playerId),
    targets: getAvailableTargets(state),
    viewerId: state.playerId,
  };
}

function findCard(cards: GameCard[], cardId: number | null): GameCard | undefined {
  return cardId === null ? EMPTY_CARD : cards.find((card) => card.id === cardId);
}

function clickHand(state: BoardViewState, command: CommandOf<"hand">, pushAlert: PushAlert) {
  const owner = getPlayerById(state, command.playerId);
  const isOwnHand = command.playerId === state.playerId;
  // Another player's cards can only be picked by position, because their ids name the card.
  const card = isOwnHand
    ? owner?.hand.find((entry) => entry.id === command.cardId)
    : owner?.hand[command.cardIndex ?? -1];

  if (!owner || !card || !isHandTargetClickable(owner, targetContext(state))) {
    pushAlert(NOT_ALLOWED, "info");
    return;
  }

  const isHandled = isOwnHand
    ? selectOwnHandCard(state, card)
    : handleRuleHandClick(state, owner.id, card).handled;
  if (!isHandled) pushAlert(NOT_ALLOWED, "info");
}

function canPlaceOnTableau(state: BoardViewState): boolean {
  const { action, cards, phase } = state.turnCycle;
  const targets = getCardTargets(action, state.turnCycle);
  return (
    phase === "selected" &&
    cards[0]?.name !== "fiendfyre" &&
    (targets.includes("my-tableau-empty") || targets.includes("tableau-empty"))
  );
}

function clickTableau(state: BoardViewState, command: CommandOf<"tableau">, pushAlert: PushAlert) {
  const owner = getPlayerById(state, command.playerId);
  const card = owner && findCard(owner.tableau, command.cardId);

  if (!owner || !card || !isTableauTargetClickable(owner, card, targetContext(state))) {
    pushAlert(NOT_ALLOWED, "info");
    return;
  }

  if (handleRuleTableauClick(state, owner.id, card).handled) return;

  if (card.fileName === "" && canPlaceOnTableau(state)) {
    placeSelectedCardOnTableau(state, owner.id, pushAlert);
    return;
  }

  if (owner.id !== state.playerId || !selectOwnTableauCard(state, card)) {
    pushAlert(NOT_ALLOWED, "info");
  }
}

function clickCharacter(state: BoardViewState, playerId: number, pushAlert: PushAlert) {
  const target = getPlayerById(state, playerId);

  if (!target || !isCharacterTargetClickable(target, targetContext(state))) {
    pushAlert(NOT_ALLOWED, "info");
    return;
  }

  const viewer = viewerPlayer(state);
  if (viewer && isOfferingProtego(state, viewer)) {
    giveProtego(state, viewer, target);
    return;
  }

  if (canPlaceOnTableau(state)) {
    placeSelectedCardOnTableau(state, playerId, pushAlert);
    return;
  }

  if (!handleRuleCharacterClick(state, playerId, pushAlert).handled) {
    pushAlert("That character cannot be targeted with this card.", "info");
  }
}

function clickTable(state: BoardViewState, cardId: number | null, pushAlert: PushAlert) {
  const card = findCard(state.table, cardId);
  const isAllowed = card && isTableCardClickable(card, getAvailableTargets(state));

  if (!isAllowed || !handleRuleTableClick(state, card, pushAlert).handled) {
    pushAlert(NOT_ALLOWED, "info");
  }
}

function drawForTurn(state: BoardViewState, player: PlayerState, pushAlert: PushAlert) {
  const [drawnCard] = drawCardsForPlayer(state, player, 1);
  if (!drawnCard) {
    pushAlert("The draw pile is empty.", "warning");
    return;
  }

  const { turnCycle } = state;
  turnCycle.draw = Math.max(0, turnCycle.draw - 1);

  if (hasPower(player, "cedric_diggory")) {
    // Only his two opening draws count, not extra ones from cards such as Honeydukes.
    const drawn = turnCycle.used.filter((entry) => entry === "cedric_draw").length;
    if (drawn < 2 && drawnCard.house === "H" && !turnCycle.used.includes("cedric_bonus")) {
      turnCycle.draw += 1;
      turnCycle.used.push("cedric_bonus");
    }
    turnCycle.used.push("cedric_draw");
  }

  if (
    hasPower(player, "fred_and_george") &&
    turnCycle.draw === 0 &&
    !turnCycle.used.includes("fred_and_george")
  ) {
    turnCycle.phase = "fred-george-discard";
    turnCycle.action = "discard";
    turnCycle.cards = [];
  }
}

function clickDeck(state: BoardViewState, pile: "draw" | "discard", pushAlert: PushAlert) {
  const player = viewerPlayer(state);
  const { phase } = state.turnCycle;

  if (!player || !isDeckTargetClickable(getAvailableTargets(state), pile)) {
    pushAlert(NOT_ALLOWED, "info");
    return;
  }

  if (pile === "discard" && DISCARD_PHASES.includes(phase)) {
    const wasDiscarded = discardSelectedCards(state, pushAlert);
    if (wasDiscarded && phase === "fred-george-discard") {
      state.turnCycle.used.push("fred_and_george");
    }
    return;
  }

  if (pile === "draw" && phase === "initial") {
    drawForTurn(state, player, pushAlert);
    return;
  }

  if (!handleRuleDeckClick(state, pile).handled) {
    pushAlert(NOT_ALLOWED, "info");
  }
}

function apparate(state: BoardViewState, index: number, pushAlert: PushAlert) {
  const ordered = rotatePlayersForViewer(state.players, state.playerId);
  const player = viewerPlayer(state);

  if (!player || !canApparateBetween(index, ordered, getAvailableTargets(state))) {
    pushAlert("Select Apparate before choosing a new position.", "info");
    return;
  }

  const others = ordered.slice(1);
  const deck = cloneDeckState(state);
  discardCards(player, deck, state.turnCycle.cards);
  state.deck = deck;
  state.players = [...others.slice(0, index), player, ...others.slice(index)];
  state.turnOrder = state.players.map((entry) => entry.id);
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
  state.events = [
    createResolutionEvent(
      "You apparated to a new position in turn order.",
      [player.id],
      `${getPrimaryCharacter(player)?.shortName || player.name} apparated to a new position in turn order.`,
    ),
  ];
}

export { apparate, clickCharacter, clickDeck, clickHand, clickTable, clickTableau };
