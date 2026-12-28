import { joinWaitRoom } from "~/utils/waitingRoomDB";
import {
  defineRoomHandler,
  readFields,
  readToken,
  requireRoom,
  requireText,
  writeSession,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  const room = requireRoom(body);
  const { roomName, session } = await joinWaitRoom(
    {
      password: typeof body.pw === "string" ? body.pw : "",
      player: requireText(body, "player"),
      room,
    },
    (playerId) => readToken(event, room, playerId),
  );

  writeSession(event, session);
  return { playerId: session.playerId, roomName };
});
