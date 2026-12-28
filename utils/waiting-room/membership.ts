import type { WaitingPlayer, WaitingRoomState } from "../types";
import { matchesToken } from "../auth/credentials";
import { SYSTEM_PLAYER_ID } from "../db-tools";
import { RoomError } from "../room-error";
import { MAX_PLAYERS } from "../room-limits";
import { appendChat, ensureReadyMap } from "./lifecycle";

/** Reads the session token a browser holds for one seat, if it has one. */
export type TokenLookup = (playerId: number) => string | undefined;

function connectedIds(room: WaitingRoomState): Set<number> {
  return new Set(Object.values(room.active ?? {}).map(Number));
}

function sameName(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

/** The longest-standing connected player, so a host who disappears cannot block the room. */
export function findHostId(room: WaitingRoomState): number | null {
  const connected = connectedIds(room);
  const host = room.players.find((player) => connected.has(player.id)) ?? room.players[0];
  return host?.id ?? null;
}

/** Finds the seat a returning browser already owns. The name alone proves nothing. */
export function findOwnSeat(
  room: WaitingRoomState,
  name: string,
  tokenFor: TokenLookup,
): WaitingPlayer | undefined {
  return room.players.find(
    (player) =>
      sameName(player.name, name) &&
      matchesToken(tokenFor(player.id), room.tokenHashes?.[String(player.id)]),
  );
}

export function addPlayer(
  room: WaitingRoomState,
  player: WaitingPlayer,
  tokenHash: string,
): WaitingRoomState {
  if (room.players.length >= MAX_PLAYERS) {
    throw new RoomError(409, `This room is full. A game can have at most ${MAX_PLAYERS} players.`);
  }
  if (room.players.some((entry) => sameName(entry.name, player.name))) {
    throw new RoomError(
      409,
      "That name is taken in this room. If it is yours, rejoin from the same browser, or ask the host to remove it.",
    );
  }

  const players = [...room.players, player];
  return {
    ...room,
    players,
    ready: ensureReadyMap({ ...room, players }),
    tokenHashes: { ...room.tokenHashes, [String(player.id)]: tokenHash },
  };
}

/** Frees a seat and signs its browser out. The last player to go closes the room. */
export function removePlayer(
  room: WaitingRoomState,
  playerId: number,
  reason: "left" | "removed",
): WaitingRoomState {
  const leaver = room.players.find((player) => player.id === playerId);
  if (!leaver) return room;

  const players = room.players.filter((player) => player.id !== playerId);
  const tokenHashes = { ...room.tokenHashes };
  delete tokenHashes[String(playerId)];
  const keptSessions = Object.entries(room.active ?? {}).filter(
    ([, id]) => Number(id) !== playerId,
  );
  const text =
    reason === "left" ? `${leaver.name} left the room.` : `${leaver.name} was removed by the host.`;

  return {
    ...room,
    active: Object.fromEntries(keptSessions),
    chat: appendChat(room.chat, { player: SYSTEM_PLAYER_ID, text, time: Date.now() }),
    players,
    // Someone left on their own must choose to start again, not be launched into a solo game.
    ready: players.length > 1 ? ensureReadyMap({ ...room, players }) : {},
    status: players.length > 0 ? room.status : "archived",
    tokenHashes,
  };
}

export function assertCanRemove(room: WaitingRoomState, callerId: number, targetId: number) {
  if (findHostId(room) !== callerId) {
    throw new RoomError(403, "Only the host can remove players.");
  }
  if (callerId === targetId) {
    throw new RoomError(400, "Use Leave room to give up your own seat.");
  }
  if (connectedIds(room).has(targetId)) {
    throw new RoomError(409, "That player is still connected. Only players marked Away can go.");
  }
}
