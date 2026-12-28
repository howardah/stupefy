import { leaveWaitRoom } from "~/utils/waitingRoomDB";
import {
  clearSession,
  defineRoomHandler,
  readFields,
  readSession,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const session = readSession(event, await readFields(event));
  await leaveWaitRoom(session);
  clearSession(event, session);
  return { left: true };
});
