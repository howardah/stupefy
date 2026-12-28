import type { GameState } from "../types";
import { parseGameState } from "../parsers";
import { normalizeRoomKey } from "../room";
import { applyGameRoomLifecycle } from "../room-lifecycle";
import { getDatabase } from "./database";
import { purgeTime } from "./purge-time";

const CHECK_IN_INTERVAL_MS = 10_000;

export async function readGameRoom(room: string): Promise<GameState | null> {
  const database = await getDatabase();
  const key = normalizeRoomKey(room);
  const [state, lastSeen] = await Promise.all([
    database.games.find(key),
    database.readCheckIns(key),
  ]);
  const game = parseGameState(state);
  return game ? { ...applyGameRoomLifecycle(game), lastSeen } : null;
}

/**
 * Saves only over the game the change was based on (`previous`, or null for a new one). Returns
 * false when someone else saved first. `last_updated` is the version, so it has to move forward.
 */
export async function saveGameRoom(
  room: string,
  previous: GameState | null,
  next: GameState,
): Promise<boolean> {
  const { games } = await getDatabase();
  const state = { ...(parseGameState(next) ?? next), lastSeen: undefined };
  const record = {
    isOpen: false,
    key: normalizeRoomKey(room),
    purgeAt: purgeTime(next.expiresAt),
    state,
    version: next.last_updated ?? 0,
  };
  return previous ? games.replace(record, previous.last_updated ?? 0) : games.insert(record);
}

/** Notes that a player is still here, at most every 10 seconds. */
export async function recordSeen(
  room: string,
  game: GameState,
  playerId: number,
): Promise<GameState> {
  const now = Date.now();
  if (now - (game.lastSeen?.[playerId] ?? 0) < CHECK_IN_INTERVAL_MS) return game;

  await (await getDatabase()).recordCheckIn(normalizeRoomKey(room), playerId, now);
  return { ...game, lastSeen: { ...game.lastSeen, [playerId]: now } };
}
