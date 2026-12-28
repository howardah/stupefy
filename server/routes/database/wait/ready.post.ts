import { updateReadyStatus } from "~/utils/waitingRoomDB";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return updateReadyStatus(readSession(event, body), body.ready === true);
});
