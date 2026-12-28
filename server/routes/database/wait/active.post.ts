import { updateActive } from "~/utils/waitingRoomDB";
import {
  defineRoomHandler,
  readFields,
  readSession,
  requireText,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return updateActive(readSession(event, body), requireText(body, "sessionId"));
});
