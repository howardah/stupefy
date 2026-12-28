import { describe, expect, test } from "bun:test";
import { getAvailableTargets } from "../targeting";
import { createBoardViewState } from "../bootstrap";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

const emptySlot = { type: "table", cardId: null } as const;

describe("cards with nothing to act on", () => {
  test("Dementors that find nobody end at once", () => {
    const game = createCommandTestGame();
    game.players.find((player) => player.id === 11)!.power = [];
    findPlayer(game, 11).hand = [testCard(60, "dementors")];
    findPlayer(game, 22).tableau = [testCard(61, "expecto_patronum")];
    findPlayer(game, 33).tableau = [testCard(62, "expecto_patronum")];

    const { state } = play(game, [11, { type: "hand", cardId: 60, playerId: 11 }], [11, emptySlot]);
    expect(state.turnCycle.phase).toBe("initial");
    expect(state.events).toEqual([]);
    expect(state.deck.discards[0]?.id).toBe(60);
    expect(state.log?.at(-1)?.message).toContain("found nobody");
  });

  test("the Resurrection Stone does nothing while the discard pile is empty", () => {
    const game = createCommandTestGame();
    game.deck.discards = [];
    findPlayer(game, 11).tableau = [testCard(63, "resurrection_stone")];

    const { alerts, state } = play(
      game,
      [11, { type: "tableau", cardId: 63, playerId: 11 }],
      [11, emptySlot],
    );
    expect(alerts[0]).toContain("discard pile is empty");
    expect(state.turnCycle).toMatchObject({ draw: 2, phase: "initial", used: [] });
  });

  for (const [pile, phase] of [
    ["empty", "initial"],
    ["full", "start-turn"],
  ] as const) {
    test(`Ron's turn begins in "${phase}" when the discard pile is ${pile}`, () => {
      const game = createCommandTestGame();
      giveCharacter(game, 22, "ron_weasley");
      if (pile === "empty") game.deck.discards = [];

      const { state } = play(game, [11, { type: "end-turn" }]);
      expect(state.turnCycle).toMatchObject({ draw: 2, phase });
    });
  }

  test("a player stuck in Azkaban can only discard, and stays stuck", () => {
    const game = createCommandTestGame();
    game.turnCycle.phase = "stuck-in-azkaban";
    expect(getAvailableTargets(createBoardViewState(game, { id: 11, room: "" }))).toEqual([
      "my-hand",
      "my-tableau",
    ]);

    const { state } = play(
      game,
      [11, { type: "hand", cardId: 9, playerId: 11 }],
      [11, { type: "deck", pile: "discard" }],
    );
    expect(state.deck.discards[0]?.id).toBe(9);
    expect(state.turnCycle.phase).toBe("stuck-in-azkaban");
  });

  test("Diagon Alley offers no more turns than there are cards", () => {
    const game = createCommandTestGame();
    game.deck = { cards: [testCard(64, "accio")], discards: [] };
    findPlayer(game, 11).hand = [testCard(65, "diagon_alley")];

    const { state } = play(game, [11, { type: "hand", cardId: 65, playerId: 11 }], [11, emptySlot]);
    expect(state.events).toHaveLength(state.table!.length);
  });
});
