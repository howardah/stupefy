import { afterAll, describe, expect, test } from "bun:test";
import { useTestDatabase } from "../fixtures/test-database";
import { createPlayerToken, hashToken } from "./auth/credentials";
import { createCommandTestGame, findPlayer } from "./gameplay/test-helpers";
import { conflictRoom } from "./request-error";
import type { RoomError } from "./room-error";
import { setDatabase } from "./storage/database";
import { readGameRoom, saveGameRoom } from "./storage/game-rooms";
import { getPlayerGame, runPlayerCommand } from "./stupefyDB";
import type { CharacterCard, GameState } from "./types";

const HIDDEN = { revealAll: false };
const ROOM = "Hall";

async function setUp(prepare: (game: GameState) => void = () => {}) {
  const game = createCommandTestGame();
  const now = Date.now();
  Object.assign(game, { createdAt: now, last_updated: now, status: "active" });
  const tokens = new Map(game.players.map((player) => [player.id, createPlayerToken()]));
  game.tokenHashes = Object.fromEntries([...tokens].map(([id, token]) => [id, hashToken(token)]));
  prepare(game);

  const { database, hooks } = await useTestDatabase();
  await saveGameRoom(ROOM, null, game);
  return {
    database,
    game,
    hooks,
    seat: (playerId: number) => ({ playerId, room: ROOM, token: tokens.get(playerId) }),
    stored: async () => (await readGameRoom(ROOM))!,
  };
}

afterAll(() => setDatabase(undefined));

describe("checking in", () => {
  test("loading the game records the player without counting as a move", async () => {
    const { game, seat, stored } = await setUp();
    const view = await getPlayerGame(seat(22), HIDDEN);

    expect((await stored()).lastSeen?.["22"]).toBeGreaterThan(0);
    expect((await stored()).last_updated).toBe(game.last_updated);
    expect(view.lastSeen).toBeUndefined();
  });

  test("an absent player is reported, can be skipped, and is welcome back", async () => {
    const { database, seat, stored } = await setUp((draft) => {
      draft.turn = 22;
    });
    await database.recordCheckIn("hall", 22, 1);
    expect((await getPlayerGame(seat(11), HIDDEN)).awayPlayers).toEqual([22]);

    await runPlayerCommand(seat(11), { type: "skip-absent", playerId: 22 }, HIDDEN);
    expect((await stored()).turn).toBe(33);
    expect((await getPlayerGame(seat(22), HIDDEN)).awayPlayers).toEqual([]);
  });

  test("a finished game can still be read", async () => {
    const { seat } = await setUp((draft) => {
      draft.status = "finished";
      draft.outcome = { side: "ministry", winners: [11, 33] };
    });
    expect((await getPlayerGame(seat(22), HIDDEN)).outcome?.side).toBe("ministry");
  });
});

describe("saving moves", () => {
  test("two draws sent at once give two cards", async () => {
    const { game, seat, stored } = await setUp();
    const before = findPlayer(game, game.turn).hand.length;
    const draw = () => runPlayerCommand(seat(game.turn), { type: "deck", pile: "draw" }, HIDDEN);

    await Promise.all([draw(), draw()]);

    expect(findPlayer(await stored(), game.turn).hand).toHaveLength(before + 2);
  });

  test("two players choosing characters from the same version both keep their choice", async () => {
    const { game, seat, stored } = await setUp((draft) => {
      for (const [index, player] of draft.players.entries()) {
        player.character = [
          { ...(player.character as CharacterCard), fileName: `choice_${index}` },
          player.character as CharacterCard,
        ];
      }
    });
    const chosen = game.players.slice(0, 2);

    await Promise.all(
      chosen.map((player, index) =>
        runPlayerCommand(
          seat(player.id),
          { type: "choose-character", fileName: `choice_${index}` },
          HIDDEN,
        ),
      ),
    );

    for (const [index, player] of chosen.entries()) {
      expect(findPlayer(await stored(), player.id).character).toMatchObject({
        fileName: `choice_${index}`,
      });
    }
  });

  test("a move that keeps losing reports a conflict with the latest table", async () => {
    const { game, hooks, seat, stored } = await setUp();
    hooks.beforeSave = async () => {
      hooks.beforeSave = undefined;
      const latest = await stored();
      await saveGameRoom(ROOM, latest, { ...latest, last_updated: latest.last_updated! + 1 });
      hooks.beforeSave = beforeSave;
    };
    const { beforeSave } = hooks;

    const move = runPlayerCommand(seat(game.turn), { type: "deck", pile: "draw" }, HIDDEN);
    const error = (await move.catch((reason: unknown) => reason)) as RoomError;

    expect(error.statusCode).toBe(409);
    expect(error.message).toContain("The table changed");
    // The route sends `data` inside the response body, which the browser reads as `error.data`.
    expect(conflictRoom({ data: { data: error.data } })?.last_updated).toBe(
      (await stored()).last_updated,
    );
  });
});
