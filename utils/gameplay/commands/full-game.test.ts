import { afterEach, expect, spyOn, test } from "bun:test";
import { seededRandom } from "../../../fixtures/seeded-random";
import { initialise } from "../../card-setup";
import { parseGameState } from "../../parsers";
import type { GameState } from "../../types";
import { getAwaitedPlayers } from "../absence";
import { createBoardViewState } from "../bootstrap";
import { countAllCards } from "../core";
import { getPowerActions } from "../power-actions";
import { applyCommand } from "./apply";
import type { GameplayCommand } from "./types";

/** One game for each table size from 2 to 7. Set these to sweep more games by hand. */
const GAMES = Number(process.env.FULL_GAME_COUNT ?? 6);
const FIRST_SEED = Number(process.env.FULL_GAME_SEED ?? 1);
const MAX_MOVES = 4000;

let restoreRandom = () => {};
afterEach(() => restoreRandom());

/** Every command a player could send. Most are refused, which is part of what is tested. */
function possibleCommands(state: GameState, id: number): GameplayCommand[] {
  const board = createBoardViewState(state, { id, room: "" });
  const own = state.players.find((player) => player.id === id)!;
  if (Array.isArray(own.character)) {
    return own.character.map(({ fileName }) => ({ type: "choose-character", fileName }));
  }

  return [
    ...own.hand.map((card) => ({ type: "hand" as const, cardId: card.id, playerId: id })),
    ...state.players.flatMap((player): GameplayCommand[] => [
      { type: "character", playerId: player.id },
      { type: "tableau", cardId: null, playerId: player.id },
      { type: "hand", cardIndex: 0, playerId: player.id },
      ...player.tableau.map((card) => ({
        type: "tableau" as const,
        cardId: card.id ?? null,
        playerId: player.id,
      })),
    ]),
    ...[null, ...(state.table ?? []).map((card) => card.id ?? null)].map((cardId) => ({
      type: "table" as const,
      cardId,
    })),
    ...board.actions.options.map((option, index) => ({
      type: "popup" as const,
      action: option.function,
      index,
    })),
    ...getPowerActions(board).map(({ id: power }) => ({ type: "power" as const, power })),
    ...state.players.map((_, index) => ({ type: "apparate" as const, index })),
    { type: "deck", pile: "draw" },
    { type: "deck", pile: "discard" },
    { type: "end-turn" },
  ];
}

/** Tries commands in random order until one changes the game. */
function playRandomMove(state: GameState, random: () => number): GameState | null {
  const awaited = getAwaitedPlayers(createBoardViewState(state, { id: 0, room: "" }));
  // Neville and Molly may act while the game waits for someone else.
  const anytime = state.players.filter(
    ({ id, power }) =>
      !awaited.includes(id) &&
      (power.includes("neville_longbottom") || power.includes("molly_weasley")),
  );
  const actors = [...awaited, ...anytime.map((player) => player.id)];
  const commands = actors.flatMap((id) =>
    possibleCommands(state, id).map((command) => ({ command, id, order: random() })),
  );

  for (const { command, id } of commands.toSorted((left, right) => left.order - right.order)) {
    const result = applyCommand(state, id, command);
    if (result.applied) return parseGameState(structuredClone(result.state));
  }
  return null;
}

function describeState({ deck, events, turn, turnCycle }: GameState) {
  return JSON.stringify({ discards: deck.discards.length, event: events?.[0], turn, turnCycle });
}

test(`${GAMES} random games always have a legal move, keep every card and end`, () => {
  for (let seed = FIRST_SEED; seed < FIRST_SEED + GAMES; seed += 1) {
    const random = seededRandom(seed);
    const spy = spyOn(Math, "random").mockImplementation(random);
    restoreRandom = () => spy.mockRestore();

    const seats = Array.from({ length: 2 + (seed % 6) }, (_, index) => index + 1);
    let state: GameState = initialise(
      seats.map((id) => ({ character: [], hand: [], id, name: `P${id}`, power: [], tableau: [] })),
    );
    const total = countAllCards(state).length;

    let moves = 0;
    for (; state.status !== "finished" && moves < MAX_MOVES; moves += 1) {
      const next = playRandomMove(state, random);
      if (!next) throw new Error(`Game ${seed} is stuck: ${describeState(state)}`);

      const cards = countAllCards(next);
      // Felix Felicis is the only card that leaves the game, and there is one of it.
      if (cards.duplicates > 0 || cards.length < total - 1) {
        throw new Error(
          `Game ${seed} went from ${total} to ${cards.length} cards, duplicates ${cards.catcher}, after ${describeState(state)}`,
        );
      }
      if (next.inPlay?.length && !next.events?.length) {
        throw new Error(`Game ${seed} left a card in play after ${describeState(state)}`);
      }
      state = next;
    }
    expect({ seed, status: state.status }).toEqual({ seed, status: "finished" });
  }
}, 60_000);
