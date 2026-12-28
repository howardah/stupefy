import type { GameState, WaitingRoomState } from "../types";
import { createPlayerToken, hashPassword, hashToken, verifyPassword } from "../auth/credentials";
import { assertPlayer, type PlayerSession } from "../auth/player-session";
import { idGenerator } from "../db-tools";
import { newRoom } from "../new-room";
import { isGameRoomActive, isWaitingRoomAvailable } from "../room-lifecycle";
import { RoomError } from "../room-error";
import { normalizeRoomKey } from "../room";
import { areAllPlayersReady, ensureReadyMap, playersForGame, toPublicRoom } from "./lifecycle";
import { readGameRoom, readWaitingRoom, withClient, writeWaitingRoom } from "./repository";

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

type Client = Parameters<Parameters<typeof withClient>[0]>[0];

async function requireRoomFor(client: Client, session: PlayerSession): Promise<WaitingRoomState> {
  const room = await readWaitingRoom(client, session.room);
  if (!room || room.status === "archived") {
    throw new RoomError(404, "This room could not be found.");
  }
  assertPlayer(room, session);
  return room;
}

/** Loads the caller's room, saves the changes and returns what players may see. */
async function changeRoom(
  session: PlayerSession,
  change: (room: WaitingRoomState) => Partial<WaitingRoomState>,
) {
  return withClient(async (client) => {
    const room = await requireRoomFor(client, session);
    return toPublicRoom(await writeWaitingRoom(client, session.room, { ...room, ...change(room) }));
  });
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

function requireFreeName(room: WaitingRoomState, name: string) {
  const sameName = room.players.find((player) => player.name === name);
  const activeIds = Object.values(room.active ?? {}).map(Number);

  if (sameName && activeIds.includes(sameName.id)) {
    throw new RoomError(
      409,
      "There is another active user with the same name! Choose a different name.",
    );
  }
}

async function joinWaitRoom(request: EntryRequest): Promise<EntryResult> {
  return withClient(async (client) => {
    const room = requireOpenRoom(await readWaitingRoom(client, request.room));

    if (room.passwordHash && !(await verifyPassword(request.password, room.passwordHash))) {
      throw new RoomError(403, "The password is incorrect.");
    }
    requireFreeName(room, request.player);

    const token = createPlayerToken();
    const playerId = idGenerator(room.players);
    const players = [...room.players, { id: playerId, name: request.player }];
    await writeWaitingRoom(client, request.room, {
      ...room,
      players,
      ready: ensureReadyMap({ ...room, players }),
      tokenHashes: { ...room.tokenHashes, [String(playerId)]: hashToken(token) },
    });

    return { roomName: room.roomName, session: { playerId, room: request.room, token } };
  });
}

async function isRoomTaken(client: Client, room: string): Promise<boolean> {
  const current = await readWaitingRoom(client, room);
  if (!current || current.status === "archived") return false;
  if (isWaitingRoomAvailable(current)) return true;

  const game = await readGameRoom(client, room);
  return Boolean(game && isGameRoomActive(game));
}

async function makeWaitRoom(request: EntryRequest): Promise<EntryResult> {
  return withClient(async (client) => {
    if (await isRoomTaken(client, request.room)) {
      throw new RoomError(409, "This room already exists and is still active.");
    }

    const token = createPlayerToken();
    const playerId = idGenerator([]);
    const now = Date.now();
    await writeWaitingRoom(client, request.room, {
      active: {},
      activeUpdatedAt: {},
      archivedAt: undefined,
      chat: [{ player: 100, text: WELCOME_MESSAGE, time: now }],
      createdAt: now,
      expiresAt: undefined,
      gameRoomKey: undefined,
      last_updated: now,
      passwordHash: request.password ? await hashPassword(request.password) : false,
      players: [{ id: playerId, name: request.player }],
      ready: { [String(playerId)]: false },
      roomName: request.room,
      startedAt: undefined,
      status: "waiting",
      tokenHashes: { [String(playerId)]: hashToken(token) },
    });

    return { roomName: request.room, session: { playerId, room: request.room, token } };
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
    const room = await requireRoomFor(client, session);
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

    await writeWaitingRoom(client, session.room, {
      ...room,
      expiresAt: undefined,
      gameRoomKey: roomKey,
      last_updated: Date.now(),
      startedAt: room.startedAt ?? Date.now(),
      status: "in-game",
    });
    return games[0];
  });
}

export {
  addChat,
  joinWaitRoom,
  makeWaitRoom,
  removeActiveSession,
  startWaitRoomGame,
  updateActive,
  updateReadyStatus,
};
