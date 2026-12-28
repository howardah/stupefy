import { describe, expect, test } from "bun:test";
import type { GameState, House } from "../../types";
import type { GameplayCommand } from "../commands/types";
import { createPlayerView } from "../player-view";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

type Step = [number, GameplayCommand];

/** Ada (11) is the active player; Bea is 22 and Cat is 33. */
const CARD = 60;
const select: Step = [11, { type: "hand", cardId: CARD, playerId: 11 }];
const onTable: Step = [11, { type: "table", cardId: null }];
const onBea: Step = [11, { type: "character", playerId: 22 }];
const takeHit = (id: number): Step => [id, { type: "popup", action: "takeHit", index: 0 }];
const drawFor = (id: number): Step => [id, { type: "popup", action: "draw", index: 0 }];
const take = (id: number, cardId: number): Step => [id, { type: "table", cardId }];

function gameWith(card: string) {
  const game = createCommandTestGame();
  for (const player of game.players) {
    player.role = undefined;
    player.tableau = [];
  }
  giveCharacter(game, 11, "remus_lupin");
  giveCharacter(game, 22, "ron_weasley");
  giveCharacter(game, 33, "severus_snape");
  findPlayer(game, 11).hand = [testCard(CARD, card)];
  return game;
}

const inPlay = (game: GameState) => (game.inPlay ?? []).map((card) => card.id);
const discards = (game: GameState) => game.deck.discards.map((card) => card.id);
const logOf = (game: GameState) => (game.log ?? []).map((entry) => entry.message);
const deckOf = (...houses: House[]) =>
  houses.map((house, index) => ({ ...testCard(70 + index, "accio"), house }));

describe("a card stays on the table until its event is over", () => {
  const events: Array<[string, Step, Step[]]> = [
    ["stupefy", onBea, [takeHit(22)]],
    ["wizards_duel", onBea, [takeHit(22)]],
    ["dementors", onTable, [takeHit(22), takeHit(33)]],
    ["garroting_gas", onTable, [takeHit(11), takeHit(22), takeHit(33)]],
  ];

  for (const [card, target, answers] of events) {
    test(card, () => {
      let { state } = play(gameWith(card), select, target);
      for (const answer of answers) {
        expect(inPlay(state)).toEqual([CARD]);
        expect(createPlayerView(state, 33).inPlay?.map(({ name }) => name)).toEqual([card]);
        expect(discards(state)).not.toContain(CARD);
        ({ state } = play(state, answer));
      }
      expect(inPlay(state)).toEqual([]);
      expect(discards(state)).toContain(CARD);
    });
  }

  test("through a duel that goes back and forth", () => {
    const game = gameWith("wizards_duel");
    findPlayer(game, 22).hand = [testCard(61, "stupefy")];
    const { state } = play(
      game,
      select,
      onBea,
      [22, { type: "hand", cardId: 61, playerId: 22 }],
      [22, { type: "popup", action: "duel", index: 1 }],
    );
    expect(inPlay(state)).toEqual([CARD]);

    const { state: over } = play(state, takeHit(11));
    expect(inPlay(over)).toEqual([]);
  });

  test("when a death interrupts it", () => {
    const game = gameWith("garroting_gas");
    giveCharacter(game, 11, "lily_potter");
    giveCharacter(game, 22, "ron_weasley", 1);
    const { state } = play(game, select, onTable, takeHit(11), takeHit(22));
    expect(state.turnCycle.phase).toBe("death");
    expect(inPlay(state)).toEqual([CARD]);

    const answers: Step[] = [[11, { type: "popup", action: "lily_no", index: 1 }], takeHit(33)];
    expect(inPlay(play(state, ...answers).state)).toEqual([]);
  });
});

test("Fiendfyre stays on the table as it spreads, and the log names the winning house", () => {
  const game = gameWith("fiendfyre");
  Object.assign(findPlayer(game, 22).character, { house: "G", shortName: "Ron" });
  Object.assign(findPlayer(game, 33).character, { house: "S", shortName: "Snape" });
  game.deck = { cards: deckOf("H", "S", "R"), discards: [] };

  const { state: spreading } = play(game, select, onBea, drawFor(22));
  expect(inPlay(spreading)).toEqual([CARD]);
  expect(spreading.events?.[0]?.target).toEqual([33]);
  expect(spreading.players.flatMap((player) => player.tableau)).toEqual([]);

  const { state } = play(spreading, drawFor(33));
  expect(logOf(state)).toContain("Snape drew a Slytherin and extinguished the Fiendfyre!");
  expect(inPlay(state)).toEqual([]);
  expect(discards(state)[0]).toBe(CARD);
});

describe("Diagon Alley", () => {
  const deal = () => {
    const game = gameWith("diagon_alley");
    for (const player of game.players.slice(1)) player.hand = [];
    game.deck = { cards: deckOf("G", "H", "R", "S"), discards: [] };
    return game;
  };

  test("deals one card per player, who each take one in turn, starting with its player", () => {
    let { state } = play(deal(), select, onTable);
    const dealt = state.table!.map((card) => card.id!);
    expect(dealt).toHaveLength(3);
    expect(dealt).not.toContain(CARD);
    expect(state.deck.cards).toHaveLength(1);
    expect(inPlay(state)).toEqual([CARD]);

    for (const [index, id] of state.turnOrder.entries()) {
      const waiting = state.turnOrder.filter((other) => other !== id);
      for (const other of waiting) {
        expect(play(state, take(other, dealt[index]!)).state).toEqual(state);
      }
      // The Diagon Alley card lies beside the choices, but is not one of them.
      expect(play(state, take(id, CARD)).state).toEqual(state);

      ({ state } = play(state, take(id, dealt[index]!)));
      expect(findPlayer(state, id).hand.map((card) => card.id)).toEqual([dealt[index]!]);
      expect(state.table).toHaveLength(2 - index);
    }

    expect(state.turnOrder[0]).toBe(11);
    expect(inPlay(state)).toEqual([]);
    expect(discards(state)).toEqual([CARD]);
    expect(state.turnCycle.phase).toBe("initial");
    expect(logOf(state)).toContain("All players have taken their cards from Diagon Alley!");
  });

  test("starts with its player and wraps round the table, skipping the dead", () => {
    const game = deal();
    game.turn = 33;
    game.deadPlayers = [22];
    findPlayer(game, 33).hand = findPlayer(game, 11).hand.splice(0);
    const { state } = play(
      game,
      [33, { type: "hand", cardId: CARD, playerId: 33 }],
      [33, { type: "table", cardId: null }],
    );

    expect(state.table).toHaveLength(2);
    expect(state.events?.map((event) => event.target)).toEqual([[33], [11]]);
  });
});
