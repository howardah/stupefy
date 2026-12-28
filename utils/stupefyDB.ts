import type { Collection, MongoClient } from "mongodb";
import type { GameCommandResponse, GameState } from "./types";
import { assertPlayer, type PlayerSession } from "./auth/player-session";
import { getAwayPlayers } from "./gameplay/absence";
import { applyCommand } from "./gameplay/commands/apply";
import type { CommandResult, GameplayCommand } from "./gameplay/commands/types";
import { createPlayerView } from "./gameplay/player-view";
import { createMongoClient } from "./mongo-client";
import { parseGameState } from "./parsers";
import { RoomError } from "./room-error";
import { applyGameRoomLifecycle } from "./room-lifecycle";
import { normalizeRoomKey } from "./room";

interface ViewOptions {
  revealAll: boolean;
}

const MAX_WRITE_ATTEMPTS = 5;
const SEEN_INTERVAL_MS = 10_000;

async function withGame<T>(
  room: string,
  runner: (collection: Collection<GameState>) => Promise<T>,
): Promise<T> {
  const client: MongoClient = createMongoClient();

  try {
    await client.connect();
    return await runner(client.db("stupefy").collection<GameState>(normalizeRoomKey(room)));
  } finally {
    await client.close();
  }
}

async function readGameFor(
  collection: Collection<GameState>,
  session: PlayerSession,
): Promise<GameState> {
  const parsed = parseGameState(await collection.findOne({ _id: 0 }));
  const game = parsed ? applyGameRoomLifecycle(parsed) : null;

  if (!game || game.status === "archived") {
    throw new RoomError(404, "This game could not be found.");
  }

  assertPlayer(game, session);
  return game;
}

/** Notes that a player is still here. Leaves `last_updated` alone, because the game did not change. */
async function recordSeen(
  collection: Collection<GameState>,
  game: GameState,
  playerId: number,
): Promise<GameState> {
  const now = Date.now();
  if (now - (game.lastSeen?.[playerId] ?? 0) < SEEN_INTERVAL_MS) return game;

  await collection.updateOne({ _id: 0 }, { $set: { [`lastSeen.${playerId}`]: now } });
  return { ...game, lastSeen: { ...game.lastSeen, [playerId]: now } };
}

/** Reads the game for one player, which also counts as that player checking in. */
async function viewLatest(
  collection: Collection<GameState>,
  session: PlayerSession,
  options: ViewOptions,
): Promise<GameState> {
  const game = await readGameFor(collection, session);
  const seen = await recordSeen(collection, game, session.playerId);
  return createPlayerView(seen, session.playerId, options);
}

async function getPlayerGame(session: PlayerSession, options: ViewOptions): Promise<GameState> {
  return withGame(session.room, (collection) => viewLatest(collection, session, options));
}

/** Saves only over the version the command was applied to. Returns false when someone got in first. */
async function saveResult(
  collection: Collection<GameState>,
  previous: GameState,
  next: GameState,
): Promise<boolean> {
  const { matchedCount } = await collection.replaceOne(
    { _id: 0, last_updated: previous.last_updated },
    parseGameState(next) ?? next,
  );
  return matchedCount === 1;
}

/** Applies a command to the latest game, starting over if another player saves first. */
async function applyToLatest(
  collection: Collection<GameState>,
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
    const current = await readGameFor(collection, session);
    const awayPlayers = getAwayPlayers(current);
    const result = applyCommand({ ...current, awayPlayers }, session.playerId, command);
    if (!result.applied) return respond(result);

    // Always moves forward, so two saves in the same millisecond still get different versions.
    const last_updated = Math.max(Date.now(), (current.last_updated ?? 0) + 1);
    const next = applyGameRoomLifecycle({
      ...result.state,
      expiresAt: undefined,
      lastSeen: { ...current.lastSeen, [session.playerId]: Date.now() },
      last_updated,
    });
    if (await saveResult(collection, current, next)) return respond({ ...result, state: next });
  }

  const latest = await readGameFor(collection, session);
  throw new RoomError(409, "The table changed before your move could be applied. Try again.", {
    room: createPlayerView(latest, session.playerId, options),
  });
}

async function runPlayerCommand(
  session: PlayerSession,
  command: GameplayCommand,
  options: ViewOptions,
): Promise<GameCommandResponse> {
  return withGame(session.room, (collection) =>
    applyToLatest(collection, session, command, options),
  );
}

export { applyToLatest, getPlayerGame, runPlayerCommand, viewLatest };
