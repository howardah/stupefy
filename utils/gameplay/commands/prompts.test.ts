import { describe, expect, test } from "bun:test";
import type { GameEvent } from "../../types";
import { getPopupState, createResolutionEvent } from "../events";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

function gameWithPrompt(cardType: string): ReturnType<typeof createCommandTestGame> {
  const game = createCommandTestGame();
  const event: GameEvent = {
    cardType,
    popup: { message: "Answer me", options: [] },
    target: [11],
  };
  game.events = [event];
  return game;
}

describe("prompts and results", () => {
  test("a prompt is shown to its target with a hint, and to others as something to wait for", () => {
    const { events } = gameWithPrompt("stupefy");

    expect(getPopupState(events, 11)).toMatchObject({ isBystander: false, message: "Answer me" });
    expect(getPopupState(events, 11).hint).toBeTruthy();
    expect(getPopupState(events, 22).message).toBe("");
  });

  test("a result left in the queue by an older game never hides the prompt behind it", () => {
    const game = gameWithPrompt("azkaban");
    game.events!.unshift(createResolutionEvent("Done", [22], "Bea is done"));

    expect(getPopupState(game.events, 11).message).toBe("Answer me");
    const { state } = play(game, [11, { type: "deck", pile: "draw" }]);
    expect(state.log?.[0]).toMatchObject({ message: "Bea is done", targetMessage: "Done" });
  });
});

describe("power versions of Stupefy", () => {
  const starts = {
    dobby_punish_stupefy: () => {
      const game = createCommandTestGame();
      giveCharacter(game, 11, "dobby");
      return play(game, [11, { type: "power", power: "dobby_punish_stupefy" }]).state;
    },
    dobby_stupefy: () => {
      const game = createCommandTestGame();
      giveCharacter(game, 11, "dobby").tableau.push(testCard(71, "broomstick"));
      return play(game, [11, { type: "power", power: "dobby_stupefy" }]).state;
    },
    fenrir_stupefy: () => {
      const game = createCommandTestGame();
      giveCharacter(game, 11, "fenrir_greyback");
      return play(
        game,
        [11, { type: "hand", cardId: 9, playerId: 11 }],
        [11, { type: "hand", cardId: 10, playerId: 11 }],
        [11, { type: "power", power: "fenrir_stupefy" }],
      ).state;
    },
  };

  for (const [power, start] of Object.entries(starts)) {
    test(`${power} can be answered by taking the hit`, () => {
      const { alerts, state } = play(
        start(),
        [11, { type: "character", playerId: 22 }],
        [22, { type: "popup", action: "takeHit", index: 0 }],
      );

      expect(alerts).toEqual([]);
      expect(findPlayer(state, 22).character).toMatchObject({ health: 3 });
      expect(state.turnCycle).toMatchObject({ action: "", phase: "initial" });
    });

    test(`${power} can be blocked with Protego`, () => {
      const game = start();
      findPlayer(game, 22).hand = [testCard(80, "protego")];
      const { alerts, state } = play(
        game,
        [11, { type: "character", playerId: 22 }],
        [22, { type: "hand", cardId: 80, playerId: 22 }],
        [22, { type: "popup", action: "playProtego", index: 1 }],
      );

      expect(alerts).toEqual([]);
      expect(findPlayer(state, 22).character).toMatchObject({ health: 4 });
      expect(findPlayer(state, 22).hand).toHaveLength(0);
      expect(state.turnCycle).toMatchObject({ action: "", phase: "initial" });
    });

    test(`${power} still triggers Draco's power`, () => {
      const game = start();
      findPlayer(game, 11).hand = [testCard(81, "accio")];
      giveCharacter(game, 22, "draco_malfoy").hand = [];
      const { state } = play(
        game,
        [11, { type: "character", playerId: 22 }],
        [22, { type: "popup", action: "takeHit", index: 0 }],
      );

      expect(findPlayer(state, 22).hand.map((card) => card.id)).toEqual([81]);
    });
  }
});

describe("discarding outside the normal phase", () => {
  test("Fred & George draw three, discard one and carry on", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 11, "fred_and_george");
    game.turnCycle.draw = 3;
    const draw = [11, { type: "deck", pile: "draw" }] as const;

    const drawn = play(game, [...draw], [...draw], [...draw]).state;
    expect(drawn.turnCycle.phase).toBe("fred-george-discard");

    const empty = play(drawn, [11, { type: "deck", pile: "discard" }]);
    expect(empty.alerts[0]).toContain("Select at least one card");
    expect(empty.state.turnCycle.used).not.toContain("fred_and_george");

    const { state } = play(
      drawn,
      [11, { type: "hand", cardId: 9, playerId: 11 }],
      [11, { type: "deck", pile: "discard" }],
    );
    expect(findPlayer(state, 11).hand).toHaveLength(4);
    expect(state.deck.discards[0]?.id).toBe(9);
    expect(state.turnCycle).toMatchObject({ phase: "initial", used: ["fred_and_george"] });
    expect(play(state, [11, { type: "end-turn" }]).state.turn).toBe(22);
  });

  test("a wand can be discarded from the tableau and replaced", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand = [testCard(82, "yew_wand")];
    const playWand = [
      [11, { type: "hand", cardId: 82, playerId: 11 }],
      [11, { type: "tableau", cardId: null, playerId: 11 }],
    ] as Parameters<typeof play>[1][];

    expect(play(game, ...playWand).alerts[0]).toContain("only have one wand");

    const { alerts, state } = play(
      game,
      [11, { type: "tableau", cardId: 8, playerId: 11 }],
      [11, { type: "deck", pile: "discard" }],
      ...playWand,
    );
    expect(alerts).toEqual([]);
    expect(state.deck.discards[0]?.id).toBe(8);
    expect(findPlayer(state, 11).tableau.map((card) => card.id)).toEqual([82]);
    expect(state.turnCycle.phase).toBe("initial");
  });
});
