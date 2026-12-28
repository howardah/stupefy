import { updateActive } from "~/utils/waitingRoomDB";
import { requireSessionId } from "~/utils/request-fields";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return updateActive(readSession(event, body), requireSessionId(body));
});
