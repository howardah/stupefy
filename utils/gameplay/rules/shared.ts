import type {
  BoardAlert,
  BoardViewState,
  GameCard,
  GameEvent,
  TurnCyclePlayerKey,
  PlayerState,
  PopupOption,
  PopupType,
  TurnCycleResumeState,
  TurnCyclePlayerState,
} from "../../types";
import Deck from "../../deck";
import { houseName } from "../card-names";
import { getPrimaryCharacter, isAlive, joinList, playerIndex } from "../core";
import { createResolutionEvent } from "../events";
import { cycleCleanse } from "../turn-cycle";

const CARDS_WITH_EVENTS = [
  "dementors",
  "diagon_alley",
  "fiendfyre",
  "garroting_gas",
  "stupefy",
  "wizards_duel",
];

type AlertTone = NonNullable<BoardAlert["tone"]>;

interface RuleContext {
  pushAlert: PushAlert;
  state: BoardViewState;
}

interface RuleResult {
  handled: boolean;
}

type PushAlert = (message: string, tone?: AlertTone) => void;

function cloneDeckState(state: BoardViewState) {
  return new Deck<GameCard>([...state.deck.cards], [...state.deck.discards]);
}

function viewerPlayer(state: BoardViewState) {
  const index = playerIndex(state.players, state.playerId);
  return index === -1 ? null : state.players[index]!;
}

function activePlayer(state: BoardViewState) {
  const index = playerIndex(state.players, state.turn);
  return index === -1 ? null : state.players[index]!;
}

function getPlayerById(state: BoardViewState, playerId: number) {
  return state.players.find((player) => player.id === playerId) ?? null;
}

function getCurrentEvent(state: BoardViewState) {
  return state.events[0] ?? null;
}

function resetTurnSelection(state: BoardViewState) {
  state.turnCycle.cards = [];
  state.turnCycle.action = "";
  state.turnCycle.felix = [];
  state.turnCycle.phase = "initial";
}

function drawCardsForPlayer(state: BoardViewState, player: PlayerState, count: number) {
  const deck = cloneDeckState(state);
  const drawnCards = deck.drawCards(count);

  if (drawnCards.length > 0) {
    player.hand.unshift(...drawnCards);
  }

  state.deck = deck;
  return drawnCards;
}

/** "As soon as he has no cards left in his hand, he may draw another card." Runs after every move. */
function refillLockhart(state: BoardViewState) {
  for (const player of state.players) {
    const isEmptyHanded = player.hand.length === 0 && isAlive(player, state.deadPlayers);
    if (!isEmptyHanded || !player.power.includes("gilderoy_lockhart")) continue;
    if (drawCardsForPlayer(state, player, 1).length === 0) continue;

    const name = getPrimaryCharacter(player)?.shortName || player.name;
    state.events.push(
      createResolutionEvent(
        "Your hand was empty, so Gilderoy Lockhart's power drew you a card.",
        [player.id],
        `${name} had no cards left and drew one with Gilderoy Lockhart's power.`,
      ),
    );
  }
}

function maybeRewardHermione(state: BoardViewState, player: PlayerState) {
  if (state.turn === player.id || !player.power.includes("hermione_granger")) {
    return;
  }

  const [drawnCard] = drawCardsForPlayer(state, player, 1);
  if (!drawnCard) {
    return;
  }

  state.events.push(
    createResolutionEvent(
      "Hermione's quick thinking let you draw a card.",
      [player.id],
      `${getPrimaryCharacter(player)?.shortName || player.name} used a card out of turn and drew a card through Hermione's power.`,
    ),
  );
}

function ensureReactionState(state: BoardViewState, playerId: number): TurnCyclePlayerState {
  const key: TurnCyclePlayerKey = `id${playerId}`;
  const currentValue = state.turnCycle[key];

  if (!currentValue) {
    state.turnCycle[key] = { cards: [] };
  }

  return state.turnCycle[key]!;
}

function discardCards(player: PlayerState, deck: Deck<GameCard>, cards: GameCard[]) {
  for (const selectedCard of cards) {
    let location: "hand" | "tableau" = "hand";
    let currentIndex = player.hand.findIndex((card) => card.id === selectedCard.id);

    if (currentIndex === -1) {
      location = "tableau";
      currentIndex = player.tableau.findIndex((card) => card.id === selectedCard.id);
    }

    if (currentIndex === -1) {
      continue;
    }

    const [discardedCard] = player[location].splice(currentIndex, 1);
    if (discardedCard) {
      deck.serveCard(discardedCard);
    }
  }
}

function discardSelected(state: BoardViewState) {
  const deck = cloneDeckState(state);
  const player = activePlayer(state);

  if (!player) {
    return null;
  }

  discardCards(player, deck, state.turnCycle.cards);
  return { deck, player };
}

