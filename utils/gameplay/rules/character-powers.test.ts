import { describe, expect, test } from "bun:test";
import type { CharacterPowerName, GameState, House } from "../../types";
import { createBoardViewState } from "../bootstrap";
import { checkPlayerDistance } from "../board-ui";
import { getPowerActions } from "../power-actions";
import { handLimitForPlayer } from "../powers";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";
import type { GameplayCommand } from "../commands/types";

/** Each test quotes the printed card. Ada (11) is the active player; Bea is 22 and Cat is 33. */
const DRAW: GameplayCommand = { type: "deck", pile: "draw" };
const TAKE_HIT: GameplayCommand = { type: "popup", action: "takeHit", index: 0 };
const pick = (playerId: number, cardId: number): [number, GameplayCommand] => [
  playerId,
  { type: "hand", cardId, playerId },
];
const aim = (playerId: number, target: number): [number, GameplayCommand] => [
  playerId,
  { type: "character", playerId: target },
];
const power = (playerId: number, name: string): [number, GameplayCommand] => [
  playerId,
  { type: "power", power: name },
];
const cardFrom = (id: number, house: House) => ({ ...testCard(id, "accio"), house });
const healthOf = (game: GameState, id: number) =>
  [findPlayer(game, id).character].flat()[0]!.health;
const powersOf = (game: GameState, id: number) =>
  getPowerActions(createBoardViewState(game, { id, room: "" })).map((action) => action.id);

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

describe("Lockhart: as soon as he has no cards left in his hand, he may draw another card", () => {
  test("on his own turn, after playing his last card", () => {
    const game = gameWith(11, "gilderoy_lockhart");
    findPlayer(game, 11).hand = [testCard(60, "broomstick")];
    const { state } = play(game, pick(11, 60), [
      11,
      { type: "tableau", cardId: null, playerId: 11 },
    ]);
    expect(findPlayer(state, 11).hand).toHaveLength(1);
    expect(findPlayer(state, 11).tableau.map((card) => card.id)).toEqual([60]);
  });

  test("when someone takes his last card", () => {
    const game = gameWith(22, "gilderoy_lockhart");
    findPlayer(game, 11).hand = [testCard(60, "expelliarmus")];
    findPlayer(game, 22).hand = [testCard(61, "accio")];
    const { state } = play(game, pick(11, 60), [11, { type: "hand", cardIndex: 0, playerId: 22 }]);
    expect(findPlayer(state, 22).hand).toHaveLength(1);
    expect(findPlayer(state, 22).hand[0]?.id).not.toBe(61);
  });
});

describe("Neville: he may discard two cards to regain one life point", () => {
  function neville(health: number) {
    const game = gameWith(22, "neville_longbottom", health);
    findPlayer(game, 22).hand = [testCard(60, "accio"), testCard(61, "accio")];
    return game;
  }

  test("between turns, without touching the active player's selection", () => {
    const { alerts, state } = play(
      neville(2),
      pick(11, 9),
      pick(22, 60),
      pick(22, 61),
      power(22, "neville_longbottom"),
    );
    expect(alerts).toEqual([]);
    expect(healthOf(state, 22)).toBe(3);
    expect(findPlayer(state, 22).hand).toEqual([]);
    expect(state.turnCycle.cards.map((card) => card.id)).toEqual([9]);
  });

  test("while he is under attack, before he takes the hit", () => {
    const { state } = play(
      attack(neville(1)),
      pick(22, 60),
      pick(22, 61),
      power(22, "neville_longbottom"),
      [22, TAKE_HIT],
    );
    expect(healthOf(state, 22)).toBe(1);
    expect(state.deadPlayers).toEqual([]);
  });

  test("on his own turn", () => {
    const game = gameWith(11, "neville_longbottom", 2);
    findPlayer(game, 11).hand = [testCard(60, "accio"), testCard(61, "accio")];
    const { state } = play(game, pick(11, 60), pick(11, 61), power(11, "neville_longbottom"));
    expect(healthOf(state, 11)).toBe(3);
    expect(state.turnCycle).toMatchObject({ cards: [], phase: "initial" });
  });

  test("not at full health, and not with cards that have left his hand", () => {
    expect(powersOf(play(neville(4), pick(22, 60), pick(22, 61)).state, 22)).toEqual([]);

    const game = neville(2);
    findPlayer(game, 11).hand.push(testCard(62, "expelliarmus"));
    const { state } = play(
      game,
      pick(22, 60),
      pick(22, 61),
      pick(11, 62),
      [11, { type: "hand", cardIndex: 0, playerId: 22 }],
      power(22, "neville_longbottom"),
    );
    expect(healthOf(state, 22)).toBe(2);
    expect(state.turnCycle.id22?.cards.map((card) => card.id)).toEqual([61]);
  });
});

