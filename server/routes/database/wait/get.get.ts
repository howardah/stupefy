import { getWaitRoom } from "~/utils/waitingRoomDB";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) =>
  getWaitRoom(readSession(event, await readFields(event))),
);