/** Lays the selected cards on the table until the event they start is over. */
function putSelectedInPlay(state: BoardViewState): boolean {
  const player = activePlayer(state);
  if (!player) return false;

  const ids = state.turnCycle.cards.map((card) => card.id);
  state.inPlay.push(...player.hand.filter((card) => ids.includes(card.id)));
  player.hand = player.hand.filter((card) => !ids.includes(card.id));
  return true;
}

/** Runs after every move. A card stays while anyone still has to answer what it started. */
function discardFinishedCards(state: BoardViewState) {
  const isEventRunning = state.events.some((event) =>
    CARDS_WITH_EVENTS.includes(event.cardType ?? ""),
  );
  if (isEventRunning || state.inPlay.length === 0) return;

  const deck = cloneDeckState(state);
  deck.serveCards(state.inPlay.splice(0));
  state.deck = deck;
}

function createBystanderPopup(message: string, popupType: PopupType = "resolution") {
  return {
    message,
    options: [] as PopupOption[],
    popupType,
  };
}

function createDeathPrompt(
  message: string,
  target: PlayerState,
  options: PopupOption[],
  bystanders?: string,
): GameEvent {
  const event: GameEvent = {
    popup: {
      message,
      options,
      popupType: "subtle",
    },
    cardType: getPrimaryCharacter(target)?.fileName || target.name,
    target: [target.id],
  };

  if (bystanders) {
    event.bystanders = createBystanderPopup(bystanders, "subtle");
  }

  return event;
}

function clearCurrentEvent(state: BoardViewState) {
  state.events.shift();
}

function restoreTurnCycleAfterDeath(state: BoardViewState) {
  const afterDeath: TurnCycleResumeState | undefined = state.turnCycle.afterDeath;

  if (!afterDeath?.phase) {
    return;
  }

  state.turnCycle.phase = afterDeath.phase;
  state.turnCycle.action = afterDeath.action || "";
  state.turnCycle.afterDeath = undefined;
}

function summarizeHits(state: BoardViewState, prefix: string) {
  const names = state.players
    .filter((player) => state.turnCycle[`id${player.id}`]?.choice === "takeHit")
    .map((player) => getPrimaryCharacter(player)?.shortName || player.name);

  if (names.length === 0) return `${prefix} Nobody was hit.`;
  return `${prefix} ${joinList(names, "and")} ${names.length === 1 ? "was" : "were"} hit.`;
}

function finishEventForPlayer(
  state: BoardViewState,
  resolutionEvent: GameEvent | null,
  multiTargetPrefix?: string,
) {
  const event = getCurrentEvent(state);

  if (!event) {
    return;
  }

  event.target = event.target.filter((target) => target !== state.playerId);
  if (event.target.length > 0) {
    return;
  }

  clearCurrentEvent(state);
  if (multiTargetPrefix) {
    const summary = summarizeHits(state, multiTargetPrefix);
    state.events.unshift(createResolutionEvent(summary, [state.playerId], summary));
  } else if (resolutionEvent) {
    state.events.unshift(resolutionEvent);
  }

  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
}

function checkTopCardForHouses(state: BoardViewState, houses: string[]) {
  const deck = cloneDeckState(state);
  const drawnCard = deck.drawCards(1)[0];

  if (!drawnCard) {
    return {
      deck,
      gotIt: false,
      house: "Unknown",
    };
  }

  deck.serveCard(drawnCard);

  return {
    deck,
    gotIt: houses.includes(drawnCard.house || ""),
    house: houseName(drawnCard.house) || "card with no house",
  };
}

function determineHouse(player: PlayerState, state: BoardViewState) {
  const directHouse = getPrimaryCharacter(player)?.house;
  if (directHouse) {
    return directHouse;
  }

  let previousTurnIndex = state.turnOrder.indexOf(state.playerId) - 1;
  if (previousTurnIndex < 0) {
    previousTurnIndex += state.turnOrder.length;
  }

  const previousPlayer = getPlayerById(state, state.turnOrder[previousTurnIndex] ?? state.playerId);
  const previousHouse = previousPlayer ? getPrimaryCharacter(previousPlayer)?.house : "";

  return previousHouse || "H";
}

export type { PushAlert, RuleContext, RuleResult };
export {
  activePlayer,
  checkTopCardForHouses,
  clearCurrentEvent,
  cloneDeckState,
  createBystanderPopup,
  createDeathPrompt,
  determineHouse,
  discardCards,
  discardFinishedCards,
  discardSelected,
  drawCardsForPlayer,
  ensureReactionState,
  finishEventForPlayer,
  getCurrentEvent,
  getPlayerById,
  maybeRewardHermione,
  putSelectedInPlay,
  refillLockhart,
  resetTurnSelection,
  restoreTurnCycleAfterDeath,
  viewerPlayer,
};
