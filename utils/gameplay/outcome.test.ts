import { describe, expect, test } from "bun:test";
import { parseGameState } from "../parsers";
import type { GameOutcome, Role } from "../types";
import { getGameOutcome } from "./outcome";
import { createPlayerView } from "./player-view";
import { createCommandTestGame, findPlayer, play, testCard } from "./test-helpers";

const SEATS: Role[] = ["minister", "auror", "death eater", "death eater", "werewolf"];
const [MINISTER, AUROR, EATER, OTHER_EATER, WOLF] = [1, 2, 3, 4, 5] as const;

function outcomeAfter(...deadPlayers: number[]) {
  const [template] = createCommandTestGame().players;
  const players = SEATS.map((role, index) => ({ ...template!, id: index + 1, role }));
  return getGameOutcome({ deadPlayers, players });
}

describe("win conditions", () => {
  test("the game goes on while the Minister and any enemy live", () => {
    expect(outcomeAfter()).toBeNull();
    expect(outcomeAfter(EATER, OTHER_EATER)).toBeNull();
    expect(outcomeAfter(AUROR, EATER, WOLF)).toBeNull();
  });

  test("the Ministry wins once every Death Eater and Werewolf is dead, Aurors included", () => {
    const expected: GameOutcome = { side: "ministry", winners: [MINISTER, AUROR] };
    expect(outcomeAfter(EATER, OTHER_EATER, WOLF)).toEqual(expected);
    expect(outcomeAfter(AUROR, EATER, OTHER_EATER, WOLF)).toEqual(expected);
  });

  test("the Death Eaters win when the Minister dies, even the dead ones", () => {
    const expected: GameOutcome = { side: "death eaters", winners: [EATER, OTHER_EATER] };
    expect(outcomeAfter(MINISTER)).toEqual(expected);
    expect(outcomeAfter(MINISTER, EATER, OTHER_EATER)).toEqual(expected);
  });

  test("the Werewolf wins only as the last player alive", () => {
    expect(outcomeAfter(MINISTER, AUROR, EATER, OTHER_EATER)).toEqual({
      side: "werewolf",
      winners: [WOLF],
    });
    expect(outcomeAfter(MINISTER, EATER, OTHER_EATER)?.side).toBe("death eaters");
  });

  test("if everyone dies at once the Minister is dead, so the Death Eaters win", () => {
    expect(outcomeAfter(1, 2, 3, 4, 5)?.side).toBe("death eaters");
  });

  test("a game without a Minister is never decided", () => {
    const game = createCommandTestGame();
    for (const player of game.players) player.role = undefined;
    expect(getGameOutcome({ ...game, deadPlayers: [11, 22, 33] })).toBeNull();
  });
});

const takeHit = { type: "popup", action: "takeHit", index: 0 } as const;

function gasGame(...dying: number[]) {
  const game = createCommandTestGame();
  findPlayer(game, 33).role = "werewolf";
  findPlayer(game, 11).hand = [testCard(60, "garroting_gas")];
  for (const id of dying) {
    Object.assign(findPlayer(game, id).character, { health: 1 });
    if (id !== 11) findPlayer(game, id).hand = [];
  }
  return play(
    game,
    [11, { type: "hand", cardId: 60, playerId: 11 }],
    [11, { type: "table", cardId: null }],
  ).state;
}

describe("ending a game", () => {
  test("a mass attack is answered by everyone before a winner is declared", () => {
    const first = play(gasGame(11, 22, 33), [11, takeHit], [22, takeHit]).state;
    expect(first.status).not.toBe("finished");
    expect(play(first, [33, takeHit]).state.outcome?.side).toBe("death eaters");
  });

  test("everyone sees the same result and all roles, and no move is accepted", () => {
    const { state } = play(gasGame(11), [11, takeHit], [22, takeHit], [33, takeHit]);
    const saved = parseGameState(structuredClone(state))!;

    expect(saved).toMatchObject({ events: [], status: "finished" });
    for (const viewer of [11, 22, 33]) {
      const view = createPlayerView(saved, viewer);
      expect(view.outcome).toEqual({ side: "death eaters", winners: [22] });
      expect(view.players.map((player) => player.role)).toEqual([
        "minister",
        "death eater",
        "werewolf",
      ]);
    }

    const late = play(saved, [22, { type: "end-turn" }], [22, { type: "deck", pile: "draw" }]);
    expect(late.alerts).toEqual(["This game is over.", "This game is over."]);
    expect(late.state).toEqual(saved);
  });
});
