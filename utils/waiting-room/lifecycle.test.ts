import { describe, expect, test } from "bun:test";
import { areAllPlayersReady, ensureReadyMap, playersForGame, prunePresence } from "./lifecycle";
import { toPublicRoom } from "./public-room";

describe("waiting-room lifecycle helpers", () => {
  test("prunePresence removes stale sessions and preserves active ones", () => {
    const originalNow = Date.now;
    Date.now = () => 20_000;

    const room = prunePresence({
      active: { fresh: "fresh", stale: "stale" },
      activeUpdatedAt: { fresh: 19_000, stale: 1_000 },
      chat: [],
      passwordHash: false,
      players: [{ id: 11, name: "Ada" }],
      roomName: "Table",
    });

    Date.now = originalNow;

    expect(room.active).toEqual({ fresh: "fresh" });
    expect(room.activeUpdatedAt).toEqual({ fresh: 19_000 });
  });

  test("ensureReadyMap and areAllPlayersReady align with the player list", () => {
    const room = {
      chat: [],
      passwordHash: false as const,
      players: [
        { id: 11, name: "Ada" },
        { id: 22, name: "Bea" },
      ],
      ready: { "11": true, "99": true },
      roomName: "Table",
    };

    expect(ensureReadyMap(room)).toEqual({ "11": true, "22": false });
    expect(areAllPlayersReady(room)).toBe(false);
    expect(areAllPlayersReady({ ...room, ready: { "11": true, "22": true } })).toBe(true);
  });

  test("playersForGame gives every player an empty seat", () => {
    const players = playersForGame({
      chat: [],
      passwordHash: false as const,
      players: [{ id: 11, name: "Ada" }],
      roomName: "Table",
    });

    expect(players).toEqual([
      {
        character: [],
        hand: [],
        id: 11,
        name: "Ada",
        power: [],
        tableau: [],
      },
    ]);
  });

  test("toPublicRoom leaves out the password hash, session ids and player tokens", () => {
    const room = toPublicRoom({
      active: { "session-a": 11, "session-b": 11 },
      chat: [],
      passwordHash: "scrypt$SECRET",
      players: [{ id: 11, name: "Ada" }],
      roomName: "Table",
      tokenHashes: { "11": "SECRET" },
    });

    expect(room).toMatchObject({ activePlayerIds: [11], hasPassword: true });
    expect(JSON.stringify(room)).not.toMatch(/SECRET|session-/);
  });
});
