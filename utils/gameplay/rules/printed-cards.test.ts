import { describe, expect, test } from "bun:test";
import { CHARACTER_CATALOG } from "../../game-data/character-catalog";
import { MAIN_DECK_CATALOG } from "../../game-data/main-deck-catalog";
import type { GameState } from "../../types";
import type { GameplayCommand } from "../commands/types";
import { getPrimaryCharacter } from "../core";
import { getPopupState } from "../events";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

const TABLE: GameplayCommand = { type: "table", cardId: null };
const healthOf = (game: GameState, id: number) => getPrimaryCharacter(findPlayer(game, id))!.health;

/** Nobody has a power or a card in front of them. */
function plainGame() {
  const game = createCommandTestGame();
  for (const player of game.players) {
    player.power = [];
    player.tableau = [];
  }
  return game;
}

test("wand ranges match the printed shields", () => {
  const ranges = MAIN_DECK_CATALOG.filter((card) => card.power.range).map((card) => [
    card.name,
    card.power.range,
  ]);
  expect(Object.fromEntries(ranges)).toEqual({
    aspen_wand: 3,
    holly_wand: 2,
    larch_wand: 4,
    yew_wand: 5,
  });
});

test("nobody starts below the life points they can hold", () => {
  expect(CHARACTER_CATALOG.filter((card) => card.health !== card.maxHealth)).toEqual([]);
});

describe("Holly Wand: its bearer may not lose their last life point to the Yew Wand", () => {
  function shoot(wand: string, health: number) {
    const game = plainGame();
    findPlayer(game, 11).hand = [testCard(60, "stupefy")];
    findPlayer(game, 11).tableau = [testCard(61, wand)];
    findPlayer(game, 22).tableau = [testCard(62, "holly_wand")];
    findPlayer(game, 22).hand = [];
    Object.assign(findPlayer(game, 22).character, { health });
    return healthOf(
      play(
        game,
        [11, { type: "hand", cardId: 60, playerId: 11 }],
        [11, { type: "character", playerId: 22 }],
        [22, { type: "popup", action: "takeHit", index: 0 }],
      ).state,
      22,
    );
  }

  test("only the last point, and only from the Yew Wand", () => {
    expect(shoot("yew_wand", 1)).toBe(1);
    expect(shoot("yew_wand", 2)).toBe(1);
    expect(shoot("larch_wand", 1)).toBe(0);
  });
});

test("Azkaban: the Minister cannot be placed in Azkaban", () => {
  const game = plainGame();
  game.turn = 22;
  findPlayer(game, 22).hand = [testCard(60, "azkaban")];
  const select: [number, GameplayCommand] = [22, { type: "hand", cardId: 60, playerId: 22 }];

  const refused = play(game, select, [22, { type: "character", playerId: 11 }]);
  expect(refused.alerts).toEqual(["The Minister of Magic cannot be placed in Azkaban."]);
  expect(findPlayer(refused.state, 22).hand).toHaveLength(1);

  const { state } = play(game, select, [22, { type: "character", playerId: 33 }]);
  expect(findPlayer(state, 33).tableau.map((card) => card.id)).toEqual([60]);
});

describe("Garroting Gas: a Vanishing Cabinet can hide its owner", () => {
  function gas() {
    const game = plainGame();
    findPlayer(game, 11).hand = [testCard(60, "garroting_gas")];
    findPlayer(game, 22).tableau = [testCard(61, "vanishing_cabinet")];
    return game;
  }
  const start = (game: GameState) =>
    play(game, [11, { type: "hand", cardId: 60, playerId: 11 }], [11, TABLE]).state;
  const optionsFor = (game: GameState, id: number) =>
    getPopupState(game.events, id).options.map((option) => option.function);
  const hide: GameplayCommand = { type: "popup", action: "houseHide", index: 2 };

  test("only the owner is offered it", () => {
    const game = start(gas());
    expect(optionsFor(game, 22)).toEqual(["takeHit", "playProtego", "houseHide"]);
    expect(optionsFor(game, 33)).toEqual(["takeHit", "playProtego"]);
    expect(play(game, [33, hide]).alerts).toEqual(["That action is no longer available."]);
  });

  test.each([true, false])("a card of their own house decides it: %s", (isMatch) => {
    const game = gas();
    const house = getPrimaryCharacter(findPlayer(game, 22))!.house;
    game.deck.cards.unshift({
      ...testCard(62, "accio"),
      house: isMatch ? house : house === "G" ? "R" : "G",
    });
    const { state } = play(start(game), [22, hide]);
    expect(state.events?.[0]?.target.includes(22)).toBe(!isMatch);
    if (!isMatch) expect(optionsFor(state, 22)).toEqual(["takeHit", "playProtego"]);
  });

  test("Voldemort cannot use it, and Dumbledore's turn switches it off", () => {
    const dark = gas();
    giveCharacter(dark, 22, "voldemort");
    expect(optionsFor(start(dark), 22)).not.toContain("houseHide");

    const light = gas();
    giveCharacter(light, 11, "albus_dumbledore");
    expect(optionsFor(start(light), 22)).not.toContain("houseHide");
  });
});

describe("Resurrection Stone: or the player may assume the ability of any dead player", () => {
  function stoneGame() {
    const game = plainGame();
    for (const player of game.players) player.role = undefined;
    findPlayer(game, 11).tableau = [testCard(60, "resurrection_stone")];
    Object.assign(giveCharacter(game, 22, "sirius_black").character, { health: 0 });
    game.deadPlayers = [22];
    return game;
  }
  const useStone: [number, GameplayCommand] = [11, { type: "tableau", cardId: 60, playerId: 11 }];

  test("in addition to their own, without losing a draw", () => {
    const game = stoneGame();
    giveCharacter(game, 11, "arthur_weasley");
    const { alerts, state } = play(game, useStone, [11, { type: "character", playerId: 22 }]);
    expect(alerts).toEqual([]);
    expect(findPlayer(state, 11).power).toEqual(["arthur_weasley", "sirius_black"]);
    expect(state.turnCycle).toMatchObject({ draw: 2, phase: "initial" });
  });

  test("the living cannot be chosen, and a draw is needed to take a discard", () => {
    const game = stoneGame();
    const living = play(game, useStone, [11, { type: "character", playerId: 33 }]);
    expect(living.alerts).toEqual(["You cannot do that right now."]);

    game.turnCycle.draw = 0;
    expect(play(game, useStone, [11, TABLE]).alerts[0]).toContain("replaces a draw");
  });
});
