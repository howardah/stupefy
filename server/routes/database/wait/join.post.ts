import { joinWaitRoom } from "~/utils/waitingRoomDB";
import {
  defineRoomHandler,
  readFields,
  requireRoom,
  requireText,
  writeSession,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  const { roomName, session } = await joinWaitRoom({
    password: typeof body.pw === "string" ? body.pw : "",
    player: requireText(body, "player"),
    room: requireRoom(body),
  });

  writeSession(event, session);
  return { playerId: session.playerId, roomName };
});
