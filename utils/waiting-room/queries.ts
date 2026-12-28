import type { MongoClient } from "mongodb";
import type { OpenWaitingRoomSummary, PublicWaitingRoom, WaitingRoomAccessState } from "../types";
import { assertPlayer, type PlayerSession } from "../auth/player-session";
import { RoomError } from "../room-error";
import { isWaitingRoomAvailable } from "../room-lifecycle";
import { normalizeRoomName } from "../room";
import { toPublicRoom } from "./public-room";
import {
  listWaitingCollectionNames,
  readWaitingRoom,
  saveWaitingRoom,
  withClient,
} from "./repository";

async function getWaitRoom(session: PlayerSession): Promise<PublicWaitingRoom> {
  return withClient(async (client) => {
    const room = await readWaitingRoom(client, session.room);
    if (!room || room.status === "archived") {
      throw new RoomError(404, "This room could not be found.");
    }

    assertPlayer(room, session);
    return toPublicRoom(room);
  });
}

async function getWaitRoomAccess(room: string): Promise<WaitingRoomAccessState> {
  return withClient(async (client) => {
    const currentRoom = await readWaitingRoom(client, room);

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
  });
}

/** Lists a room by its own status. An old game can share its name without being its game. */
async function readOpenRoom(
  client: MongoClient,
  roomKey: string,
): Promise<OpenWaitingRoomSummary | null> {
  const room = await readWaitingRoom(client, roomKey);
  if (!room) return null;

  if (!isWaitingRoomAvailable(room)) {
    // Records rooms that have expired. Losing to a newer save is fine.
    await saveWaitingRoom(client, roomKey, room, room);
    return null;
  }
  if (room.passwordHash) return null;

  return {
    activeCount: Object.keys(room.active ?? {}).length,
    playerCount: room.players.length,
    roomName: room.roomName,
    updatedAt: Number(room.last_updated || 0),
  };
}

async function findOpenRooms(client: MongoClient): Promise<OpenWaitingRoomSummary[]> {
  const roomKeys = await listWaitingCollectionNames(client);
  const rooms = await Promise.all(roomKeys.map((roomKey) => readOpenRoom(client, roomKey)));

  return rooms
    .filter((room): room is OpenWaitingRoomSummary => room !== null)
    .sort(
      (left, right) =>
        right.updatedAt - left.updatedAt || left.roomName.localeCompare(right.roomName),
    );
}

async function listOpenWaitRooms(): Promise<OpenWaitingRoomSummary[]> {
  return withClient(findOpenRooms);
}

export { findOpenRooms, getWaitRoom, getWaitRoomAccess, listOpenWaitRooms };
