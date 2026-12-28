import { describe, expect, test } from "bun:test";
import type { CharacterCard, GameState } from "../types";
import { AWAY_AFTER_MS, getAwaitedPlayers, getAwayPlayers } from "./absence";
import { createBoardViewState } from "./bootstrap";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "./test-helpers";

const skipBea = { type: "skip-absent", playerId: 22 } as const;
const awaited = (game: GameState) =>
  getAwaitedPlayers(createBoardViewState(game, { id: 11, room: "" }));

function gameWithoutBea() {
  return { ...createCommandTestGame(), awayPlayers: [22] };
}

test("a player is away once their browser stops checking in", () => {
  const now = 1_000_000;
  const game = createCommandTestGame();
  game.last_updated = now - 5000;
  game.lastSeen = { "11": now - 1000, "22": now - AWAY_AFTER_MS - 1 };

  // Player 33 was never seen, so the time of the last move counts.
  expect(getAwayPlayers(game, now)).toEqual([22]);
  expect(getAwayPlayers(game, now + AWAY_AFTER_MS)).toEqual([11, 22, 33]);
});

describe("continuing without an absent player", () => {
  test("their attack prompt is answered by taking the hit", () => {
    const { state } = play(
      gameWithoutBea(),
      [11, { type: "hand", cardId: 9, playerId: 11 }],
      [11, { type: "character", playerId: 22 }],
      [33, skipBea],
    );

    expect(findPlayer(state, 22).character).toMatchObject({ health: 3 });
    expect(awaited(state)).toEqual([11]);
    expect(state.log?.at(-1)?.message).toContain("Bea is away");
  });

  test("their turn is ended within the hand limit", () => {
    const game = gameWithoutBea();
    game.turn = 22;
    giveCharacter(game, 22, "bellatrix_lestrange", 2).hand = [60, 61, 62, 63].map((id) =>
      testCard(id, "accio"),
    );

    const { alerts, state } = play(game, [11, skipBea]);
    expect(alerts).toEqual([]);
    expect(state.turn).toBe(33);
    expect(findPlayer(state, 22).hand).toHaveLength(2);
    expect(state.deck.discards).toHaveLength(game.deck.discards.length + 2);
  });

  test("Azkaban and the turn it may cost are both settled", () => {
    const game = gameWithoutBea();
    findPlayer(game, 22).tableau = [testCard(64, "azkaban")];

    const { state } = play(game, [11, { type: "end-turn" }], [11, skipBea]);
    expect(state.turn).toBe(33);
    expect(state.turnCycle.phase).toBe("initial");
  });

  test("a character is picked for them", () => {
    const game = gameWithoutBea();
    const bea = findPlayer(game, 22);
    bea.character = [bea.character as CharacterCard];

    const { state } = play(game, [11, skipBea]);
    expect(Array.isArray(findPlayer(state, 22).character)).toBe(false);
  });

  test("connected players, and those nobody is waiting for, cannot be skipped", () => {
    const present = createCommandTestGame();
    present.turn = 22;
    expect(play(present, [11, skipBea])).toEqual({
      alerts: ["That player is still at the table."],
      state: present,
    });

    const notTheirTurn = gameWithoutBea();
    expect(play(notTheirTurn, [11, skipBea])).toEqual({
      alerts: ["The game is not waiting for Bea."],
      state: notTheirTurn,
    });
  });
});

test("results never wait for the player they are about", () => {
  const { state } = play(
    createCommandTestGame(),
    [11, { type: "hand", cardId: 9, playerId: 11 }],
    [11, { type: "character", playerId: 22 }],
    [22, { type: "popup", action: "takeHit", index: 0 }],
  );

  expect(state.events).toEqual([]);
  expect(state.log).toHaveLength(1);
  expect(play(state, [11, { type: "end-turn" }]).state.turn).toBe(22);
});
