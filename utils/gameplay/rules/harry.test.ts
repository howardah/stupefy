import { expect, test } from "bun:test";
import { parseGameState } from "../../parsers";
import type { GameState } from "../../types";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

const reload = (game: GameState) => parseGameState(structuredClone(game))!;

function harryGame() {
  const game = createCommandTestGame();
  giveCharacter(game, 22, "harry_potter", 1);
  findPlayer(game, 22).hand = [];
  game.turnCycle.shots = 9;
  return game;
}

function shootHarry(game: GameState, cardId: number) {
  findPlayer(game, 11).hand = [testCard(cardId, "stupefy")];
  return reload(
    play(
      game,
      [11, { type: "hand", cardId, playerId: 11 }],
      [11, { type: "character", playerId: 22 }],
      [22, { type: "popup", action: "takeHit", index: 0 }],
    ).state,
  );
}

test("Harry survives the first lethal hit of a round and dies to the second", () => {
  const spared = shootHarry(harryGame(), 60);
  expect(spared.deadPlayers).toEqual([]);
  expect(findPlayer(spared, 22).character).toMatchObject({ health: 1, wasSpared: true });

  expect(shootHarry(spared, 61).deadPlayers).toEqual([22]);
});

test("Harry's power is ready again once his next turn starts", () => {
  const spared = shootHarry(harryGame(), 60);
  const nextTurn = reload(play(spared, [11, { type: "end-turn" }]).state);
  expect(nextTurn.turn).toBe(22);

  const { state } = play(nextTurn, [22, { type: "end-turn" }], [33, { type: "end-turn" }]);
  state.turnCycle.shots = 9;
  expect(shootHarry(state, 62).deadPlayers).toEqual([]);
});
