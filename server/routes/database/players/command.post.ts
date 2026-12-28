import { parseCommand } from "~/utils/gameplay/commands/parse";
import { RoomError } from "~/utils/room-error";
import { runPlayerCommand } from "~/utils/stupefyDB";
import { isDebugMode } from "~/server/utils/debug-mode";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  const session = readSession(event, body);
  const command = parseCommand(body.command);

  if (!command) {
    throw new RoomError(400, "Unknown game command.");
  }

  return runPlayerCommand(session, command, { revealAll: isDebugMode(event) });
});
