import type {
  BoardViewState,
  GameEvent,
  GameEventPopupKey,
  PlayerState,
  PopupState,
} from "../../types";
import { cardsIncludeName, getPrimaryCharacter, isAlive } from "../core";
import { createResolutionEvent } from "../events";
import { canUseHideCards, ignoresOpposingTableau } from "../powers";
import { cycleCleanse } from "../turn-cycle";
import { activePlayer, createBystanderPopup, discardSelected, viewerPlayer } from "./shared";

const GAS_MESSAGE = "Garroting Gas! Play a Protego card to protect yourself!";
const GAS_OPTIONS = [
  { label: "Take a hit", function: "takeHit" },
  { label: "Cast Protego", function: "playProtego" },
];

/** "...unless they play a Protego! card or successfully use a vanishing cabinet." */
function gasCabinetPopups(
  state: BoardViewState,
  instigator: PlayerState,
): Record<GameEventPopupKey, PopupState> {
  const hiders = state.players.filter(
    (player) =>
      cardsIncludeName(player.tableau, "vanishing_cabinet") &&
      canUseHideCards(player) &&
      (player.id === instigator.id || !ignoresOpposingTableau(instigator)),
  );
  const hide = { label: "Try to hide in your Vanishing Cabinet", function: "houseHide" };
  return Object.fromEntries(
    hiders.map(({ id }) => [
      `popup-${id}`,
      { message: GAS_MESSAGE, options: [...GAS_OPTIONS, hide] },
    ]),
  );
}

function startMassEvent(state: BoardViewState, cardType: "dementors" | "garroting_gas") {
  const discarded = discardSelected(state);
  const instigator = activePlayer(state);

  if (!discarded || !instigator) {
    return false;
  }

  const targets = state.players
    .filter((player) => !state.deadPlayers.includes(player.id))
    .filter((player) =>
      cardType === "dementors"
        ? player.id !== instigator.id &&
          (ignoresOpposingTableau(instigator) ||
            !cardsIncludeName(player.tableau, "expecto_patronum"))
        : true,
    )
    .map((player) => player.id);

  state.deck = discarded.deck;

  if (targets.length === 0) {
    const message = "The Dementors found nobody to attack.";
    state.events.push(createResolutionEvent(message, [instigator.id], message));
    state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
    return true;
  }

  // Answers from an earlier attack this turn must not count towards this one.
  for (const target of targets) state.turnCycle[`id${target}`] = { cards: [] };
  state.turnCycle.phase = "attack";
  const cabinetPopups = cardType === "garroting_gas" ? gasCabinetPopups(state, instigator) : {};
  state.events.push({
    popup: {
      message:
        cardType === "dementors"
          ? "Dementors attack! Play a Stupefy card to fight them off!"
          : GAS_MESSAGE,
      options:
        cardType === "dementors"
          ? [
              { label: "Take a hit", function: "takeHit" },
              { label: "Play a Stupefy", function: "playStupefy" },
            ]
          : GAS_OPTIONS,
    },
    ...cabinetPopups,
    bystanders: createBystanderPopup(
      cardType === "dementors"
        ? "Whoosh, you're past the Dementors now!"
        : "Whoosh, you're safe now!",
      "subtle",
    ),
    instigator,
    cardType,
    target: targets,
  });
  return true;
}

function startSelfBuff(state: BoardViewState, drawBonus: number, message: string) {
  const discarded = discardSelected(state);
  const player = viewerPlayer(state);

  if (!discarded || !player) {
    return false;
  }

  state.deck = discarded.deck;
  state.turnCycle.draw += drawBonus;
  state.events.push(
    createResolutionEvent(
      message,
      [player.id],
      message.replace("You", getPrimaryCharacter(player)?.shortName || player.name),
    ),
  );
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
  return true;
}

function startThreeBroomsticks(state: BoardViewState) {
  const discarded = discardSelected(state);
  const bartender = activePlayer(state);

  if (!discarded || !bartender) {
    return false;
  }

  state.deck = discarded.deck;
  const livingPlayers = state.players.filter((player) => isAlive(player, state.deadPlayers));
  livingPlayers.forEach((player) => {
    const character = getPrimaryCharacter(player);
    if (character && character.health < character.maxHealth) {
      character.health += 1;
    }
  });
  state.events.push(
    createResolutionEvent(
      "You played the Three Broomsticks and everyone has been healed for 1 point!",
      [bartender.id],
      `${getPrimaryCharacter(bartender)?.shortName || bartender.name} played the Three Broomsticks and everyone has been healed for 1 point!`,
    ),
  );
  state.turnCycle = cycleCleanse(state.turnCycle, state.players, state.turn);
  return true;
}

function startDiagonAlley(state: BoardViewState) {
  const discarded = discardSelected(state);
  const instigator = activePlayer(state);

  if (!discarded || !instigator) {
    return false;
  }

  const deck = discarded.deck;
  const table = [...state.table];
  const events: GameEvent[] = [];
  const turnIndex = state.turnOrder.indexOf(state.turn);

  for (let index = 0; index < state.turnOrder.length; index += 1) {
    let currentIndex = index + turnIndex;
    if (currentIndex >= state.turnOrder.length) {
      currentIndex -= state.turnOrder.length;
    }

    const playerId = state.turnOrder[currentIndex]!;
    if (state.deadPlayers.includes(playerId)) {
      continue;
    }

    // With too few cards left, only as many players as there are cards get to choose.
    const tableCard = deck.drawCards(1)[0];
    if (!tableCard) {
      break;
    }
    table.push(tableCard);

    const isCurrentPlayer = currentIndex === turnIndex;
    events.push({
      popup: createBystanderPopup(
        isCurrentPlayer
          ? "Diagon Alley! Take a card from the table!"
          : `${getPrimaryCharacter(instigator)?.shortName || instigator.name} has played Diagon Alley! Your turn to take a card!`,
        "subtle",
      ),
      bystanders: createBystanderPopup(
        isCurrentPlayer
          ? "Everyone else is choosing their cards."
          : `${getPrimaryCharacter(instigator)?.shortName || instigator.name} has played Diagon Alley!`,
        "subtle",
      ),
      instigator,
      cardType: "diagon_alley",
      target: [playerId],
    });
  }

  state.deck = deck;
  state.table = table;
  state.events = events;
  state.turnCycle.phase = "diagon_alley";
  return true;
}

export { startDiagonAlley, startMassEvent, startSelfBuff, startThreeBroomsticks };
