import { describe, expect, test } from "bun:test";
import type { CharacterPowerName, GameState, House } from "../../types";
import { createPlayerView } from "../player-view";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";
import type { GameplayCommand } from "../commands/types";

/** Each test quotes the printed card. Ada (11) is the active player; Bea is 22 and Cat is 33. */
const TAKE_HIT: GameplayCommand = { type: "popup", action: "takeHit", index: 0 };
const pick = (playerId: number, cardId: number): [number, GameplayCommand] => [
  playerId,
  { type: "hand", cardId, playerId },
];
const aim = (playerId: number, target: number): [number, GameplayCommand] => [
  playerId,
  { type: "character", playerId: target },
];
const cardFrom = (id: number, house: House) => ({ ...testCard(id, "accio"), house });
const healthOf = (game: GameState, id: number) =>
  [findPlayer(game, id).character].flat()[0]!.health;

/** Nobody has a role, so a death never ends the game. */
function gameWith(id: number, name: CharacterPowerName, health = 4) {
  const game = createCommandTestGame();
  for (const player of game.players) {
    player.role = undefined;
    player.power = [];
    player.tableau = [];
  }
  giveCharacter(game, id, name, health);
  return game;
}

/** Ada fires Stupefy at Bea. */
function attack(game: GameState) {
  findPlayer(game, 11).hand.push(testCard(90, "stupefy"));
  return play(game, pick(11, 90), aim(11, 22)).state;
}

test("Mad-Eye: using his magical eye, Moody can see who the Death Eaters are", () => {
  const game = createCommandTestGame();
  giveCharacter(game, 33, "mad-eye_moody");
  const roles = (viewer: number) =>
    createPlayerView(game, viewer).players.map((player) => player.role);
  expect(roles(33)).toEqual(["minister", "death eater", "auror"]);

  findPlayer(game, 22).role = "werewolf";
  expect(roles(33)).toEqual(["minister", undefined, "auror"]);
});

describe("Dumbledore: during his turn, cards in front of other players have no effect", () => {
  const hallows = ["elder_wand", "invisibility_cloak", "resurrection_stone"];

  test.each([
    ["albus_dumbledore", 0],
    ["arthur_weasley", 1],
  ] as const)("the Hallows against %s leave %d health", (attacker, health) => {
    const game = gameWith(11, attacker);
    Object.assign(findPlayer(game, 22).character, { health: 1 });
    findPlayer(game, 22).hand = [];
    findPlayer(game, 22).tableau = hallows.map((name, index) => testCard(60 + index, name));
    expect(healthOf(play(attack(game), [22, TAKE_HIT]).state, 22)).toBe(health);
  });
});

test("Umbridge: whenever a player is eliminated, she takes in hand all the cards of that player", () => {
  const game = gameWith(33, "dolores_umbridge");
  Object.assign(findPlayer(game, 22).character, { health: 1 });
  findPlayer(game, 22).hand = [testCard(60, "accio")];
  findPlayer(game, 22).tableau = [testCard(61, "broomstick")];
  const { state } = play(attack(game), [22, TAKE_HIT]);
  const taken = findPlayer(state, 33).hand.map((card) => card.id);
  expect(taken.slice(0, 2)).toEqual([60, 61]);
});

test("Voldemort: each death unlocks two wands and heals two points, up to seven", () => {
  const game = gameWith(33, "voldemort", 3);
  Object.assign(findPlayer(game, 33).character, { maxHealth: 6 });
  Object.assign(findPlayer(game, 22).character, { health: 1 });
  findPlayer(game, 22).hand = [];
  const { state } = play(attack(game), [22, TAKE_HIT]);
  expect(findPlayer(state, 33).character).toMatchObject({ health: 5, maxHealth: 7 });
});

test("Lucius: each time another player is killed, he draws two extra cards", () => {
  const game = gameWith(33, "lucius_malfoy");
  Object.assign(findPlayer(game, 22).character, { health: 1 });
  findPlayer(game, 22).hand = [];
  const before = findPlayer(game, 33).hand.length;
  const { state } = play(attack(game), [22, TAKE_HIT]);
  expect(findPlayer(state, 33).hand).toHaveLength(before + 2);
});

test("Draco: each time he is hit by a player, he draws a card from that player's hand", () => {
  const game = gameWith(22, "draco_malfoy", 3);
  findPlayer(game, 11).hand = [testCard(60, "wizards_duel"), testCard(61, "accio")];
  findPlayer(game, 22).hand = [];
  const { state } = play(game, pick(11, 60), aim(11, 22), [22, TAKE_HIT]);
  expect(findPlayer(state, 22).hand.map((card) => card.id)).toEqual([61]);
});

describe("Hagrid: each time he plays a Butterbeer card, he gains two life points", () => {
  test.each([
    [1, 3],
    [3, 4],
  ])("from %d to %d", (health, healed) => {
    const game = gameWith(11, "rubeus_hagrid", health);
    findPlayer(game, 11).hand = [testCard(60, "butterbeer")];
    expect(healthOf(play(game, pick(11, 60), aim(11, 11)).state, 11)).toBe(healed);
  });

  test("also when it saves him from death", () => {
    const game = gameWith(22, "rubeus_hagrid", 1);
    findPlayer(game, 22).hand = [testCard(60, "butterbeer")];
    expect(healthOf(play(attack(game), [22, TAKE_HIT]).state, 22)).toBe(2);
  });
});

test("Hermione: each time she uses a card from her hand out of turn, she draws another", () => {
  const game = gameWith(22, "hermione_granger");
  findPlayer(game, 22).hand = [testCard(60, "protego")];
  const { state } = play(attack(game), pick(22, 60), [
    22,
    { type: "popup", action: "playProtego", index: 1 },
  ]);
  expect(findPlayer(state, 22).hand).toHaveLength(1);
});

describe("defending with other cards", () => {
  test.each([
    ["luna_lovegood", "honeydukes", 3],
    ["ginny_weasley", "stupefy", 4],
  ] as const)("%s can block Stupefy with %s", (name, card, health) => {
    const game = gameWith(22, name, health);
    findPlayer(game, 22).hand = [testCard(60, card)];
    const { alerts, state } = play(attack(game), pick(22, 60), [
      22,
      { type: "popup", action: "playProtego", index: 1 },
    ]);
    expect(alerts).toEqual([]);
    expect(healthOf(state, 22)).toBe(health);
  });

  test("Bellatrix needs two Protego to cancel her Stupefy, but one stops her gas", () => {
    const game = gameWith(11, "bellatrix_lestrange");
    findPlayer(game, 11).hand = [testCard(60, "garroting_gas")];
    findPlayer(game, 22).hand = [testCard(61, "protego")];
    const { alerts, state } = play(
      game,
      pick(11, 60),
      [11, { type: "table", cardId: null }],
      pick(22, 61),
      [22, { type: "popup", action: "playProtego", index: 1 }],
    );
    expect(alerts).toEqual([]);
    expect(healthOf(state, 22)).toBe(4);
  });

  test.each([
    ["S", 4, 0],
    ["G", 4, 1],
  ] as const)("Mundungus reveals a %s card", (house, health, prompts) => {
    const game = gameWith(22, "mundungus_fletcher");
    game.deck.cards.unshift(cardFrom(60, house));
    const { state } = play(attack(game), [
      22,
      { type: "popup", action: "mundungusHide", index: 2 },
    ]);
    expect(healthOf(state, 22)).toBe(health);
    expect(state.events).toHaveLength(prompts);
    expect(state.deck.discards.map((card) => card.id)).toContain(60);
  });
});
