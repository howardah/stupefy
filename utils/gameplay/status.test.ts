import { describe, expect, test } from "bun:test";
import type { GameState } from "../types";
import { createBoardViewState } from "./bootstrap";
import type { GameplayCommand } from "./commands/types";
import { joinList } from "./core";
import { getPlayerStatus } from "./status";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "./test-helpers";

const statusFor = (game: GameState, id: number) =>
  getPlayerStatus(createBoardViewState(game, { id, room: "" }));
const pick = (playerId: number, cardId: number): [number, GameplayCommand] => [
  playerId,
  { type: "hand", cardId, playerId },
];

function nameOf(game: GameState, id: number) {
  return findPlayer(game, id).name;
}

test("names read as a sentence", () => {
  expect(joinList(["Bob"], "and")).toBe("Bob");
  expect(joinList(["Bob", "Cat"], "and")).toBe("Bob and Cat");
  expect(joinList(["Ann", "Bob", "Cat"], "or")).toBe("Ann, Bob, or Cat");
});

test("names everyone who is still choosing a character", () => {
  const game = createCommandTestGame();
  for (const id of [22, 33]) findPlayer(game, id).character = [];
  expect(statusFor(game, 11).title).toBe(
    `Waiting for ${nameOf(game, 22)} and ${nameOf(game, 33)} to choose.`,
  );
  expect(statusFor(game, 22).title).toBe("Choose your character.");
});

describe("on your turn", () => {
  test("says how many cards to draw and how many Stupefy are left", () => {
    const game = createCommandTestGame();
    // The sample player's wand allows any number of Stupefy cards.
    findPlayer(game, 11).tableau = [];
    game.turnCycle.draw = 2;
    expect(statusFor(game, 11)).toEqual({
      title: "Your turn. Draw 2 cards.",
      detail: "You can cast 1 Stupefy card this turn.",
    });

    game.turnCycle.draw = 1;
    game.turnCycle.shots = 0;
    expect(statusFor(game, 11)).toEqual({
      title: "Your turn. Draw 1 card.",
      detail: "You have no Stupefy left to cast this turn.",
    });
  });

  test("says how many cards are over the hand limit once drawing is done", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 11, "sirius_black", 2);
    findPlayer(game, 11).hand = [60, 61, 62].map((id) => testCard(id, "accio"));
    game.turnCycle.draw = 0;
    expect(statusFor(game, 11)).toEqual({
      title: "Your turn. Play a card, or end your turn.",
      detail:
        "You can cast any number of Stupefy cards. Play or discard 1 card before you end your turn.",
    });
  });

  test("says what a selected card can be used on", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand.push(testCard(60, "broomstick"));
    expect(statusFor(play(game, pick(11, 9)).state, 11)).toEqual({
      title: "Stupefy selected.",
      detail:
        "Choose a highlighted player or the discard pile to discard. Select the card again to put it back.",
    });
    expect(statusFor(play(game, pick(11, 60)).state, 11).detail).toContain(
      "the empty place in front of you",
    );
  });
});

test("copying a power offers no discard, because no card is selected", () => {
  const game = createCommandTestGame();
  giveCharacter(game, 11, "nymphadora_tonks");
  const { state } = play(game, [11, { type: "power", power: "tonks_copy" }]);
  expect(statusFor(state, 11)).toEqual({
    title: "Choose whose power to copy.",
    detail: "Choose a highlighted player. To do something else, choose Cancel.",
  });
  expect(play(state, [11, { type: "deck", pile: "discard" }]).alerts).toEqual([
    "You cannot do that right now.",
  ]);
});

describe("on another player's turn", () => {
  test("names the active player and who is next", () => {
    const game = createCommandTestGame();
    expect(statusFor(game, 22)).toEqual({
      title: `${nameOf(game, 11)} is taking a turn.`,
      detail: "You are next.",
    });
    expect(statusFor(game, 33).detail).toBe(`${nameOf(game, 22)} is next.`);
  });

  test("tells Neville he can heal, and a dead player that they are out", () => {
    const game = createCommandTestGame();
    giveCharacter(game, 22, "neville_longbottom", 2);
    expect(statusFor(game, 22).detail).toContain("regain a life point");

    game.deadPlayers = [22];
    expect(statusFor(game, 22).detail).toContain("out of the game");
  });
});

test("no phase, target or player id is ever shown", () => {
  const game = createCommandTestGame();
  const phases = [
    "attack",
    "azkaban",
    "diagon_alley",
    "discard",
    "felix",
    "fred-george-discard",
    "initial",
    "ressurection_stone",
    "ressurection_stone-discards",
    "selected",
    "selected-tableau",
    "start-turn",
    "stuck-in-azkaban",
  ] as const;
  for (const phase of phases) {
    game.turnCycle.phase = phase;
    for (const id of [11, 22]) {
      const { detail, title } = statusFor(game, id);
      expect(title).not.toBe("");
      expect(`${title} ${detail}`).not.toMatch(/_|-|\d{2,}|unset|phase/i);
    }
  }
});
