import type { BoardViewState } from "../../types";
import { getAwaitedPlayers } from "../absence";
import { createResolutionEvent, promptFor } from "../events";
import { handLimitForPlayer } from "../powers";
import {
  cloneDeckState,
  discardCards,
  getPlayerById,
  type PushAlert,
  resetTurnSelection,
  viewerPlayer,
} from "../rules/shared";
import { endTurn } from "./turn-actions";
import type { GameplayCommand } from "./types";

type RunCommand = (state: BoardViewState, command: GameplayCommand) => void;

/** What an absent player answers: no powers, no cards spent, and hits are taken. */
const DEFAULT_ANSWERS = [
  "clearEvent",
  "takeHit",
  "lily_no",
  "molly",
  "start_no",
  "cancel",
  "clear",
  "draw",
];
const MAX_STEPS = 10;

function defaultAnswer(state: BoardViewState): GameplayCommand | null {
  const player = viewerPlayer(state);
  if (Array.isArray(player?.character) && player.character[0]) {
    return { type: "choose-character", fileName: player.character[0].fileName };
  }

  const [event] = state.events;
  if (!event) return null;
  if (event.cardType === "azkaban") return { type: "deck", pile: "draw" };
  if (event.cardType === "diagon_alley") {
    return { type: "table", cardId: state.table[0]?.id ?? null };
  }

  const options = promptFor(event, state.playerId)?.options.map((option) => option.function) ?? [];
  const action = DEFAULT_ANSWERS.find((answer) => options.includes(answer));
  return action ? { type: "popup", action, index: options.indexOf(action) } : null;
}

function finishTurn(state: BoardViewState, pushAlert: PushAlert) {
  const player = viewerPlayer(state)!;
  const excess = player.hand.length - handLimitForPlayer(player);

  resetTurnSelection(state);
  if (excess > 0) {
    const deck = cloneDeckState(state);
    discardCards(player, deck, player.hand.slice(-excess));
    state.deck = deck;
  }
  endTurn(state, pushAlert);
}

/** Answers for the absent player until the game no longer waits for them. */
function actFor(state: BoardViewState, run: RunCommand, pushAlert: PushAlert) {
  for (let step = 0; step < MAX_STEPS; step += 1) {
    if (!getAwaitedPlayers(state).includes(state.playerId)) return;

    const answer = defaultAnswer(state);
    if (!answer) {
      finishTurn(state, pushAlert);
      return;
    }
    run(state, answer);
  }
}

function skipAbsentPlayer(
  state: BoardViewState,
  absentId: number,
  { pushAlert, run }: { pushAlert: PushAlert; run: RunCommand },
) {
  const absent = getPlayerById(state, absentId);

  if (!absent || absentId === state.playerId || !state.awayPlayers.includes(absentId)) {
    pushAlert("That player is still at the table.", "info");
    return;
  }
  if (!getAwaitedPlayers(state).includes(absentId)) {
    pushAlert(`The game is not waiting for ${absent.name}.`, "info");
    return;
  }

  const viewerId = state.playerId;
  state.playerId = absentId;
  actFor(state, run, pushAlert);
  state.playerId = viewerId;

  const message = `${absent.name} is away, so the game continued without them.`;
  state.events.push(createResolutionEvent(message, [absentId], message));
}

export { skipAbsentPlayer };
