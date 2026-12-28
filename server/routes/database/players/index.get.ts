import { getPlayerGame } from "~/utils/stupefyDB";
import { isDebugMode } from "~/server/utils/debug-mode";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const session = readSession(event, await readFields(event));
  return getPlayerGame(session, { revealAll: isDebugMode(event) });
});
