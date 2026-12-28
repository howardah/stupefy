import { describe, expect, test } from "bun:test";
import {
  readPassword,
  requireBoolean,
  requireChatText,
  requireNewRoom,
  requirePlayerId,
  requirePlayerName,
  requireRoom,
  requireSessionId,
} from "./request-fields";
import { RoomError } from "./room-error";
import { MAX_CHAT_LENGTH, MAX_PLAYER_NAME_LENGTH, MAX_ROOM_NAME_LENGTH } from "./room-limits";

function refusal(read: () => unknown) {
  try {
    read();
  } catch (error) {
    if (error instanceof RoomError) return { message: error.message, status: error.statusCode };
    throw error;
  }
  return null;
}

describe("request fields", () => {
  test("text is trimmed", () => {
    expect(requirePlayerName({ player: "  Luna " })).toBe("Luna");
    expect(requireRoom({ room: " Great Hall " })).toBe("Great Hall");
  });

  test.each(["!!!", "- -", "'"])("a room called %s is refused, because it has no key", (room) => {
    const expected = { message: "Room names need at least one letter or number.", status: 400 };
    expect(refusal(() => requireRoom({ room }))).toEqual(expected);
    expect(refusal(() => requireNewRoom({ room }))).toEqual(expected);
  });

  test("missing, blank and wrongly typed text gets a message the form can show", () => {
    expect(refusal(() => requireRoom({}))).toEqual({ message: "Enter a room name.", status: 400 });
    expect(refusal(() => requirePlayerName({ player: "  " }))?.message).toBe(
      "Enter a player name.",
    );
    expect(refusal(() => requireChatText({ text: { $ne: "" } }))?.message).toBe(
      "The message must be text.",
    );
    expect(refusal(() => readPassword({ pw: 5 }))?.message).toBe("The password must be text.");
  });

  test("text has a maximum length", () => {
    const longest = "a".repeat(MAX_PLAYER_NAME_LENGTH);
    expect(requirePlayerName({ player: longest })).toBe(longest);
    expect(refusal(() => requirePlayerName({ player: `${longest}a` }))).toEqual({
      message: "The player name can be at most 24 characters long.",
      status: 400,
    });
    expect(refusal(() => requireChatText({ text: "a".repeat(MAX_CHAT_LENGTH + 1) }))?.status).toBe(
      400,
    );
  });

  test("only new rooms have to use the short name limit, so older rooms still open", () => {
    const room = "a".repeat(MAX_ROOM_NAME_LENGTH + 1);
    expect(refusal(() => requireNewRoom({ room }))?.status).toBe(400);
    expect(requireRoom({ room })).toBe(room);
  });

  test("a password is optional and keeps its spaces", () => {
    expect(readPassword({})).toBe("");
    expect(readPassword({ pw: " mischief " })).toBe(" mischief ");
  });

  test("player ids are positive whole numbers, as numbers or from a query string", () => {
    expect(requirePlayerId({ playerId: 11 })).toBe(11);
    expect(requirePlayerId({ playerId: "11" })).toBe(11);
    for (const playerId of [undefined, null, "", "0", -1, 1.5, true, [5], "1e3"]) {
      expect(refusal(() => requirePlayerId({ playerId }))?.status).toBe(400);
    }
  });

  test("session ids and flags have the expected shape", () => {
    expect(requireSessionId({ sessionId: "a1-b2" })).toBe("a1-b2");
    expect(refusal(() => requireSessionId({ sessionId: "a.b" }))?.status).toBe(400);
    expect(requireBoolean({ ready: false }, "ready")).toBe(false);
    expect(refusal(() => requireBoolean({ ready: "yes" }, "ready"))?.status).toBe(400);
  });
});