describe("Molly: can give Protego! cards to any player, and bequeath her cards on her death", () => {
  test("between turns, while another player is under attack", () => {
    const game = gameWith(33, "molly_weasley");
    findPlayer(game, 33).hand = [testCard(60, "protego")];
    const { alerts, state } = play(
      attack(game),
      pick(33, 60),
      power(33, "molly_protego"),
      aim(33, 22),
      pick(22, 60),
      [22, { type: "popup", action: "playProtego", index: 1 }],
    );
    expect(alerts).toEqual([]);
    expect(healthOf(state, 22)).toBe(4);
    expect(findPlayer(state, 33).hand).toEqual([]);
  });

  test("on her own turn, and never a card that is not a Protego", () => {
    const game = gameWith(11, "molly_weasley");
    findPlayer(game, 11).hand = [testCard(60, "protego"), testCard(61, "accio")];
    expect(powersOf(play(game, pick(11, 61)).state, 11)).toEqual([]);

    const { state } = play(game, pick(11, 60), power(11, "molly_protego"), aim(11, 33));
    expect(findPlayer(state, 33).hand[0]?.id).toBe(60);
    expect(state.turnCycle).toMatchObject({ cards: [], phase: "initial" });
  });

  test("her heir gets the cards in front of her too", () => {
    const game = gameWith(22, "molly_weasley", 1);
    findPlayer(game, 22).hand = [testCard(60, "accio")];
    findPlayer(game, 22).tableau = [testCard(61, "broomstick")];
    const { state } = play(attack(game), [22, TAKE_HIT], aim(22, 33));
    const heirloom = findPlayer(state, 33).hand.map((card) => card.id);
    expect(heirloom).toContain(60);
    expect(heirloom).toContain(61);
  });

  test("other players still cannot select cards between turns", () => {
    const { alerts } = play(gameWith(33, "molly_weasley"), pick(22, 12));
    expect(alerts).toEqual(["You cannot do that right now."]);
  });
});

describe("Cedric: if either of his drawn cards are Hufflepuff cards, he may draw a third", () => {
  test.each([
    ["H", "G", 1],
    ["G", "H", 1],
    ["H", "H", 1],
    ["G", "G", 0],
  ] as const)("after %s and %s he has %d draw left", (first, second, left) => {
    const game = gameWith(11, "cedric_diggory");
    game.deck.cards.unshift(cardFrom(60, first), cardFrom(61, second));
    const { state } = play(game, [11, DRAW], [11, DRAW]);
    expect(state.turnCycle.draw).toBe(left);
  });

  test("later draws from other cards do not count", () => {
    const game = gameWith(11, "cedric_diggory");
    game.turnCycle.used = ["cedric_draw", "cedric_draw"];
    game.turnCycle.draw = 1;
    game.deck.cards.unshift(cardFrom(60, "H"));
    expect(play(game, [11, DRAW]).state.turnCycle.draw).toBe(0);
  });
});

test("James: during his turn, he may lose one life point to draw two cards", () => {
  const game = gameWith(11, "james_potter");
  const before = findPlayer(game, 11).hand.length;
  const { state } = play(game, power(11, "james_potter"));
  expect(healthOf(state, 11)).toBe(3);
  expect(findPlayer(state, 11).hand).toHaveLength(before + 2);
  expect(powersOf(state, 11)).toEqual([]);
});

describe("Minerva: twice in her turn, she may discard a gray card to draw two new cards", () => {
  test("gray is the printed border, so spells count and wands do not", () => {
    const game = gameWith(11, "minerva_mchonagall");
    findPlayer(game, 11).hand = [
      testCard(60, "accio"),
      testCard(61, "stupefy"),
      testCard(62, "butterbeer"),
      testCard(63, "larch_wand"),
    ];
    expect(powersOf(play(game, pick(11, 63)).state, 11)).toEqual([]);

    const use = power(11, "minerva_mchonagall");
    const { state } = play(game, pick(11, 60), use, pick(11, 61), use);
    expect(state.turnCycle.draw).toBe(6);
    expect(powersOf(play(state, pick(11, 62)).state, 11)).toEqual([]);
  });
});

