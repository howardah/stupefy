import { removeActiveSession } from "~/utils/waitingRoomDB";
import {
  defineRoomHandler,
  readFields,
  readSession,
  requireText,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return removeActiveSession(readSession(event, body), requireText(body, "sessionId"));
});
