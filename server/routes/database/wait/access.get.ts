import { getWaitRoomAccess } from "~/utils/waitingRoomDB";
import { defineRoomHandler, readFields, requireRoom } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) =>
  getWaitRoomAccess(requireRoom(await readFields(event))),
);
