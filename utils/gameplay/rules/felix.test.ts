import { describe, expect, test } from "bun:test";
import type { GameState } from "../../types";
import { countAllCards } from "../core";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";
import type { GameplayCommand } from "../commands/types";

/** Every command is applied to a fresh copy of the saved game, as on the server. */
function fireFelix(game: GameState, ...targets: number[]) {
  findPlayer(game, 11).hand = [testCard(60, "stupefy"), testCard(61, "felix_felicis")];
  const aim = targets.map((playerId): [number, GameplayCommand] => [
    11,
    { type: "character", playerId },
  ]);
  return play(
    game,
    [11, { type: "hand", cardId: 60, playerId: 11 }],
    [11, { type: "hand", cardId: 61, playerId: 11 }],
    ...aim,
    [11, { type: "popup", action: "shoot", index: 0 }],
  ).state;
}

const healthOf = (state: GameState, id: number) =>
  (findPlayer(state, id).character as { health: number }).health;

describe("Felix Felicis", () => {
  test("one target loses 2 health", () => {
    const state = fireFelix(createCommandTestGame(), 22);
    expect(healthOf(state, 22)).toBe(2);
    expect(state.turnCycle).toMatchObject({ felix: [], phase: "initial" });
  });

  test("two targets lose 1 each", () => {
    const state = fireFelix(createCommandTestGame(), 22, 33);
    expect([healthOf(state, 22), healthOf(state, 33)]).toEqual([3, 2]);
  });

  test("a double hit kills a player with 1 health, whose health stops at 0", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 22, "bellatrix_lestrange", 1);
    const state = fireFelix(game, 22);

    expect(healthOf(state, 22)).toBe(0);
    expect(state.deadPlayers).toEqual([22]);
  });

  test("Lily can still answer when Felix kills someone", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 22, "bellatrix_lestrange", 1);
    giveCharacter(game, 33, "lily_potter", 3);
    const state = fireFelix(game, 22);
    expect(state.turnCycle.phase).toBe("death");

    const saved = play(state, [33, { type: "popup", action: "lily_yes", index: 0 }]).state;
    expect(healthOf(saved, 22)).toBe(1);
    expect(saved.turnCycle.phase).toBe("initial");
  });

  test("Felix leaves the game, the Stupefy is discarded and nothing else goes missing", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 22, "arthur_weasley");
    findPlayer(game, 11).hand = [testCard(60, "stupefy"), testCard(61, "felix_felicis")];
    const before = countAllCards(game).length;
    const state = fireFelix(game, 22);

    expect(JSON.stringify(state)).not.toContain("felix_felicis");
    expect(state.deck.discards[0]?.id).toBe(60);
    expect(countAllCards(state)).toMatchObject({ duplicates: 0, length: before - 1 });
  });

  test("all three Deathly Hallows are full protection", () => {
    const game = createCommandTestGame();
    findPlayer(game, 22).tableau = [
      testCard(62, "elder_wand"),
      testCard(63, "invisibility_cloak"),
      testCard(64, "resurrection_stone"),
    ];
    // The sample game's player 11 is Dumbledore, whose turn would switch the Hallows off.
    giveCharacter(game, 11, "arthur_weasley");
    expect(healthOf(fireFelix(game, 22), 22)).toBe(4);
  });
});
