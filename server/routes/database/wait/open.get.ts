import { listOpenWaitRooms } from "~/utils/waitingRoomDB";
import { defineRoomHandler } from "~/server/utils/room-request";

export default defineRoomHandler(() => listOpenWaitRooms());
