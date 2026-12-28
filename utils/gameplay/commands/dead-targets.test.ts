import { expect, test } from "bun:test";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";

for (const name of ["fiendfyre", "azkaban"]) {
  test(`${name} cannot be placed in front of a dead player`, () => {
    const game = createCommandTestGame();
    const target = game.players.find((player) => player.id !== game.turn)!;
    giveCharacter(game, target.id, "rubeus_hagrid", 0);
    target.hand = [];
    target.tableau = [];
    game.deadPlayers = [target.id];
    const card = testCard(900, name);
    findPlayer(game, game.turn).hand.unshift(card);

    const { state } = play(
      game,
      [game.turn, { type: "hand", cardId: card.id, playerId: game.turn }],
      [game.turn, { type: "tableau", cardId: null, playerId: target.id }],
    );

    expect(state.events).toEqual([]);
    expect(findPlayer(state, target.id).tableau).toEqual([]);
    expect(findPlayer(state, game.turn).hand).toContainEqual(card);
  });
}
