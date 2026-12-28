import type { BoardViewState, GameEvent, GameLogEntry } from "../types";
import { isResolutionEvent } from "./events";

const MAX_LOG_ENTRIES = 50;

function toLogEntry(event: GameEvent, id: number): GameLogEntry {
  const targetMessage = event.popup?.message ?? "";
  return {
    id,
    message: event.bystanders?.message ?? targetMessage,
    targetMessage,
    targets: event.target.map(Number),
  };
}

/** Results need no answer, so they go to the log instead of waiting in the prompt queue. */
function moveResolutionsToLog(state: BoardViewState) {
  for (const event of state.events.filter(isResolutionEvent)) {
    state.log.push(toLogEntry(event, (state.log.at(-1)?.id ?? 0) + 1));
  }
  state.events = state.events.filter((event) => !isResolutionEvent(event));
  state.log = state.log.slice(-MAX_LOG_ENTRIES);
}

/** The private wording can name a hidden card, so each viewer gets only the text meant for them. */
function viewLog(log: GameLogEntry[], viewerId: number): GameLogEntry[] {
  return log.map(({ id, message, targetMessage, targets }) => ({
    id,
    message: targetMessage && targets?.includes(viewerId) ? targetMessage : message,
  }));
}

export { moveResolutionsToLog, viewLog };
