import { reopenWaitRoom } from "~/utils/waitingRoomDB";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) =>
  reopenWaitRoom(readSession(event, await readFields(event))),
);
