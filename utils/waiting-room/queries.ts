import type { OpenWaitingRoomSummary, PublicWaitingRoom, WaitingRoomAccessState } from "../types";
import { assertPlayer, type PlayerSession } from "../auth/player-session";
import { RoomError } from "../room-error";
import { isWaitingRoomAvailable } from "../room-lifecycle";
import { normalizeRoomName } from "../room";
import { toPublicRoom } from "./public-room";
import { readOpenWaitingRooms, readWaitingRoom } from "./repository";

async function getWaitRoom(session: PlayerSession): Promise<PublicWaitingRoom> {
  const room = await readWaitingRoom(session.room);
  if (!room || room.status === "archived") {
    throw new RoomError(404, "This room could not be found.");
  }

  assertPlayer(room, session);
  return toPublicRoom(room);
}

async function getWaitRoomAccess(room: string): Promise<WaitingRoomAccessState> {
  const currentRoom = await readWaitingRoom(room);

  if (!currentRoom || currentRoom.status === "archived") {
    return {
      exists: false,
      hasPassword: false,
      roomName: normalizeRoomName(room),
    };
  }

  return {
    exists: true,
    hasPassword: Boolean(currentRoom.passwordHash),
    roomName: currentRoom.roomName,
  };
}

/** Rooms anyone can join. Expired ones are left out here, and deleted by the hourly cleanup. */
async function listOpenWaitRooms(): Promise<OpenWaitingRoomSummary[]> {
  const rooms = await readOpenWaitingRooms();

  return rooms
    .filter(isWaitingRoomAvailable)
    .map((room) => ({
      activeCount: Object.keys(room.active ?? {}).length,
      playerCount: room.players.length,
      roomName: room.roomName,
      updatedAt: Number(room.last_updated || 0),
    }))
    .sort(
      (left, right) =>
        right.updatedAt - left.updatedAt || left.roomName.localeCompare(right.roomName),
    );
}

export { getWaitRoom, getWaitRoomAccess, listOpenWaitRooms };
