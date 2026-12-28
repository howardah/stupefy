import { describe, expect, test } from "bun:test";
import { createFakeCollection } from "../../fixtures/fake-mongo";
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

function asDoc(value: WaitingRoomState) {
  return { ...value, _id: 0 } as unknown as Record<string, unknown>;
}

describe("saving waiting rooms", () => {
  test("only one of two saves based on the same copy goes through", async () => {
    const { client } = createFakeCollection(asDoc(room()));
    const copy = await readWaitingRoom(client, "Hall");

    expect(await saveWaitingRoom(client, "Hall", copy, copy!)).not.toBeNull();
    expect(await saveWaitingRoom(client, "Hall", copy, copy!)).toBeNull();
  });

  test("changes made at the same time are all kept", async () => {
    const { client } = createFakeCollection(asDoc(room()));
    const join = (id: number) =>
      updateWaitingRoom(client, "Hall", (current) => ({
        ...current!,
        players: [...current!.players, { id, name: `Player ${id}` }],
      }));

    await Promise.all([join(22), join(33), join(44)]);

    const saved = await readWaitingRoom(client, "Hall");
    expect(saved!.players.map((player) => player.id).sort()).toEqual([11, 22, 33, 44]);
  });

  test("two people creating the same room do not overwrite each other", async () => {
    const { client, current } = createFakeCollection();
    const saves = await Promise.all([
      saveWaitingRoom(client, "Hall", null, room()),
      saveWaitingRoom(client, "Hall", null, { ...room(), roomName: "Second" }),
    ]);

    expect(saves.filter(Boolean)).toHaveLength(1);
    expect(current()?.roomName).toBe("Hall");
  });
});
