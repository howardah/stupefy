import { expect, test } from "bun:test";
import type { GameState } from "../../types";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";
import type { GameplayCommand } from "./types";

/** Ada (11) is the active player; Bea is 22 and Cat is 33. */
const TAKE_HIT: GameplayCommand = { type: "popup", action: "takeHit", index: 0 };
const pick = (playerId: number, cardId: number): [number, GameplayCommand] => [
  playerId,
  { type: "hand", cardId, playerId },
];
const aim = (playerId: number, target: number): [number, GameplayCommand] => [
  playerId,
  { type: "character", playerId: target },
];
const castAtTable = (cardId: number): Array<[number, GameplayCommand]> => [
  pick(11, cardId),
  [11, { type: "table", cardId: null }],
];
const logOf = (game: GameState) => (game.log ?? []).map((entry) => entry.message);

/** Ada may cast twice, and nobody has a role, so a death never ends the game. */
function attackGame() {
  const game = createCommandTestGame();
  for (const player of game.players) {
    player.role = undefined;
    player.tableau = [];
  }
  giveCharacter(game, 11, "sirius_black");
  giveCharacter(game, 22, "remus_lupin");
  giveCharacter(game, 33, "severus_snape");
  game.turnCycle.shots = 9999;
  findPlayer(game, 11).hand = [
    testCard(901, "stupefy"),
    testCard(902, "stupefy"),
    testCard(903, "garroting_gas"),
    testCard(904, "dementors"),
  ];
  findPlayer(game, 22).hand = [testCard(905, "protego")];
  findPlayer(game, 33).hand = [testCard(906, "protego")];
  return game;
}

test("a defence card picked but not played is not picked for the next attack", () => {
  const { state } = play(
    attackGame(),
    pick(11, 901),
    aim(11, 22),
    pick(22, 905),
    [22, TAKE_HIT],
    pick(11, 902),
    aim(11, 22),
  );

  expect(state.turnCycle.phase).toBe("attack");
  expect(state.turnCycle.id22?.cards ?? []).toEqual([]);
  expect(findPlayer(state, 22).hand.map((card) => card.id)).toEqual([905]);
});

test("a picked card that was stolen cannot block", () => {
  const game = attackGame();
  giveCharacter(game, 22, "draco_malfoy");
  findPlayer(game, 11).hand = [testCard(903, "garroting_gas"), testCard(907, "protego")];

  // Draco takes Ada's Protego when the gas hits him.
  const { alerts, state } = play(
    game,
    ...castAtTable(903),
    pick(11, 907),
    [22, TAKE_HIT],
    [11, { type: "popup", action: "playProtego", index: 1 }],
  );

  expect(findPlayer(state, 22).hand.map((card) => card.id)).toContain(907);
  expect(alerts).toEqual(["Choose a Protego card first."]);
});

test("a mass attack ends by naming everyone it hit", () => {
  const { state } = play(
    attackGame(),
    ...castAtTable(903),
    [11, TAKE_HIT],
    pick(22, 905),
    [22, { type: "popup", action: "playProtego", index: 1 }],
    [33, TAKE_HIT],
  );

  expect(logOf(state)).toContain("The gas is cleared. sirius_black and severus_snape were hit.");
});

test("a mass attack that everyone blocks says so", () => {
  const game = attackGame();
  findPlayer(game, 11).hand = [testCard(904, "dementors")];
  findPlayer(game, 22).hand = [testCard(908, "stupefy")];
  findPlayer(game, 33).hand = [testCard(909, "stupefy")];
  const fightOff: GameplayCommand = { type: "popup", action: "playStupefy", index: 1 };
  const { state } = play(game, ...castAtTable(904), pick(22, 908), [22, fightOff], pick(33, 909), [
    33,
    fightOff,
  ]);

  expect(logOf(state)).toContain("The Dementors have passed. Nobody was hit.");
});

test("the summary leaves out hits from an earlier attack", () => {
  const { state } = play(
    attackGame(),
    ...castAtTable(903),
    [11, TAKE_HIT],
    [22, TAKE_HIT],
    [33, TAKE_HIT],
    ...castAtTable(904),
    [22, TAKE_HIT],
    [33, TAKE_HIT],
  );

  expect(logOf(state)).toContain(
    "The Dementors have passed. remus_lupin and severus_snape were hit.",
  );
});

test("a death prompt during a mass attack does not lose the answers so far", () => {
  const game = attackGame();
  giveCharacter(game, 11, "lily_potter");
  giveCharacter(game, 22, "remus_lupin", 1);
  const { state } = play(
    game,
    ...castAtTable(903),
    [11, TAKE_HIT],
    [22, TAKE_HIT],
    [11, { type: "popup", action: "lily_yes", index: 0 }],
    [33, TAKE_HIT],
  );

  expect(logOf(state)).toContain(
    "The gas is cleared. lily_potter, remus_lupin, and severus_snape were hit.",
  );
});
