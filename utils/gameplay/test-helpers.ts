import type { BoardViewState, CharacterPowerName, GameCard, GameState } from "../types";
import { sampleGameRoomSnapshot } from "../../fixtures/sample-game-room";
import { createBoardViewState } from "./bootstrap";
import { applyCommand } from "./commands/apply";
import type { GameplayCommand } from "./commands/types";
import { getPrimaryCharacter } from "./core";

function createGameplayTestState(playerId = 11) {
  return createBoardViewState(structuredClone(sampleGameRoomSnapshot), {
    id: playerId,
    room: "Sample Room",
  });
}

/** A game at the start of player 11's turn, with no prompts open and no selection. */
function createCommandTestGame(): GameState {
  const game = structuredClone(sampleGameRoomSnapshot);
  game.events = [];
  game.table = [];
  game.turnCycle = {
    action: "",
    cards: [],
    draw: 2,
    felix: [],
    hotseat: -1,
    phase: "initial",
    shots: 1,
    used: [],
  };
  return game;
}

function findPlayer(state: Pick<BoardViewState, "players">, id: number) {
  return state.players.find((player) => player.id === id)!;
}

function giveCharacter(game: GameState, id: number, fileName: CharacterPowerName, health = 4) {
  const player = findPlayer(game, id);
  Object.assign(getPrimaryCharacter(player)!, { fileName, health, shortName: fileName });
  player.power = [fileName];
  return player;
}

function testCard(id: number, name: string): GameCard {
  return { fileName: name, house: "G", id, name, power: {} };
}

/** Plays commands in order as `[playerId, command]`, collecting every alert along the way. */
function play(game: GameState, ...steps: Array<[number, GameplayCommand]>) {
  const alerts: string[] = [];
  let state = game;
  for (const [playerId, command] of steps) {
    const result = applyCommand(state, playerId, command);
    alerts.push(...result.alerts.map((alert) => alert.message));
    state = result.state;
  }
  return { alerts, state };
}

export {
  createCommandTestGame,
  createGameplayTestState,
  findPlayer,
  giveCharacter,
  play,
  testCard,
};
