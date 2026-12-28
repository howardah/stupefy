import type { GameState, WaitingRoomState } from "../types";
import { createPlayerToken, hashPassword, hashToken, verifyPassword } from "../auth/credentials";
import { assertPlayer, type PlayerSession } from "../auth/player-session";
import { idGenerator, SYSTEM_PLAYER_ID } from "../db-tools";
import { newRoom } from "../new-room";
import { isGameRoomActive, isWaitingRoomAvailable } from "../room-lifecycle";
import { RoomError } from "../room-error";
import { normalizeRoomKey } from "../room";
import { areAllPlayersReady, ensureReadyMap, playersForGame } from "./lifecycle";
import {
  addPlayer,
  assertCanRemove,
  findOwnSeat,
  removePlayer,
  type TokenLookup,
} from "./membership";
import { toPublicRoom } from "./public-room";
import { readGameRoom, readWaitingRoom, updateWaitingRoom, withClient } from "./repository";

interface EntryRequest {
  password: string;
  player: string;
  room: string;
}

interface EntryResult {
  roomName: string;
  session: PlayerSession & { token: string };
}

const WELCOME_MESSAGE =
  "Once everyone has joined the room, each player can click Ready. The game launches automatically once everyone is ready.";

const REMATCH_MESSAGE = "The last game is over. Click Ready to play again.";

type Client = Parameters<Parameters<typeof withClient>[0]>[0];

function requireSeat(room: WaitingRoomState | null, session: PlayerSession): WaitingRoomState {
  if (!room || room.status === "archived") {
    throw new RoomError(404, "This room could not be found.");
  }
  assertPlayer(room, session);
  return room;
}

/** Checks the caller's seat, saves the change and returns what players may see. */
async function changeRoom(
  session: PlayerSession,
  change: (room: WaitingRoomState) => Partial<WaitingRoomState>,
) {
  return withClient(async (client) =>
    toPublicRoom(
      await updateWaitingRoom(client, session.room, (current) => {
        const room = requireSeat(current, session);
        return { ...room, ...change(room) };
      }),
    ),
  );
}

function requireOpenRoom(room: WaitingRoomState | null): WaitingRoomState {
  if (!room || room.status === "archived") {
    throw new RoomError(404, "This room could not be found.");
  }
  if (!isWaitingRoomAvailable(room)) {
    throw new RoomError(409, "This game has already started.");
  }
  return room;
}

/** Takes a new seat, or returns to the caller's old one when `tokenFor` proves it is theirs. */
async function joinWaitRoom(request: EntryRequest, tokenFor: TokenLookup): Promise<EntryResult> {
  return withClient(async (client) => {
    let session = { playerId: 0, room: request.room, token: createPlayerToken() };

    const saved = await updateWaitingRoom(client, request.room, async (current) => {
      const ownSeat =
        current && current.status !== "archived"
          ? findOwnSeat(current, request.player, tokenFor)
          : undefined;
      if (current && ownSeat) {
        session = { ...session, playerId: ownSeat.id, token: tokenFor(ownSeat.id)! };
        return current;
      }

      const room = requireOpenRoom(current);
      if (room.passwordHash && !(await verifyPassword(request.password, room.passwordHash))) {
        throw new RoomError(403, "The password is incorrect.");
      }

      session = { ...session, playerId: idGenerator(room.players) };
      const player = { id: session.playerId, name: request.player };
      return addPlayer(room, player, hashToken(session.token));
    });

    return { roomName: saved.roomName, session };
  });
}

async function isRoomTaken(
  client: Client,
  room: string,
  current: WaitingRoomState | null,
): Promise<boolean> {
  if (!current || current.status === "archived") return false;
  if (isWaitingRoomAvailable(current)) return true;

  const game = await readGameRoom(client, room);
  return Boolean(game && isGameRoomActive(game));
}

async function makeWaitRoom(request: EntryRequest): Promise<EntryResult> {
  const token = createPlayerToken();
  const playerId = idGenerator([]);
  const passwordHash = request.password ? await hashPassword(request.password) : false;

  return withClient(async (client) => {
    await updateWaitingRoom(client, request.room, async (current) => {
      if (await isRoomTaken(client, request.room, current)) {
        throw new RoomError(409, "This room already exists and is still active.");
      }

      const now = Date.now();
      return {
        active: {},
        activeUpdatedAt: {},
        chat: [{ player: SYSTEM_PLAYER_ID, text: WELCOME_MESSAGE, time: now }],
        createdAt: now,
        last_updated: now,
        passwordHash,
        players: [{ id: playerId, name: request.player }],
        ready: { [String(playerId)]: false },
        roomName: request.room,
        status: "waiting",
        tokenHashes: { [String(playerId)]: hashToken(token) },
      };
    });

    return { roomName: request.room, session: { playerId, room: request.room, token } };
  });
}

