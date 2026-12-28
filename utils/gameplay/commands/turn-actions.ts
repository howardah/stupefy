import type { BoardViewState, GameEvent } from "../../types";
import { isCharacterPowerName } from "../../types";
import { getPrimaryCharacter, isAlive } from "../core";
import { isResolutionEvent } from "../events";
import { getPowerActions } from "../power-actions";
import { handleRulePopupChoice } from "../rules/popup-handler";
import {
  activePlayer,
  drawCardsForPlayer,
  type PushAlert,
  resetTurnSelection,
  viewerPlayer,
} from "../rules/shared";
import {
  canPlayerEndTurn,
  endTurnState,
  incrementTurn,
  setupTurnCycleForTurn,
} from "../turn-cycle";
import { discardSelectedCards } from "./selections";

const NOT_AVAILABLE = "That action is no longer available.";

function startTurn(state: BoardViewState, keptEvents: GameEvent[] = []) {
  const setup = setupTurnCycleForTurn(state.players, state.turn);
  state.turnCycle = setup.turnCycle;
  state.events = [...(setup.events ?? []), ...keptEvents];
}

function chooseCharacter(state: BoardViewState, fileName: string, pushAlert: PushAlert) {
  const player = viewerPlayer(state);
  const options = Array.isArray(player?.character) ? player.character : [];
  const choice = options.find((option) => option.fileName === fileName);

  if (!player || !choice) {
    pushAlert("Character selection is not available for this player.", "error");
    return;
  }

  const bonus = player.role === "minister" ? 1 : 0;
  player.character = {
    ...choice,
    health: choice.health + bonus,
    maxHealth: choice.maxHealth + bonus,
    power: { ...choice.power },
  };
  player.power = isCharacterPowerName(choice.fileName) ? [choice.fileName] : [];
  player.hand = [];
  drawCardsForPlayer(state, player, player.character.health);

  if (!state.players.some((entry) => Array.isArray(entry.character))) {
    startTurn(state);
  }
}

function dismissResolution(state: BoardViewState, pushAlert: PushAlert) {
  const [event] = state.events;

  if (!isResolutionEvent(event) || !event!.target.includes(state.playerId)) {
    pushAlert("This prompt needs an answer, so it cannot be dismissed.", "info");
    return;
  }

  state.events.shift();
}

function choosePopupOption(
  state: BoardViewState,
  action: string,
  index: number,
  pushAlert: PushAlert,
) {
  const [event] = state.events;
  const isOffered =
    event?.target.includes(state.playerId) && event.popup?.options[index]?.function === action;

  if (!isOffered) {
    pushAlert(NOT_AVAILABLE, "info");
    return;
  }

  let hasExplained = false;
  const result = handleRulePopupChoice(state, action, index, (message, tone) => {
    hasExplained = true;
    pushAlert(message, tone);
  });
  if (!result.handled && !hasExplained) {
    pushAlert(NOT_AVAILABLE, "info");
  }
}

function drawWithJames(state: BoardViewState, pushAlert: PushAlert) {
  const player = viewerPlayer(state)!;
  const character = getPrimaryCharacter(player)!;

  if (character.health <= 1) {
    pushAlert("James needs more than 1 health to use this power safely.", "warning");
    return;
  }

  character.health -= 1;
  drawCardsForPlayer(state, player, 2);
  state.turnCycle.used.push("james_potter");
}

function activatePower(state: BoardViewState, power: string, pushAlert: PushAlert) {
  if (!getPowerActions(state).some((action) => action.id === power)) {
    pushAlert(NOT_AVAILABLE, "info");
    return;
  }

  switch (power) {
    case "james_potter":
      drawWithJames(state, pushAlert);
      return;
    case "neville_longbottom": {
      const character = getPrimaryCharacter(viewerPlayer(state)!)!;
      character.health = Math.min(character.health + 1, character.maxHealth);
      discardSelectedCards(state, pushAlert);
      return;
    }
    case "minerva_mchonagall":
      discardSelectedCards(state, pushAlert);
      state.turnCycle.draw += 2;
      state.turnCycle.used.push("minerva_mchonagall");
      resetTurnSelection(state);
      return;
    case "dobby_stupefy":
    case "dobby_punish_stupefy":
      state.turnCycle.used.push("dobby_stupefy");
      break;
    default:
      break;
  }

  state.turnCycle.phase = "selected";
  state.turnCycle.action = power as BoardViewState["turnCycle"]["action"];
}

function passTurn(state: BoardViewState, keptEvents: GameEvent[] = []): string | undefined {
  const ended = endTurnState(state);
  if (!ended) return "The turn could not be ended from the current board state.";
  if (ended.alert) return ended.alert;

  Object.assign(state, ended.nextState);
  state.turn = incrementTurn(state.turn, state.turnOrder, state.deadPlayers);

  // Powers copied by Tonks last until her next turn starts.
  const nextPlayer = activePlayer(state);
  const fileName = nextPlayer ? getPrimaryCharacter(nextPlayer)?.fileName : undefined;
  if (nextPlayer) {
    nextPlayer.power = isCharacterPowerName(fileName) ? [fileName] : [];
  }

  startTurn(state, keptEvents);
  return undefined;
}

function endTurn(state: BoardViewState, pushAlert: PushAlert) {
  if (!canPlayerEndTurn(state)) {
    pushAlert(
      "You can only end your turn from the initial phase or after losing a turn in Azkaban.",
      "info",
    );
    return;
  }

  const problem = passTurn(state);
  if (problem) pushAlert(problem, "warning");
}

/** Hands the turn on when its owner has died and nobody still has a prompt to answer. */
function passTurnFromDeadPlayer(state: BoardViewState) {
  const hasOpenPrompt = state.events.some((event) => !isResolutionEvent(event));
  const hasSurvivor = state.players.some((player) => isAlive(player, state.deadPlayers));

  if (!state.deadPlayers.includes(state.turn) || hasOpenPrompt || !hasSurvivor) {
    return;
  }

  passTurn(state, state.events);
}

export {
  chooseCharacter,
  choosePopupOption,
  dismissResolution,
  endTurn,
  passTurnFromDeadPlayer,
  activatePower,
};
