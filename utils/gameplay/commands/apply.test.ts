import { describe, expect, test } from "bun:test";
import { countAllCards } from "../core";
import { createCommandTestGame, findPlayer, play, testCard } from "../test-helpers";
import { applyCommand } from "./apply";
import { parseCommand } from "./parse";
import type { GameplayCommand } from "./types";

describe("command authorization", () => {
  const illegal: Array<[string, number, GameplayCommand]> = [
    ["drawing out of turn", 22, { type: "deck", pile: "draw" }],
    ["ending someone else's turn", 22, { type: "end-turn" }],
    ["selecting a card out of turn", 22, { type: "hand", cardId: 12, playerId: 22 }],
    ["selecting a card the player does not hold", 11, { type: "hand", cardId: 12, playerId: 11 }],
    ["taking a card without Accio", 11, { type: "hand", cardIndex: 0, playerId: 22 }],
    ["attacking without a card", 11, { type: "character", playerId: 22 }],
    ["using a power the player lacks", 11, { type: "power", power: "james_potter" }],
    ["answering a prompt that is not open", 22, { type: "popup", action: "takeHit", index: 0 }],
    ["choosing a second character", 11, { type: "choose-character", fileName: "dobby" }],
    ["apparating without the card", 11, { type: "apparate", index: 1 }],
    ["taking from an empty table", 11, { type: "table", cardId: null }],
  ];

  for (const [name, playerId, command] of illegal) {
    test(`refuses ${name}`, () => {
      const game = createCommandTestGame();
      const result = applyCommand(game, playerId, command);

      expect(result.applied).toBe(false);
      expect(result.alerts).toHaveLength(1);
      expect(result.state).toEqual(game);
    });
  }

  test("only the target can answer an attack, with an option that was offered", () => {
    const { state } = play(
      createCommandTestGame(),
      [11, { type: "hand", cardId: 9, playerId: 11 }],
      [11, { type: "character", playerId: 22 }],
    );

    for (const [playerId, action] of [
      [33, "takeHit"],
      [11, "takeHit"],
      [22, "clearEvent"],
    ] as const) {
      const result = applyCommand(state, playerId, { type: "popup", action, index: 0 });
      expect(result.applied).toBe(false);
    }
  });
});

describe("commands on hidden cards", () => {
  test("Accio takes the card at the chosen position", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand.push(testCard(94, "accio"));
    findPlayer(game, 22).hand.push(testCard(95, "protego"));
    const before = countAllCards(game).length;

    const { state } = play(
      game,
      [11, { type: "hand", cardId: 94, playerId: 11 }],
      [11, { type: "hand", cardIndex: 1, playerId: 22 }],
    );
    expect(findPlayer(state, 11).hand[0]?.id).toBe(95);
    expect(findPlayer(state, 22).hand.map((card) => card.id)).toEqual([12]);
    expect(countAllCards(state).length).toBe(before);
  });

  test("Expelliarmus discards the card at the chosen position", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand.push(testCard(94, "expelliarmus"));

    const { state } = play(
      game,
      [11, { type: "hand", cardId: 94, playerId: 11 }],
      [11, { type: "hand", cardIndex: 0, playerId: 22 }],
    );
    expect(findPlayer(state, 22).hand).toEqual([]);
    expect(state.deck.discards.slice(0, 2).map((card) => card.id)).toEqual([94, 12]);
  });

  test("Peeves steals the card at the chosen position", () => {
    const game = createCommandTestGame();
    game.turnCycle.phase = "start-turn";
    game.turnCycle.action = "peeves_draw";
    const { state } = play(game, [11, { type: "hand", cardIndex: 0, playerId: 22 }]);
    expect(findPlayer(state, 11).hand[0]?.id).toBe(12);
    expect(state.turnCycle).toMatchObject({ draw: 1, phase: "initial" });
  });
});

describe("other moves", () => {
  test("choosing the last character deals a hand and starts the Minister's turn", () => {
    const game = createCommandTestGame();
    const minister = findPlayer(game, 11);
    const option = minister.character;
    minister.character = Array.isArray(option) ? option : [option];
    minister.hand = [];
    game.turnCycle.phase = "unset";

    const { state } = play(game, [11, { type: "choose-character", fileName: "albus_dumbledore" }]);
    expect(findPlayer(state, 11).character).toMatchObject({ health: 5, maxHealth: 5 });
    expect(findPlayer(state, 11).hand.length).toBeGreaterThan(0);
    expect(state.turnCycle.phase).toBe("initial");
  });

  test("Apparate moves the player and spends the card", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand.push(testCard(94, "apparate"));
    const { state } = play(
      game,
      [11, { type: "hand", cardId: 94, playerId: 11 }],
      [11, { type: "apparate", index: 1 }],
    );
    expect(state.turnOrder).toEqual([22, 11, 33]);
    expect(state.deck.discards[0]?.id).toBe(94);
  });

  test("the input state is never changed", () => {
    const game = createCommandTestGame();
    const before = structuredClone(game);
    play(game, [11, { type: "deck", pile: "draw" }]);
    expect(game).toEqual(before);
  });
});

describe("parseCommand", () => {
  test("keeps known fields only", () => {
    expect(parseCommand({ type: "deck", pile: "draw", state: { turn: 777 } })).toEqual({
      pile: "draw",
      type: "deck",
    });
    expect(parseCommand({ type: "tableau", cardId: null, playerId: 11 })).toEqual({
      cardId: null,
      playerId: 11,
      type: "tableau",
    });
  });

  test("rejects anything malformed", () => {
    for (const value of [
      null,
      "draw",
      {},
      { type: "nope" },
      { type: "deck", pile: "hand" },
      { type: "hand", playerId: 11 },
      { type: "character", playerId: "11" },
      { type: "popup", action: "takeHit", index: -1 },
    ]) {
      expect(parseCommand(value)).toBeNull();
    }
  });
});