describe("Tonks: for one whole round, she gains the same ability as another character", () => {
  test("Sirius's unlimited Stupefy works at once and ends with the round", () => {
    const game = gameWith(11, "nymphadora_tonks");
    giveCharacter(game, 22, "sirius_black");
    const copied = play(game, power(11, "tonks_copy"), aim(11, 22)).state;
    expect(findPlayer(copied, 11).power).toEqual(["nymphadora_tonks", "sirius_black"]);
    expect(copied.turnCycle.shots).toBeGreaterThan(1);

    findPlayer(copied, 11).hand = [];
    const nextRound = play(
      { ...copied, turn: 33 },
      ...([0, 1].map(() => [33, { type: "end-turn" }]) as Array<[number, GameplayCommand]>),
    ).state;
    expect(findPlayer(nextRound, 11).power).toEqual(["nymphadora_tonks"]);
  });

  test("Luna's defence and Lupin's sight are copied too", () => {
    const game = gameWith(22, "nymphadora_tonks");
    findPlayer(game, 22).power.push("luna_lovegood", "remus_lupin");
    findPlayer(game, 22).hand = [testCard(60, "accio")];
    const { alerts } = play(attack(game), pick(22, 60), [
      22,
      { type: "popup", action: "playProtego", index: 1 },
    ]);
    expect(alerts).toEqual([]);
  });

  test("she cannot copy Mad-Eye Moody", () => {
    const game = gameWith(11, "nymphadora_tonks");
    giveCharacter(game, 22, "mad-eye_moody");
    const { alerts, state } = play(game, power(11, "tonks_copy"), aim(11, 22));
    expect(alerts[0]).toContain("Mad-Eye");
    expect(findPlayer(state, 11).power).toEqual(["nymphadora_tonks"]);
  });
});

test("Lupin: he sees all other players at a distance decreased by one", () => {
  const seats = Array.from({ length: 5 }, (_, index) => ({
    ...findPlayer(createCommandTestGame(), 22),
    id: index + 1,
    power: [] as CharacterPowerName[],
    tableau: [],
  }));
  const reaches = () =>
    checkPlayerDistance({ deadPlayers: [], orderedPlayers: seats, viewerId: 1 }, 3);
  expect(reaches()).toBe(false);
  seats[0]!.power = ["remus_lupin"];
  expect(reaches()).toBe(true);
});

test("Pettigrew: instead of drawing, he may take a card in play from in front of a player", () => {
  const game = gameWith(22, "peter_pettigrew", 3);
  findPlayer(game, 11).hand = [];
  findPlayer(game, 33).tableau = [testCard(60, "broomstick")];
  const { state } = play(
    game,
    [11, { type: "end-turn" }],
    [22, { type: "popup", action: "start_yes", index: 0 }],
    [22, { type: "tableau", cardId: 60, playerId: 33 }],
  );
  expect(findPlayer(state, 22).hand[0]?.id).toBe(60);
  expect(state.turnCycle).toMatchObject({ draw: 0, phase: "initial" });
});

test("Ron: he may draw his first card from the top of the discard pile", () => {
  const game = gameWith(22, "ron_weasley");
  findPlayer(game, 11).hand = [];
  game.deck.discards = [testCard(60, "accio")];
  const { state } = play(
    game,
    [11, { type: "end-turn" }],
    [22, { type: "popup", action: "start_yes", index: 0 }],
  );
  expect(findPlayer(state, 22).hand[0]?.id).toBe(60);
  expect(state.turnCycle).toMatchObject({ draw: 1, phase: "initial" });
});

test("Snape: he may hold up to ten cards in his hand", () => {
  expect(handLimitForPlayer(findPlayer(gameWith(11, "severus_snape", 3), 11))).toBe(10);
  expect(handLimitForPlayer(findPlayer(gameWith(11, "sirius_black", 3), 11))).toBe(3);
});

describe("Dobby: he may fire a Stupefy without a card, and must punish himself without clothes", () => {
  test("cancelling costs nothing, and firing can only be done once", () => {
    const game = gameWith(11, "dobby");
    findPlayer(game, 11).hand = [];
    const aiming = play(game, power(11, "dobby_punish_stupefy")).state;
    expect(powersOf(aiming, 11)).toEqual(["cancel"]);

    const cancelled = play(aiming, power(11, "cancel")).state;
    expect(healthOf(cancelled, 11)).toBe(4);
    expect(cancelled.turnCycle.phase).toBe("initial");
    expect(powersOf(cancelled, 11)).toEqual(["dobby_punish_stupefy"]);

    const fired = play(cancelled, power(11, "dobby_punish_stupefy"), aim(11, 22), [22, TAKE_HIT]);
    expect(healthOf(fired.state, 11)).toBe(3);
    expect(healthOf(fired.state, 22)).toBe(3);
    expect(powersOf(fired.state, 11)).toEqual([]);
  });

  test("not offered once he has no Stupefy left to cast, so he cannot get stuck", () => {
    const game = gameWith(11, "dobby");
    game.turnCycle.shots = 0;
    expect(powersOf(game, 11)).toEqual([]);
  });
});
