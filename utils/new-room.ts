import type { Collection, MongoClient } from "mongodb";
import type { GameState, PlayerState } from "./types";
import { initialise } from "./card-setup";
import { createMongoClient } from "./mongo-client";
import { parseGameState } from "./parsers";
import { applyGameRoomLifecycle, isGameRoomActive } from "./room-lifecycle";
import { normalizeRoomKey } from "./room";

interface NewRoomRequest {
  players: PlayerState[];
  room: string;
  sourceWaitingRoom?: string;
  tokenHashes: Record<string, string>;
}

const ROOM_DOCUMENT_FILTER = { _id: 0 };

async function withClient<T>(runner: (client: MongoClient) => Promise<T>): Promise<T> {
  const client = createMongoClient();

  try {
    await client.connect();
    return await runner(client);
  } finally {
    await client.close();
  }
}

/** Tokens are unique per seat, so matching them proves this is the same group in the same room. */
function sameSeats(left: Record<string, string> = {}, right: Record<string, string>): boolean {
  const ids = Object.keys(right);
  return ids.length === Object.keys(left).length && ids.every((id) => left[id] === right[id]);
}

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number } | null)?.code === 11000;
}

/**
 * Every client starts the game at once, so only the first write may create it. When the filter no
 * longer matches, the upsert collides with the existing `_id` instead of dealing a second game.
 */
async function createOnce(
  collection: Collection<GameState>,
  current: GameState | null,
  next: GameState,
): Promise<GameState> {
  try {
    await collection.replaceOne({ _id: 0, last_updated: current?.last_updated ?? -1 }, next, {
      upsert: true,
    });
    return next;
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    const winner = parseGameState(await collection.findOne(ROOM_DOCUMENT_FILTER));
    if (!winner || !sameSeats(winner.tokenHashes, next.tokenHashes ?? {})) throw error;
    return winner;
  }
}

async function newRoom(data: NewRoomRequest): Promise<GameState[] | undefined> {
  try {
    return await withClient(async (client) => {
      const collection = client
        .db("stupefy")
        .collection<GameState>(normalizeRoomKey(data.room)) as Collection<GameState>;

      const parsed = parseGameState(await collection.findOne(ROOM_DOCUMENT_FILTER));
      const current = parsed ? applyGameRoomLifecycle(parsed) : null;

      if (
        current &&
        isGameRoomActive(current) &&
        sameSeats(current.tokenHashes, data.tokenHashes)
      ) {
        return [current];
      }

      const now = Date.now();
      const nextState = applyGameRoomLifecycle({
        ...initialise(data.players),
        _id: 0,
        createdAt: current?.createdAt ?? now,
        last_updated: now,
        sourceWaitingRoom: data.sourceWaitingRoom ?? data.room,
        startedAt: current?.startedAt ?? now,
        status: "active",
        tokenHashes: data.tokenHashes,
      });

      return [await createOnce(collection, parsed, nextState)];
    });
  } catch (error) {
    console.error("[new-room] Failed to create or load game room.", {
      error,
      room: data.room,
      sourceWaitingRoom: data.sourceWaitingRoom ?? data.room,
    });
    return undefined;
  }
}

export { newRoom };
