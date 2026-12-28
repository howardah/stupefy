import { describe, expect, test } from "bun:test";
import type { GameState } from "../../types";
import { isMollyPrompt, isResolutionEvent } from "../events";
import { createCommandTestGame, findPlayer, giveCharacter, play, testCard } from "../test-helpers";
import { incrementTurn } from "../turn-cycle";
import type { GameplayCommand } from "./types";

type Step = [number, GameplayCommand];

const takeHit: GameplayCommand = { type: "popup", action: "takeHit", index: 0 };
const VICTIM = 22;

/** Each attack is one Bea (22) will lose her last life to, started by Ada (11). */
const attacks: Record<string, { card: string; start: GameplayCommand; targets: number[] }> = {
  duel: { card: "wizards_duel", start: { type: "character", playerId: VICTIM }, targets: [22] },
  mass: { card: "garroting_gas", start: { type: "table", cardId: null }, targets: [11, 22, 33] },
  single: { card: "stupefy", start: { type: "character", playerId: VICTIM }, targets: [22] },
};

function attackedGame(kind: string): GameState {
  const { card, start } = attacks[kind]!;
  const game = createCommandTestGame();
  // Without roles nobody can win, so these games carry on after a death.
  for (const player of game.players) player.role = undefined;
  findPlayer(game, 11).hand = [testCard(90, card)];
  Object.assign(findPlayer(game, VICTIM).character, { health: 1 });
  findPlayer(game, VICTIM).hand = [testCard(91, "accio"), testCard(92, "accio")];
  return play(game, [11, { type: "hand", cardId: 90, playerId: 11 }], [11, start]).state;
}

/** Everyone still targeted answers the attack; nobody may be asked twice. */
function answerRest(kind: string, state: GameState): GameState {
  const others = attacks[kind]!.targets.filter((id) => id !== VICTIM);
  return play(state, ...others.map((id): Step => [id, takeHit])).state;
}

function openPrompts(state: GameState) {
  return (state.events ?? []).filter((event) => !isResolutionEvent(event));
}

function expectNoPromptForTheDead(state: GameState) {
  for (const event of openPrompts(state).filter((entry) => !isMollyPrompt(entry))) {
    expect(event.target.filter((id) => state.deadPlayers?.includes(Number(id)))).toEqual([]);
  }
}

for (const kind of Object.keys(attacks)) {
  describe(`death interrupting a ${kind} attack`, () => {
    test("Lily saves the victim, who is not asked again", () => {
      const game = attackedGame(kind);
      giveCharacter(game, 33, "lily_potter");
      const hit = play(game, [VICTIM, takeHit]).state;
      expect(hit.turnCycle.phase).toBe("death");

      const saved = play(hit, [33, { type: "popup", action: "lily_yes", index: 0 }]).state;
      expect(saved.deadPlayers).toEqual([]);
      expect(findPlayer(saved, 33).character).toMatchObject({ health: 3 });
      expect(openPrompts(saved).some((event) => event.target.includes(VICTIM))).toBe(false);

      const done = answerRest(kind, saved);
      expect(openPrompts(done)).toEqual([]);
      expect(findPlayer(done, VICTIM).character).toMatchObject({ health: 1 });
      expect(done.turnCycle).toMatchObject({ action: "", phase: "initial" });
    });

    test("Lily declines and no prompt is left for the dead victim", () => {
      const game = attackedGame(kind);
      giveCharacter(game, 33, "lily_potter");
      const declined = play(
        game,
        [VICTIM, takeHit],
        [33, { type: "popup", action: "lily_no", index: 1 }],
      ).state;

      expect(declined.deadPlayers).toEqual([VICTIM]);
      expectNoPromptForTheDead(declined);
      const done = answerRest(kind, declined);
      expect(openPrompts(done)).toEqual([]);
      expect(done.turnCycle).toMatchObject({ action: "", phase: "initial" });
    });

    for (const choice of ["skip", "gift"] as const) {
      test(`Molly dies and can ${choice} her cards, leaving nothing behind`, () => {
        const game = attackedGame(kind);
        giveCharacter(game, VICTIM, "molly_weasley", 1);
        const dying = play(game, [VICTIM, takeHit]).state;
        expect(isMollyPrompt(dying.events?.[0])).toBe(true);
        expectNoPromptForTheDead(dying);

        const settled = play(dying, [
          VICTIM,
          choice === "skip"
            ? { type: "popup", action: "molly", index: 0 }
            : { type: "character", playerId: 33 },
        ]).state;
        expect(findPlayer(settled, VICTIM)).toMatchObject({ hand: [], tableau: [] });
        expect(findPlayer(settled, 33).hand.some((card) => card.id === 91)).toBe(choice === "gift");
        expectNoPromptForTheDead(settled);

        const done = answerRest(kind, settled);
        expect(openPrompts(done)).toEqual([]);
        expect(done.turnCycle).toMatchObject({ action: "", phase: "initial" });
      });
    }
  });
}

test("a duel can be fought back and lost by the challenger", () => {
  const game = attackedGame("duel");
  findPlayer(game, VICTIM).hand = [testCard(95, "stupefy")];
  Object.assign(findPlayer(game, 11).character, { health: 1 });

  const { state } = play(
    game,
    [VICTIM, { type: "hand", cardId: 95, playerId: VICTIM }],
    [VICTIM, { type: "popup", action: "duel", index: 1 }],
    [11, takeHit],
  );

  expect(state.deadPlayers).toEqual([11]);
  expect(state.turn).toBe(VICTIM);
  expect(state.turnCycle).toMatchObject({ draw: 2, phase: "initial" });
  expect(play(state, [11, { type: "deck", pile: "draw" }]).state).toEqual(state);
});

describe("dead players and turns", () => {
  test("incrementTurn returns when every player is dead", () => {
    expect(incrementTurn(11, [11, 22, 33], [11, 22, 33])).toBe(11);
  });

  test("the turn waits for open prompts before leaving a dead active player", () => {
    const game = attackedGame("mass");
    Object.assign(findPlayer(game, 11).character, { health: 1 });

    const dead = play(game, [11, takeHit]).state;
    expect(dead.deadPlayers).toEqual([11]);
    expect(dead.turn).toBe(11);

    const done = play(dead, [22, takeHit], [33, takeHit]).state;
    expect(done.deadPlayers).toEqual([11, 22]);
    expect(done.turn).toBe(33);
    expect(done.turnCycle.phase).toBe("initial");
  });

  test("a game where everyone dies settles instead of hanging", () => {
    const game = attackedGame("mass");
    for (const player of game.players) {
      Object.assign(player.character, { health: 1 });
      player.hand = [];
    }

    const { state } = play(game, [11, takeHit], [22, takeHit], [33, takeHit]);
    expect(state.deadPlayers).toHaveLength(3);
    expect(openPrompts(state)).toEqual([]);
    expect(play(state, [11, { type: "end-turn" }]).state).toEqual(state);
  });

  test("Three Broomsticks heals the living and never the dead", () => {
    const game = createCommandTestGame();
    for (const player of game.players) player.role = undefined;
    findPlayer(game, 11).hand = [testCard(93, "three_broomsticks")];
    Object.assign(findPlayer(game, 22).character, { health: 0 });
    game.deadPlayers = [22];

    const { state } = play(
      game,
      [11, { type: "hand", cardId: 93, playerId: 11 }],
      [11, { type: "table", cardId: null }],
    );
    expect(findPlayer(state, 22).character).toMatchObject({ health: 0 });
    expect(findPlayer(state, 33).character).toMatchObject({ health: 4 });
  });
});
