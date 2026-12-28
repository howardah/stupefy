import type { Collection } from "mongodb";
import { describe, expect, test } from "bun:test";
import { createFakeCollection } from "../fixtures/fake-mongo";
import { createPlayerToken, hashToken } from "./auth/credentials";
import { createCommandTestGame, findPlayer } from "./gameplay/test-helpers";
import { conflictRoom } from "./request-error";
import type { RoomError } from "./room-error";
import { applyToLatest } from "./stupefyDB";
import type { CharacterCard, GameState } from "./types";

const HIDDEN = { revealAll: false };

function setUp(prepare: (game: GameState) => void = () => {}) {
  const game = createCommandTestGame();
  const now = Date.now();
  Object.assign(game, {
    createdAt: now,
    expiresAt: undefined,
    last_updated: now,
    status: "active",
  });
  const tokens = new Map(game.players.map((player) => [player.id, createPlayerToken()]));
  game.tokenHashes = Object.fromEntries([...tokens].map(([id, token]) => [id, hashToken(token)]));
  prepare(game);

  const fake = createFakeCollection(game as unknown as Record<string, unknown>);
  return {
    fake,
    game,
    collection: fake.collection as unknown as Collection<GameState>,
    seat: (playerId: number) => ({ playerId, room: "Hall", token: tokens.get(playerId) }),
    stored: () => fake.current() as unknown as GameState,
  };
}

describe("saving moves", () => {
  test("two draws sent at once give two cards", async () => {
    const { collection, game, seat, stored } = setUp();
    const before = findPlayer(game, game.turn).hand.length;
    const draw = () =>
      applyToLatest(collection, seat(game.turn), { type: "deck", pile: "draw" }, HIDDEN);

    await Promise.all([draw(), draw()]);

    expect(findPlayer(stored(), game.turn).hand).toHaveLength(before + 2);
  });

  test("two players choosing characters from the same version both keep their choice", async () => {
    const { collection, game, seat, stored } = setUp((draft) => {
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
        applyToLatest(
          collection,
          seat(player.id),
          { type: "choose-character", fileName: `choice_${index}` },
          HIDDEN,
        ),
      ),
    );

    for (const [index, player] of chosen.entries()) {
      expect(findPlayer(stored(), player.id).character).toMatchObject({
        fileName: `choice_${index}`,
      });
    }
  });

  test("a move that keeps losing reports a conflict with the latest table", async () => {
    const { collection, fake, game, seat, stored } = setUp();
    fake.hooks.beforeWrite = () => {
      const latest = stored();
      fake.set({ ...latest, last_updated: latest.last_updated! + 1 });
    };

    const move = applyToLatest(collection, seat(game.turn), { type: "deck", pile: "draw" }, HIDDEN);
    const error = (await move.catch((reason: unknown) => reason)) as RoomError;

    expect(error.statusCode).toBe(409);
    expect(error.message).toContain("The table changed");
    // The route sends `data` inside the response body, which the browser reads as `error.data`.
    expect(conflictRoom({ data: { data: error.data } })?.last_updated).toBe(stored().last_updated);
  });
});
