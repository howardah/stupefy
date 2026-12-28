import { describe, expect, test } from "bun:test";
import { getAwaitedPlayers } from "./absence";
import { createBoardViewState } from "./bootstrap";
import { getPrimaryCharacter, isAlive } from "./core";
import { createCommandTestGame, findPlayer } from "./test-helpers";

describe("a player who is still choosing a character", () => {
  const game = createCommandTestGame();
  const bea = findPlayer(game, 22);
  bea.character = [bea.character].flat();

  test("has no character yet, whatever they were dealt", () => {
    expect(bea.character).toHaveLength(1);
    expect(getPrimaryCharacter(bea)).toBeNull();
    expect(getPrimaryCharacter({ ...bea, character: [] })).toBeNull();
  });

  test("is alive, and is who the game waits for", () => {
    expect(isAlive(bea, [])).toBe(true);
    expect(getAwaitedPlayers(createBoardViewState(game, { id: 11, room: "" }))).toEqual([22]);
  });
});
