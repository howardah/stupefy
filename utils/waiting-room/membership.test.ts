import { describe, expect, test } from "bun:test";
import { hashToken } from "../auth/credentials";
import type { WaitingRoomState } from "../types";
import { areAllPlayersReady } from "./lifecycle";
import { addPlayer, assertCanRemove, findHostId, findOwnSeat, removePlayer } from "./membership";

function room(changes: Partial<WaitingRoomState> = {}): WaitingRoomState {
  return {
    active: { a: 11, b: 22 },
    chat: [],
    passwordHash: false,
    players: [
      { id: 11, name: "Ann" },
      { id: 22, name: "Bob" },
      { id: 33, name: "Cat" },
    ],
    ready: { "11": true, "22": true, "33": false },
    roomName: "Hall",
    status: "waiting",
    tokenHashes: { "11": hashToken("ann"), "22": hashToken("bob"), "33": hashToken("cat") },
    ...changes,
  };
}

describe("rejoining", () => {
  test("a returning browser gets its own seat back", () => {
    const tokenFor = (id: number) => (id === 22 ? "bob" : undefined);
    expect(findOwnSeat(room(), "bob ", tokenFor)?.id).toBe(22);
  });

  test("the name alone, or a token for another seat, is not enough", () => {
    expect(findOwnSeat(room(), "Bob", () => undefined)).toBeUndefined();
    expect(findOwnSeat(room(), "Bob", () => "cat")).toBeUndefined();
    expect(() => addPlayer(room(), { id: 44, name: "BOB" }, "hash")).toThrow("name is taken");
  });
});

describe("leaving", () => {
  test("a room can start once an absent player is removed", () => {
    const next = removePlayer(room(), 33, "removed");

    expect(areAllPlayersReady(room())).toBe(false);
    expect(areAllPlayersReady(next)).toBe(true);
    expect(next.tokenHashes).not.toHaveProperty("33");
    expect(next.chat[0]?.text).toBe("Cat was removed by the host.");
  });

  test("the last player left has to get ready again", () => {
    const next = removePlayer(removePlayer(room(), 33, "left"), 22, "left");

    expect(next.players).toHaveLength(1);
    expect(next.active).toEqual({ a: 11 });
    expect(areAllPlayersReady(next)).toBe(false);
  });

  test("the room closes when everyone has gone", () => {
    const empty = [11, 22, 33].reduce((state, id) => removePlayer(state, id, "left"), room());
    expect(empty.status).toBe("archived");
  });
});

describe("the host", () => {
  test("is the first player who is connected", () => {
    expect(findHostId(room())).toBe(11);
    expect(findHostId(room({ active: { b: 22 } }))).toBe(22);
    expect(findHostId(room({ active: {} }))).toBe(11);
  });

  test("can only remove other players who are away", () => {
    expect(() => assertCanRemove(room(), 11, 33)).not.toThrow();
    expect(() => assertCanRemove(room(), 11, 22)).toThrow("still connected");
    expect(() => assertCanRemove(room(), 22, 33)).toThrow("Only the host");
    expect(() => assertCanRemove(room(), 11, 11)).toThrow("Leave room");
  });
});
