import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { useTestDatabase } from "../../fixtures/test-database";
import { setDatabase } from "../storage/database";
import type { WaitingRoomState } from "../types";
import { readWaitingRoom, saveWaitingRoom, updateWaitingRoom } from "./repository";

function room(): WaitingRoomState {
  return {
    chat: [],
    last_updated: Date.now(),
    passwordHash: false,
    players: [{ id: 11, name: "Ada" }],
    roomName: "Hall",
    status: "waiting",
    tokenHashes: { "11": "hash" },
  };
}

beforeEach(async () => {
  await useTestDatabase();
});
afterAll(() => setDatabase(undefined));

describe("saving waiting rooms", () => {
  test("only one of two saves based on the same copy goes through", async () => {
    await saveWaitingRoom("Hall", null, room());
    const copy = await readWaitingRoom("Hall");

    expect(await saveWaitingRoom("Hall", copy, copy!)).not.toBeNull();
    expect(await saveWaitingRoom("Hall", copy, copy!)).toBeNull();
  });

  test("changes made at the same time are all kept", async () => {
    await saveWaitingRoom("Hall", null, room());
    const join = (id: number) =>
      updateWaitingRoom("Hall", (current) => ({
        ...current!,
        players: [...current!.players, { id, name: `Player ${id}` }],
      }));

    await Promise.all([join(22), join(33), join(44)]);

    const saved = await readWaitingRoom("Hall");
    expect(saved!.players.map((player) => player.id).sort()).toEqual([11, 22, 33, 44]);
  });

  test("two people creating the same room do not overwrite each other", async () => {
    const saves = await Promise.all([
      saveWaitingRoom("Hall", null, room()),
      saveWaitingRoom("Hall", null, { ...room(), roomName: "Second" }),
    ]);

    expect(saves.filter(Boolean)).toHaveLength(1);
    expect((await readWaitingRoom("Hall"))?.roomName).toBe("Hall");
  });
});
