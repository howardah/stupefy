import { removeAbsentPlayer } from "~/utils/waitingRoomDB";
import {
  defineRoomHandler,
  readFields,
  readSession,
  requirePlayerId,
} from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return removeAbsentPlayer(readSession(event, body), requirePlayerId(body, "targetId"));
});
