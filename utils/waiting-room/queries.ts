import type { OpenWaitingRoomSummary, PublicWaitingRoom, WaitingRoomAccessState } from "../types";
import { assertPlayer, type PlayerSession } from "../auth/player-session";
import { RoomError } from "../room-error";
import { isGameRoomActive, isWaitingRoomAvailable } from "../room-lifecycle";
import { normalizeRoomKey, normalizeRoomName } from "../room";
import { prunePresence } from "./lifecycle";
import { toPublicRoom } from "./public-room";
import {
  listWaitingCollectionNames,
  readGameRoom,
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

async function listOpenWaitRooms(): Promise<OpenWaitingRoomSummary[]> {
  return withClient(async (client) => {
    const roomKeys = await listWaitingCollectionNames(client);
    const openRooms = await Promise.all(
      roomKeys.map(async (roomKey) => {
        // const _waitingCollection = await getWaitingCollection(client, roomKey);
        const waitingRoom = await readWaitingRoom(client, roomKey);

        if (!waitingRoom) {
          return null;
        }
        if (!isWaitingRoomAvailable(waitingRoom)) {
          // Records rooms that have expired. Losing to a newer save is fine.
          await saveWaitingRoom(client, roomKey, waitingRoom, waitingRoom);
          return null;
        }
        if (waitingRoom.passwordHash) {
          return null;
        }

        const existingGame = await readGameRoom(client, normalizeRoomKey(roomKey));
        if (existingGame && isGameRoomActive(existingGame)) {
          return null;
        }

        const prunedRoom = prunePresence(waitingRoom);

        return {
          activeCount: Object.keys(prunedRoom.active || {}).length,
          playerCount: prunedRoom.players.length,
          roomName: prunedRoom.roomName,
          updatedAt: Number(prunedRoom.last_updated || 0),
        } satisfies OpenWaitingRoomSummary;
      }),
    );

    return openRooms
      .filter((room): room is OpenWaitingRoomSummary => room !== null)
      .sort((left, right) => {
        if (right.updatedAt !== left.updatedAt) {
          return right.updatedAt - left.updatedAt;
        }

        return left.roomName.localeCompare(right.roomName);
      });
  });
}

export { getWaitRoom, getWaitRoomAccess, listOpenWaitRooms };
