import type { MongoClient } from "mongodb";
import { expect, test } from "bun:test";
import { createFakeCollection } from "../../fixtures/fake-mongo";
import { findOpenRooms } from "./queries";

function clientWith(room: Record<string, unknown>, game: Record<string, unknown> | null) {
  const databases: Record<string, ReturnType<typeof createFakeCollection>> = {
    stupefy: createFakeCollection(game),
    waiting_room: createFakeCollection(room),
  };
  return {
    db: (name: string) => ({
      collection: () => databases[name]!.collection,
      listCollections: () => ({ toArray: async () => [{ name: "hall" }] }),
    }),
  } as unknown as MongoClient;
}

function waitingRoom(changes: Record<string, unknown> = {}) {
  return {
    _id: 0,
    chat: [],
    last_updated: Date.now(),
    passwordHash: false,
    players: [{ id: 11, name: "Ann" }],
    roomName: "Hall",
    status: "waiting",
    tokenHashes: { "11": "hash" },
    ...changes,
  };
}

test("a new room is listed even if an old game with the same name never ended", async () => {
  const oldGame = { _id: 0, last_updated: Date.now(), players: [], status: "active" };
  const rooms = await findOpenRooms(clientWith(waitingRoom(), oldGame));
  expect(rooms).toMatchObject([{ playerCount: 1, roomName: "Hall" }]);
});

test("rooms that have started, or need a password, are not listed", async () => {
  expect(await findOpenRooms(clientWith(waitingRoom({ status: "in-game" }), null))).toEqual([]);
  expect(await findOpenRooms(clientWith(waitingRoom({ passwordHash: "x" }), null))).toEqual([]);
});
