import type { PublicWaitingRoom, WaitingRoomState } from "../types";
import { ensureReadyMap } from "./lifecycle";
import { findHostId } from "./membership";

/** Lists fields one by one so the password hash and session tokens can never slip out. */
export function toPublicRoom(room: WaitingRoomState): PublicWaitingRoom {
  return {
    activePlayerIds: [...new Set(Object.values(room.active ?? {}).map(Number))],
    chat: room.chat,
    hasPassword: Boolean(room.passwordHash),
    hostId: findHostId(room),
    players: room.players.map(({ id, name }) => ({ id, name })),
    ready: ensureReadyMap(room),
    roomName: room.roomName,
    status: room.status ?? "waiting",
  };
}
