import type { WaitingRoomState } from "../types";
import { parseWaitingRoomState } from "../parsers";
import { normalizeRoomKey } from "../room";
import { RoomError } from "../room-error";
import { isWaitingRoomAvailable } from "../room-lifecycle";
import { getDatabase } from "../storage/database";
import { purgeTime } from "../storage/purge-time";
import { prunePresence } from "./lifecycle";

const MAX_WRITE_ATTEMPTS = 10;

function parseRoom(state: unknown): WaitingRoomState | null {
  const room = parseWaitingRoomState(state);
  return room ? prunePresence(room) : null;
}

async function readWaitingRoom(room: string): Promise<WaitingRoomState | null> {
  const { waitingRooms } = await getDatabase();
  return parseRoom(await waitingRooms.find(normalizeRoomKey(room)));
}

async function readOpenWaitingRooms(): Promise<WaitingRoomState[]> {
  const { waitingRooms } = await getDatabase();
  return (await waitingRooms.listOpen()).map(parseRoom).filter((room) => room !== null);
}

/**
 * Saves only over the copy the change was based on (`previous`, or null for a room that did not
 * exist). Returns null when someone else saved first.
 */
async function saveWaitingRoom(
  room: string,
  previous: WaitingRoomState | null,
  nextState: WaitingRoomState,
): Promise<WaitingRoomState | null> {
  const { waitingRooms } = await getDatabase();
  const revision = (previous?.revision ?? 0) + 1;
  const next = { ...prunePresence(nextState), revision };
  const record = {
    isOpen: isWaitingRoomAvailable(next) && !next.passwordHash,
    key: normalizeRoomKey(room),
    purgeAt: purgeTime(next.expiresAt),
    state: next,
    version: revision,
  };

  const saved = previous
    ? await waitingRooms.replace(record, previous.revision ?? 0)
    : await waitingRooms.insert(record);
  return saved ? next : null;
}

/** Applies a change to the latest copy of a room, starting over if someone else saves first. */
async function updateWaitingRoom(
  room: string,
  change: (current: WaitingRoomState | null) => WaitingRoomState | Promise<WaitingRoomState>,
): Promise<WaitingRoomState> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const current = await readWaitingRoom(room);
    const next = await change(current);
    if (next === current) return current;

    const saved = await saveWaitingRoom(room, current, next);
    if (saved) return saved;
  }

  throw new RoomError(409, "The room is busy. Try again.");
}

export { readOpenWaitingRooms, readWaitingRoom, saveWaitingRoom, updateWaitingRoom };
