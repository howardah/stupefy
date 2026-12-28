import { afterAll, beforeEach, expect, test } from "bun:test";
import { useTestDatabase } from "../../fixtures/test-database";
import { createCommandTestGame } from "../gameplay/test-helpers";
import { WAITING_ROOM_IDLE_TTL_MS } from "../room-lifecycle";
import { setDatabase } from "../storage/database";
import { saveGameRoom } from "../storage/game-rooms";
import type { WaitingRoomState } from "../types";
import { listOpenWaitRooms } from "./queries";
import { saveWaitingRoom } from "./repository";

beforeEach(async () => {
  await useTestDatabase();
});
afterAll(() => setDatabase(undefined));

function saveRoom(changes: Partial<WaitingRoomState> = {}) {
  const roomName = changes.roomName ?? "Hall";
  return saveWaitingRoom(roomName, null, {
    chat: [],
    last_updated: Date.now(),
    passwordHash: false,
    players: [{ id: 11, name: "Ann" }],
    roomName,
    status: "waiting",
    tokenHashes: { "11": "hash" },
    ...changes,
  });
}

test("a new room is listed even if an old game with the same name never ended", async () => {
  await saveGameRoom("Hall", null, { ...createCommandTestGame(), status: "active" });
  await saveRoom();
  expect(await listOpenWaitRooms()).toMatchObject([{ playerCount: 1, roomName: "Hall" }]);
});

test("rooms that started, expired or need a password are not listed", async () => {
  await saveRoom({ roomName: "Started", status: "in-game" });
  await saveRoom({ passwordHash: "x", roomName: "Private" });
  await saveRoom({ last_updated: Date.now() - WAITING_ROOM_IDLE_TTL_MS - 1, roomName: "Old" });
  expect(await listOpenWaitRooms()).toEqual([]);
});

test("the newest rooms come first", async () => {
  await saveRoom({ last_updated: Date.now() - 5000, roomName: "First" });
  await saveRoom({ roomName: "Second" });
  expect((await listOpenWaitRooms()).map((room) => room.roomName)).toEqual(["Second", "First"]);
});