async function leaveWaitRoom(session: PlayerSession) {
  await changeRoom(session, (room) =>
    removePlayer(requireOpenRoom(room), session.playerId, "left"),
  );
}

async function removeAbsentPlayer(session: PlayerSession, targetId: number) {
  return changeRoom(session, (room) => {
    requireOpenRoom(room);
    assertCanRemove(room, session.playerId, targetId);
    return removePlayer(room, targetId, "removed");
  });
}

async function updateActive(session: PlayerSession, sessionId: string) {
  return changeRoom(session, (room) => ({
    active: { ...room.active, [sessionId]: session.playerId },
    activeUpdatedAt: { ...room.activeUpdatedAt, [sessionId]: Date.now() },
  }));
}

async function removeActiveSession(session: PlayerSession, sessionId: string) {
  return changeRoom(session, (room) => {
    const active = { ...room.active };
    const activeUpdatedAt = { ...room.activeUpdatedAt };

    if (Number(active[sessionId]) === session.playerId) {
      delete active[sessionId];
      delete activeUpdatedAt[sessionId];
    }
    return { active, activeUpdatedAt };
  });
}

async function updateReadyStatus(session: PlayerSession, isReady: boolean) {
  return changeRoom(session, (room) => {
    requireOpenRoom(room);
    return { ready: { ...ensureReadyMap(room), [String(session.playerId)]: isReady } };
  });
}

async function addChat(session: PlayerSession, text: string) {
  return changeRoom(session, (room) => ({
    chat: [...room.chat, { player: session.playerId, text, time: Date.now() }],
  }));
}

async function startWaitRoomGame(session: PlayerSession): Promise<GameState> {
  return withClient(async (client) => {
    const room = requireSeat(await readWaitingRoom(client, session.room), session);
    const roomKey = normalizeRoomKey(session.room);
    const existingGame = await readGameRoom(client, roomKey);

    if (room.status === "in-game" && existingGame && isGameRoomActive(existingGame)) {
      return existingGame;
    }

    if (!areAllPlayersReady(room) || !isWaitingRoomAvailable(room)) {
      throw new RoomError(
        409,
        "The game cannot start until every player in the waiting room is ready.",
      );
    }

    const games = await newRoom({
      players: playersForGame(room),
      room: roomKey,
      sourceWaitingRoom: room.roomName,
      tokenHashes: room.tokenHashes ?? {},
    });
    if (!games?.[0]) {
      throw new RoomError(500, "Unable to create the game.");
    }

    await updateWaitingRoom(client, session.room, (current) => ({
      ...requireSeat(current, session),
      expiresAt: undefined,
      gameRoomKey: roomKey,
      last_updated: Date.now(),
      startedAt: room.startedAt ?? Date.now(),
      status: "in-game",
    }));
    return games[0];
  });
}

/** Reopens the waiting room after a finished game, keeping everyone's seat. */
async function reopenWaitRoom(session: PlayerSession) {
  return withClient(async (client) => {
    const saved = await updateWaitingRoom(client, session.room, async (current) => {
      const room = requireSeat(current, session);
      // Another player already chose to play again.
      if (isWaitingRoomAvailable(room)) return room;

      const game = await readGameRoom(client, session.room);
      if (game && isGameRoomActive(game)) {
        throw new RoomError(409, "This game is still being played.");
      }

      const now = Date.now();
      return {
        ...room,
        active: {},
        activeUpdatedAt: {},
        chat: [...room.chat, { player: SYSTEM_PLAYER_ID, text: REMATCH_MESSAGE, time: now }],
        expiresAt: undefined,
        gameRoomKey: undefined,
        last_updated: now,
        ready: {},
        startedAt: undefined,
        status: "waiting",
      };
    });
    return toPublicRoom(saved);
  });
}

export {
  addChat,
  joinWaitRoom,
  leaveWaitRoom,
  makeWaitRoom,
  removeAbsentPlayer,
  removeActiveSession,
  reopenWaitRoom,
  startWaitRoomGame,
  updateActive,
  updateReadyStatus,
};
