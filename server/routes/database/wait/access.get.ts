import { getWaitRoomAccess } from "~/utils/waitingRoomDB";
import { requireRoom } from "~/utils/request-fields";
import { defineRoomHandler, readFields } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) =>
  getWaitRoomAccess(requireRoom(await readFields(event))),
);
