import { addChat } from "~/utils/waitingRoomDB";
import { requireChatText } from "~/utils/request-fields";
import { defineRoomHandler, readFields, readSession } from "~/server/utils/room-request";

export default defineRoomHandler(async (event) => {
  const body = await readFields(event);
  return addChat(readSession(event, body), requireChatText(body));
});
