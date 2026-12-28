import { removeAbsentPlayer } from "~/utils/waitingRoomDB";
import { requirePlayerId } from "~/utils/request-fields";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return removeAbsentPlayer(readSession(event, body), requirePlayerId(body, "targetId"));
});
