import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openLocalD1 } from "../../fixtures/local-d1";
import { createPlayerToken, hashToken } from "../auth/credentials";
import type { WaitingRoomState } from "../types";
import { startWaitRoomGame } from "../waiting-room/commands";
import { readWaitingRoom, saveWaitingRoom } from "../waiting-room/repository";
import { readDatabaseConfig } from "./config";
import { createD1Database } from "./d1-database";
import { setDatabase } from "./database";
import { readGameRoom } from "./game-rooms";
import { openDatabase } from "./open-database";
import { CHECK_IN_TTL_MS, type RoomDatabase, type RoomRecord } from "./types";

const directory = await mkdtemp(join(tmpdir(), "stupefy-storage-"));
const localD1 = await openLocalD1();
afterAll(() => Promise.all([localD1.dispose(), rm(directory, { recursive: true })]));

/** SQLite and D1 always run. The others need a server: see "Testing the databases" in the README. */
const DATABASES = {
  d1: "d1",
  mongodb: process.env.TEST_MONGO_URL,
  postgres: process.env.TEST_POSTGRES_URL,
  sqlite: `sqlite://${join(directory, "nested", "test.db")}`,
};

async function open(url: string): Promise<RoomDatabase> {
  return url === "d1"
    ? createD1Database(localD1.binding)
    : openDatabase(readDatabaseConfig({ DATABASE_URL: url }));
}

function record(changes: Partial<RoomRecord> = {}): RoomRecord {
  return {
    isOpen: false,
    key: "hall",
    purgeAt: Date.now() + 1000,
    state: { name: "It's a “Hall” 😀", nested: { list: [1, null] } },
    version: Date.now(),
    ...changes,
  };
}

function waitingRoom(changes: Partial<WaitingRoomState> = {}): WaitingRoomState {
  return {
    chat: [],
    last_updated: Date.now(),
    passwordHash: false,
    players: [{ id: 1, name: "Ann" }],
    roomName: "Busy Hall",
    status: "waiting",
    tokenHashes: {},
    ...changes,
  };
}

for (const [name, url] of Object.entries(DATABASES)) {
  describe.skipIf(!url)(`${name} storage`, () => {
    let database: RoomDatabase;

    beforeAll(async () => {
      database = await open(url!);
      setDatabase(database);
    });
    beforeEach(() => database.deleteExpired(Number.MAX_SAFE_INTEGER));
    afterAll(async () => {
      await database.deleteExpired(Number.MAX_SAFE_INTEGER);
      setDatabase(undefined);
      await database.close();
    });

    test("a room comes back exactly as it was saved", async () => {
      const saved = record();
      expect(await database.games.find("hall")).toBeNull();
      expect(await database.games.insert(saved)).toBe(true);
      expect(await database.games.find("hall")).toEqual(saved.state);
      expect(await database.waitingRooms.find("hall")).toBeNull();
    });

    test("only the first of two rooms with one name is created", async () => {
      const inserts = [1, 2, 3].map((id) => database.games.insert(record({ state: { id } })));
      const results = await Promise.all(inserts);

      expect(results.filter(Boolean)).toHaveLength(1);
      expect(await database.games.find("hall")).toEqual({ id: results.indexOf(true) + 1 });
    });

    test("only one of several saves over the same version goes through", async () => {
      await database.games.insert(record({ version: 1 }));
      const saves = [1, 2, 3].map((id) =>
        database.games.replace(record({ state: { id }, version: 2 }), 1),
      );
      const results = await Promise.all(saves);

      expect(results.filter(Boolean)).toHaveLength(1);
      expect(await database.games.find("hall")).toEqual({ id: results.indexOf(true) + 1 });
      expect(await database.games.replace(record({ key: "missing", version: 2 }), 1)).toBe(false);
    });

    test("only open rooms are listed, and closing one removes it", async () => {
      await database.waitingRooms.insert(record({ isOpen: true, state: { id: 1 }, version: 1 }));
      await database.waitingRooms.insert(record({ key: "private" }));
      expect(await database.waitingRooms.listOpen()).toEqual([{ id: 1 }]);

      await database.waitingRooms.replace(record({ version: 2 }), 1);
      expect(await database.waitingRooms.listOpen()).toEqual([]);
    });

    test("check-ins keep the latest time for each player and room", async () => {
      const now = Date.now();
      await database.recordCheckIn("hall", 11, now - 5000);
      await database.recordCheckIn("hall", 22, now);
      await database.recordCheckIn("hall", 11, now);
      await database.recordCheckIn("other", 33, now);
      expect(await database.readCheckIns("hall")).toEqual({ "11": now, "22": now });
    });

    test("expired rooms and old check-ins are deleted, and nothing else", async () => {
      const now = Date.now();
      await database.games.insert(record({ key: "old", purgeAt: now }));
      await database.games.insert(record({ key: "current", purgeAt: now + 1 }));
      await database.waitingRooms.insert(record({ key: "old", purgeAt: now }));
      await database.recordCheckIn("hall", 11, now - CHECK_IN_TTL_MS);
      await database.recordCheckIn("hall", 22, now);

      await database.deleteExpired(now);
      expect(await database.games.find("old")).toBeNull();
      expect(await database.games.find("current")).not.toBeNull();
      expect(await database.waitingRooms.find("old")).toBeNull();
      expect(await database.readCheckIns("hall")).toEqual({ "22": now });
    });

    test("opening it again keeps the rooms", async () => {
      await database.games.insert(record());
      const second = await open(url!);
      expect(await second.games.find("hall")).not.toBeNull();
      await second.close();
    });

    test("players starting the same game at once all get that game", async () => {
      const tokens = new Map([1, 2, 3].map((id) => [id, createPlayerToken()]));
      // This name used to be stored under a different key than the one players look up.
      const room = "Plan B C";
      const seats = [...tokens].map(([playerId, token]) => ({ playerId, room, token }));
      await saveWaitingRoom(
        room,
        null,
        waitingRoom({
          players: seats.map(({ playerId }) => ({ id: playerId, name: `P${playerId}` })),
          ready: { "1": true, "2": true, "3": true },
          tokenHashes: Object.fromEntries([...tokens].map(([id, token]) => [id, hashToken(token)])),
        }),
      );

      const games = await Promise.all(seats.map((seat) => startWaitRoomGame(seat)));
      const saved = await readGameRoom(room);

      expect(saved?.deck.cards.length).toBeGreaterThan(0);
      for (const game of games) expect(game.deck).toEqual(saved!.deck);
      expect((await readWaitingRoom(room))?.status).toBe("in-game");
    });

    // Only a Worker can reach D1, so other processes have nothing to connect to.
    test.skipIf(name === "d1")(
      "no save is lost between separate processes",
      async () => {
        await saveWaitingRoom("Busy Hall", null, waitingRoom());
        const script = join(import.meta.dir, "../../fixtures/storage-worker.ts");
        const workers = [100, 200, 300, 400].map((firstId) =>
          Bun.spawn(["bun", script, url!, String(firstId), "25"], { stderr: "inherit" }),
        );

        expect(await Promise.all(workers.map((worker) => worker.exited))).toEqual([0, 0, 0, 0]);
        const ids = (await readWaitingRoom("Busy Hall"))!.players.map((player) => player.id);
        expect(ids).toHaveLength(101);
        expect(new Set(ids).size).toBe(101);
      },
      30_000,
    );
  });
}
