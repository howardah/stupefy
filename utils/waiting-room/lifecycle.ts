import type { PlayerState, WaitingChatMessage, WaitingRoomState } from "../types";
import { applyWaitingRoomLifecycle } from "../room-lifecycle";
import { MAX_CHAT_MESSAGES } from "../room-limits";

function prunePresence(room: WaitingRoomState): WaitingRoomState {
  const active = { ...room.active };
  const activeUpdatedAt = { ...room.activeUpdatedAt };
  const now = Date.now();

  for (const sessionId of Object.keys(activeUpdatedAt)) {
    if (now - Number(activeUpdatedAt[sessionId]) > 15000) {
      delete activeUpdatedAt[sessionId];
      delete active[sessionId];
    }
  }

  return applyWaitingRoomLifecycle({
    ...room,
    active,
    activeUpdatedAt,
    ready: { ...room.ready },
  });
}

function ensureReadyMap(room: WaitingRoomState): Record<string, boolean> {
  const ready = { ...room.ready };

  for (const player of room.players) {
    const key = String(player.id);
    if (ready[key] !== true) {
      ready[key] = false;
    }
  }

  for (const key of Object.keys(ready)) {
    if (!room.players.some((player) => String(player.id) === key)) {
      delete ready[key];
    }
  }

  return ready;
}

function appendChat(chat: WaitingChatMessage[], message: WaitingChatMessage): WaitingChatMessage[] {
  return [...chat, message].slice(-MAX_CHAT_MESSAGES);
}

function areAllPlayersReady(room: WaitingRoomState): boolean {
  if (room.players.length === 0) {
    return false;
  }

  const ready = ensureReadyMap(room);
  return room.players.every((player) => ready[String(player.id)] === true);
}

function playersForGame(room: WaitingRoomState): PlayerState[] {
  return room.players.map((player) => ({
    character: [],
    hand: [],
    id: Number(player.id),
    name: player.name,
    power: [],
    tableau: [],
  }));
}

export { appendChat, areAllPlayersReady, ensureReadyMap, playersForGame, prunePresence };
