import { describe, expect, test } from "bun:test";
import { createPlayerView } from "./player-view";
import { createCommandTestGame, findPlayer, play, testCard } from "./test-helpers";

/** A mid-game state with something secret in every place a copy could hide. */
function secretGame() {
  const game = createCommandTestGame();
  const bea = findPlayer(game, 22);
  const secret = { ...testCard(500, "SECRET"), house: "S" as const };
  bea.hand = [secret];
  game.tokenHashes = { "22": "SECRET" };
  game.deck.cards = [secret, secret];
  game.turn = 22;
  game.turnCycle = {
    ...game.turnCycle,
    action: "felix",
    cards: [secret],
    felix: [structuredClone(bea)],
    id22: { cards: [secret], choice: "SECRET" },
    phase: "felix",
  };
  game.events = [
    {
      "bystanders-33": { message: "SECRET", options: [] },
      bystanders: { message: "Bea is aiming.", options: [] },
      cardType: "felix_felicis",
      deck: { cards: [secret], discards: [secret] },
      instigator: structuredClone(bea),
      popup: { message: "SECRET", options: [] },
      table: [secret],
      target: [22],
    },
  ];
  return game;
}

describe("createPlayerView", () => {
  test("no hidden card, message or token reaches another player", () => {
    const view = createPlayerView(secretGame(), 11);
    const text = JSON.stringify(view);

    expect(text).not.toContain("SECRET");
    expect(text).not.toContain("500");
    expect(text).not.toContain("tokenHashes");
    expect(view.turnCycle).toMatchObject({ action: "", cards: [], felix: [], phase: "selected" });
    expect(view.events?.[0]?.bystanders?.message).toBe("Bea is aiming.");
  });

  test("counts survive as placeholders without real ids or houses", () => {
    const view = createPlayerView(secretGame(), 11);

    expect(view.deck.cards).toHaveLength(2);
    expect(findPlayer(view, 22).hand).toEqual([{ concealed: true, id: -1, name: "", power: {} }]);
  });

  test("the owner still sees their own hand, selection and prompt", () => {
    const view = createPlayerView(secretGame(), 22);

    expect(findPlayer(view, 22).hand[0]?.id).toBe(500);
    expect(view.turnCycle.cards[0]?.id).toBe(500);
    expect(view.events?.[0]?.popup?.message).toBe("SECRET");
    expect(view.deck.cards.every((card) => card.concealed)).toBe(true);
  });

  test("roles show only for the viewer, the Minister and the dead", () => {
    const game = createCommandTestGame();
    const roles = (viewerId: number) =>
      createPlayerView(game, viewerId).players.map((player) => player.role);

    expect(roles(33)).toEqual(["minister", undefined, "auror"]);
    game.deadPlayers = [22];
    expect(roles(33)).toEqual(["minister", "death eater", "auror"]);
  });

  test("character options stay private until one is picked", () => {
    const game = createCommandTestGame();
    const bea = findPlayer(game, 22);
    bea.character = [bea.character].flat();

    expect(findPlayer(createPlayerView(game, 11), 22).character).toEqual([]);
    expect(findPlayer(createPlayerView(game, 22), 22).character).toHaveLength(1);
  });

  test("a stolen card is named to its owner only", () => {
    const game = createCommandTestGame();
    findPlayer(game, 11).hand.push(testCard(94, "accio"));
    const { state } = play(
      game,
      [11, { type: "hand", cardId: 94, playerId: 11 }],
      [11, { type: "hand", cardIndex: 0, playerId: 22 }],
    );

    expect(JSON.stringify(createPlayerView(state, 22).events)).toContain("Expelliarmus");
    expect(JSON.stringify(createPlayerView(state, 33))).not.toContain("xpelliarmus");
  });

  test("debug mode opens the hands but never the tokens", () => {
    const view = createPlayerView(secretGame(), 11, { revealAll: true });

    expect(findPlayer(view, 22).hand[0]?.id).toBe(500);
    expect(view.deck.cards[0]?.name).toBe("SECRET");
    expect(view.tokenHashes).toBeUndefined();
  });
});
