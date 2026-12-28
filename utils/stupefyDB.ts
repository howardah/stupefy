import type { GameCommandResponse, GameState } from "./types";
import { assertPlayer, type PlayerSession } from "./auth/player-session";
import { getAwayPlayers } from "./gameplay/absence";
import { applyCommand } from "./gameplay/commands/apply";
import type { CommandResult, GameplayCommand } from "./gameplay/commands/types";
import { createPlayerView } from "./gameplay/player-view";
import { RoomError } from "./room-error";
import { applyGameRoomLifecycle } from "./room-lifecycle";
import { readGameRoom, recordSeen, saveGameRoom } from "./storage/game-rooms";

interface ViewOptions {
  revealAll: boolean;
}

const MAX_WRITE_ATTEMPTS = 5;

async function readGameFor(session: PlayerSession): Promise<GameState> {
  const game = await readGameRoom(session.room);
  if (!game || game.status === "archived") {
    throw new RoomError(404, "This game could not be found.");
  }

  assertPlayer(game, session);
  return game;
}

/** Reads the game for one player, which also counts as that player checking in. */
async function getPlayerGame(session: PlayerSession, options: ViewOptions): Promise<GameState> {
  const game = await recordSeen(session.room, await readGameFor(session), session.playerId);
  return createPlayerView(game, session.playerId, options);
}

/** Applies a command to the latest game, starting over if another player saves first. */
async function runPlayerCommand(
  session: PlayerSession,
  command: GameplayCommand,
  options: ViewOptions,
): Promise<GameCommandResponse> {
  const respond = (result: CommandResult): GameCommandResponse => ({
    alerts: result.alerts,
    applied: result.applied,
    room: createPlayerView(result.state, session.playerId, options),
  });

  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const current = await recordSeen(session.room, await readGameFor(session), session.playerId);
    const awayPlayers = getAwayPlayers(current);
    const result = applyCommand({ ...current, awayPlayers }, session.playerId, command);
    if (!result.applied) return respond(result);

    // Always moves forward, so two saves in the same millisecond still get different versions.
    const last_updated = Math.max(Date.now(), (current.last_updated ?? 0) + 1);
    const next = applyGameRoomLifecycle({
      ...result.state,
      expiresAt: undefined,
      last_updated,
    });
    if (await saveGameRoom(session.room, current, next)) return respond({ ...result, state: next });
  }

  const latest = await readGameFor(session);
  throw new RoomError(409, "The table changed before your move could be applied. Try again.", {
    room: createPlayerView(latest, session.playerId, options),
  });
}

export { getPlayerGame, runPlayerCommand };
