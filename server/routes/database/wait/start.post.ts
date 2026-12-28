import { startWaitRoomGame } from "~/utils/waitingRoomDB";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  await startWaitRoomGame(readSession(event, await readFields(event)));
  return { started: true };
});
