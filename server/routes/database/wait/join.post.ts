import { joinWaitRoom } from "~/utils/waitingRoomDB";
import { readPassword, requirePlayerName, requireRoom } from "~/utils/request-fields";
import {
  defineRoomHandler,
  readFields,
  readToken,
  writeSession,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  const room = requireRoom(body);
  const { roomName, session } = await joinWaitRoom(
    {
      password: readPassword(body),
      player: requirePlayerName(body),
      room,
    },
    (playerId) => readToken(event, room, playerId),
  );

  writeSession(event, session);
  return { playerId: session.playerId, roomName };
});
