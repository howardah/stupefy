import type { Collection, Filter, MongoClient } from "mongodb";
import type { GameState, WaitingRoomState } from "../types";
import { createMongoClient } from "../mongo-client";
import { parseGameState, parseWaitingRoomState } from "../parsers";
import { normalizeRoomKey } from "../room";
import { RoomError } from "../room-error";
import { normalizeGameRoom, prunePresence } from "./lifecycle";

const MAX_WRITE_ATTEMPTS = 10;
const ROOM_DOCUMENT_FILTER = { _id: 0 };
type WaitingRoomRecord = WaitingRoomState & { _id: number };
type GameRoomRecord = GameState & { _id: number };

async function withClient<T>(runner: (client: MongoClient) => Promise<T>): Promise<T> {
  const client = createMongoClient();

  try {
    await client.connect();
    return await runner(client);
  } finally {
    await client.close();
  }
}

async function getWaitingCollection(
  client: MongoClient,
  room: string,
): Promise<Collection<WaitingRoomRecord>> {
  return client.db("waiting_room").collection<WaitingRoomRecord>(normalizeRoomKey(room));
}

async function getGameCollection(
  client: MongoClient,
  room: string,
): Promise<Collection<GameRoomRecord>> {
  return client.db("stupefy").collection<GameRoomRecord>(normalizeRoomKey(room));
}

async function listWaitingCollectionNames(client: MongoClient): Promise<string[]> {
  const collections = await client.db("waiting_room").listCollections().toArray();
  return collections
    .map((collection) => collection.name)
    .filter((name): name is string => typeof name === "string" && name.length > 0);
}

async function readWaitingRoom(
  client: MongoClient,
  room: string,
): Promise<WaitingRoomState | null> {
  const collection = await getWaitingCollection(client, room);
  const parsed = parseWaitingRoomState(await collection.findOne(ROOM_DOCUMENT_FILTER));
  return parsed ? prunePresence(parsed) : null;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number } | null)?.code === 11000;
}

/**
 * Saves only over the copy the change was based on (`previous`, or null for a room that did not
 * exist). Returns null when someone else saved first. Replacing the whole document also drops the
 * plain `password` that old rooms kept.
 */
async function saveWaitingRoom(
  client: MongoClient,
  room: string,
  previous: WaitingRoomState | null,
  nextState: WaitingRoomState,
): Promise<WaitingRoomState | null> {
  const collection = await getWaitingCollection(client, room);
  const next = {
    ...prunePresence(nextState),
    _id: 0,
    revision: (previous?.revision ?? 0) + 1,
  };

  if (previous) {
    // `null` also matches rooms saved before revisions existed.
    const filter = { _id: 0, revision: previous.revision ?? null } as Filter<WaitingRoomRecord>;
    const { matchedCount } = await collection.replaceOne(filter, next);
    return matchedCount === 1 ? next : null;
  }

  try {
    await collection.insertOne(next);
    return next;
  } catch (error) {
    if (isDuplicateKeyError(error)) return null;
    throw error;
  }
}

/** Applies a change to the latest copy of a room, starting over if someone else saves first. */
async function updateWaitingRoom(
  client: MongoClient,
  room: string,
  change: (current: WaitingRoomState | null) => WaitingRoomState | Promise<WaitingRoomState>,
): Promise<WaitingRoomState> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const current = await readWaitingRoom(client, room);
    const next = await change(current);
    if (next === current) return current;

    const saved = await saveWaitingRoom(client, room, current, next);
    if (saved) return saved;
  }

  throw new RoomError(409, "The room is busy. Try again.");
}

async function readGameRoom(client: MongoClient, room: string): Promise<GameState | null> {
  const collection = await getGameCollection(client, room);
  const parsed = parseGameState(await collection.findOne(ROOM_DOCUMENT_FILTER));
  return normalizeGameRoom(parsed);
}

export {
  getGameCollection,
  getWaitingCollection,
  listWaitingCollectionNames,
  readGameRoom,
  readWaitingRoom,
  saveWaitingRoom,
  updateWaitingRoom,
  withClient,
};
