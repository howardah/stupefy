import { describe, expect, test } from "bun:test";
import type { GameState } from "../../types";
import type { GameplayCommand } from "../commands/types";
import { countAllCards } from "../core";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

type Step = [number, GameplayCommand];

const CARD = 60;
const select: Step = [11, { type: "hand", cardId: CARD, playerId: 11 }];
const onTable: Step = [11, { type: "table", cardId: null }];
const onBea: Step = [11, { type: "character", playerId: 22 }];
const takeHit = (id: number): Step => [id, { type: "popup", action: "takeHit", index: 0 }];

function gameWith(card: string) {
  const game = createCommandTestGame();
  findPlayer(game, 11).hand = [testCard(CARD, card)];
  return game;
}

function expectNoCardLost(before: GameState, after: GameState) {
  expect(countAllCards(after)).toEqual({ ...countAllCards(before), catcher: [], duplicates: 0 });
}

describe("no card is lost or duplicated", () => {
  const effects: Record<string, Step[]> = {
    accio: [select, [11, { type: "hand", cardIndex: 0, playerId: 22 }]],
    azkaban: [select, [11, { type: "tableau", cardId: null, playerId: 22 }]],
    dementors: [select, onTable, takeHit(22), takeHit(33)],
    diagon_alley: [select, onTable],
    expelliarmus: [select, [11, { type: "tableau", cardId: 11, playerId: 22 }]],
    fiendfyre: [select, onBea, [22, { type: "popup", action: "draw", index: 0 }]],
    garroting_gas: [select, onTable, takeHit(11), takeHit(22), takeHit(33)],
    honeydukes: [select, onTable],
    stupefy: [select, onBea, takeHit(22)],
    three_broomsticks: [select, onTable],
    weasleys_wizard_weezes: [select, onTable],
    wizards_duel: [select, onBea, takeHit(22)],
  };

  for (const [card, steps] of Object.entries(effects)) {
    test(card, () => {
      const game = gameWith(card);
      const { alerts, state } = play(game, ...steps);
      expect(alerts).toEqual([]);
      expect(findPlayer(state, 11).hand.some((entry) => entry.id === CARD)).toBe(false);
      expectNoCardLost(game, state);
    });
  }
});

test("Butterbeer at full health is refused and stays in the hand", () => {
  const game = gameWith("butterbeer");
  const { alerts, state } = play(game, select, [11, { type: "character", playerId: 11 }]);

  expect(alerts).toEqual(["This player is already at max health."]);
  expect(findPlayer(state, 11).hand.map((card) => card.id)).toEqual([CARD]);
  expectNoCardLost(game, state);
});

test("the card Draco takes leaves the attacker's hand", () => {
  const game = gameWith("stupefy");
  findPlayer(game, 11).hand.push(testCard(61, "accio"));
  giveCharacter(game, 22, "draco_malfoy").hand = [];
  const { state } = play(game, select, onBea, takeHit(22));

  expect(findPlayer(state, 22).hand.map((card) => card.id)).toEqual([61]);
  expect(findPlayer(state, 11).hand).toEqual([]);
  expectNoCardLost(game, state);
});
