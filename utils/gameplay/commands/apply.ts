import type { BoardViewState, GameState } from "../../types";
import { createBoardViewState } from "../bootstrap";
import { moveResolutionsToLog } from "../log";
import { finishDecidedGame } from "../outcome";
import { discardFinishedCards, type PushAlert, refillLockhart } from "../rules/shared";
import { clearReactionsBetweenAttacks, pruneSelections } from "../selection";
import { createGameStatePatch, getGameplaySyncSignature } from "../sync";
import {
  apparate,
  clickCharacter,
  clickDeck,
  clickHand,
  clickTable,
  clickTableau,
} from "./board-actions";
import { skipAbsentPlayer } from "./skip-absent";
import {
  chooseCharacter,
  choosePopupOption,
  endTurn,
  passTurnFromDeadPlayer,
  activatePower,
} from "./turn-actions";
import type { CommandAlert, CommandResult, GameplayCommand } from "./types";

/** Runs after every move: tidies selections, refills Lockhart, files results, ends a decided game, passes on a dead player's turn and discards finished cards. */
function settle(board: BoardViewState) {
  pruneSelections(board);
  refillLockhart(board);
  moveResolutionsToLog(board);
  finishDecidedGame(board);
  passTurnFromDeadPlayer(board);
  discardFinishedCards(board);
}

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
    case "end-turn":
      return endTurn(board, pushAlert);
    case "hand":
      return clickHand(board, command, pushAlert);
    case "popup":
      return choosePopupOption(board, command.action, command.index, pushAlert);
    case "power":
      return activatePower(board, command.power, pushAlert);
    case "skip-absent":
      return skipAbsentPlayer(board, command.playerId, {
        pushAlert,
        run: (state, answer) => {
          runCommand(state, answer, pushAlert);
          settle(state);
        },
      });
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
  if (state.status === "finished") {
    return { alerts: [{ message: "This game is over.", tone: "info" }], applied: false, state };
  }

  const board = createBoardViewState(structuredClone(state), { id: playerId, room: "" });
  // Games saved before the log existed can still have results waiting among the prompts.
  moveResolutionsToLog(board);
  const previousSignature = getGameplaySyncSignature(board);
  const previousPhase = board.turnCycle.phase;
  const alerts: CommandAlert[] = [];

  runCommand(board, command, (message, tone = "warning") => alerts.push({ message, tone }));
  clearReactionsBetweenAttacks(board, previousPhase);
  settle(board);

  const applied = getGameplaySyncSignature(board) !== previousSignature;
  return {
    alerts,
    applied,
    state: applied
      ? {
          ...state,
          ...createGameStatePatch(board),
          status: board.outcome ? "finished" : state.status,
        }
      : state,
  };
}
