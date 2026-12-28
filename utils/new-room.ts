import type { GameState, PlayerState } from "./types";
import { initialise } from "./card-setup";
import { applyGameRoomLifecycle, isGameRoomActive } from "./room-lifecycle";
import { readGameRoom, saveGameRoom } from "./storage/game-rooms";

interface NewRoomRequest {
  players: PlayerState[];
  room: string;
  sourceWaitingRoom?: string;
  tokenHashes: Record<string, string>;
}

/** Tokens are unique per seat, so matching them proves this is the same group in the same room. */
function sameSeats(left: Record<string, string> = {}, right: Record<string, string>): boolean {
  const ids = Object.keys(right);
  return ids.length === Object.keys(left).length && ids.every((id) => left[id] === right[id]);
}

function dealGame(data: NewRoomRequest, previous: GameState | null): GameState {
  // Later than the game it replaces, so the two never share a version.
  const now = Math.max(Date.now(), (previous?.last_updated ?? 0) + 1);

  return applyGameRoomLifecycle({
    ...initialise(data.players),
    _id: 0,
    createdAt: now,
    last_updated: now,
    sourceWaitingRoom: data.sourceWaitingRoom ?? data.room,
    startedAt: now,
    status: "active",
    tokenHashes: data.tokenHashes,
  });
}

/**
 * Deals a game, or returns the one this group already has. Every client starts the game at once, so
 * only the first save may create it and the others have to pick that one up.
 */
async function newRoom(data: NewRoomRequest): Promise<GameState> {
  const findOwnGame = (game: GameState | null) =>
    game && isGameRoomActive(game) && sameSeats(game.tokenHashes, data.tokenHashes) ? game : null;

  const current = await readGameRoom(data.room);
  const existing = findOwnGame(current);
  if (existing) return existing;

  const next = dealGame(data, current);
  if (await saveGameRoom(data.room, current, next)) return next;

  const winner = findOwnGame(await readGameRoom(data.room));
  if (!winner) {
    console.error("[new-room] Another game was saved first.", { room: data.room });
    throw new Error("Unable to create the game.");
  }
  return winner;
}

export { newRoom };
