import type { BoardViewState, GameState } from "../../types";
import { createBoardViewState } from "../bootstrap";
import type { PushAlert } from "../rules/shared";
import { createGameStatePatch, getGameplaySyncSignature } from "../sync";
import {
  apparate,
  clickCharacter,
  clickDeck,
  clickHand,
  clickTable,
  clickTableau,
} from "./board-actions";
import {
  chooseCharacter,
  choosePopupOption,
  dismissResolution,
  endTurn,
  passTurnFromDeadPlayer,
  activatePower,
} from "./turn-actions";
import type { CommandAlert, CommandResult, GameplayCommand } from "./types";

function runCommand(board: BoardViewState, command: GameplayCommand, pushAlert: PushAlert) {
  switch (command.type) {
    case "apparate":
      return apparate(board, command.index, pushAlert);
    case "character":
      return clickCharacter(board, command.playerId, pushAlert);
    case "choose-character":
      return chooseCharacter(board, command.fileName, pushAlert);
    case "deck":
      return clickDeck(board, command.pile, pushAlert);
    case "dismiss":
      return dismissResolution(board, pushAlert);
    case "end-turn":
      return endTurn(board, pushAlert);
    case "hand":
      return clickHand(board, command, pushAlert);
    case "popup":
      return choosePopupOption(board, command.action, command.index, pushAlert);
    case "power":
      return activatePower(board, command.power, pushAlert);
    case "table":
      return clickTable(board, command.cardId, pushAlert);
    case "tableau":
      return clickTableau(board, command, pushAlert);
  }
}

/**
 * Runs one command for one player against the full game state. The input state is left untouched.
 * Every handler checks turn, phase and targets itself, because the caller is not trusted.
 */
export function applyCommand(
  state: GameState,
  playerId: number,
  command: GameplayCommand,
): CommandResult {
  const board = createBoardViewState(structuredClone(state), { id: playerId, room: "" });
  const previousSignature = getGameplaySyncSignature(board);
  const alerts: CommandAlert[] = [];

  runCommand(board, command, (message, tone = "warning") => alerts.push({ message, tone }));
  passTurnFromDeadPlayer(board);

  const applied = getGameplaySyncSignature(board) !== previousSignature;
  return {
    alerts,
    applied,
    state: applied ? { ...state, ...createGameStatePatch(board) } : state,
  };
}
