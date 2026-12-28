import { makeWaitRoom } from "~/utils/waitingRoomDB";
import { readPassword, requireNewRoom, requirePlayerName } from "~/utils/request-fields";
import { defineRoomHandler, readFields, writeSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  const { roomName, session } = await makeWaitRoom({
    password: readPassword(body),
    player: requirePlayerName(body),
    room: requireNewRoom(body),
  });

  writeSession(event, session);
  return { playerId: session.playerId, roomName };
});
