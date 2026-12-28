import { normalizeRoomKey, normalizeRoomName } from "./room";
import { RoomError } from "./room-error";
import {
  MAX_CHAT_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
  MAX_ROOM_NAME_LENGTH,
} from "./room-limits";

/** A request body or query string. Nothing in it can be trusted to have the right type. */
type Fields = Record<string, unknown>;

interface TextRule {
  /** How messages name the field, such as "player name". */
  label: string;
  max: number;
}

function requireText(fields: Fields, name: string, { label, max }: TextRule): string {
  const value = fields[name];
  if (value !== undefined && value !== null && typeof value !== "string") {
    throw new RoomError(400, `The ${label} must be text.`);
  }

  const text = value?.trim();
  if (!text) throw new RoomError(400, `Enter a ${label}.`);
  if (text.length > max) {
    throw new RoomError(400, `The ${label} can be at most ${max} characters long.`);
  }
  return text;
}

/** Finds a room by any spelling of its name. Older rooms may have longer names than new ones can. */
function requireRoom(fields: Fields): string {
  const room = normalizeRoomName(requireText(fields, "room", { label: "room name", max: 200 }));
  if (!normalizeRoomKey(room)) {
    throw new RoomError(400, "Room names need at least one letter or number.");
  }
  return room;
}

function requireNewRoom(fields: Fields): string {
  requireText(fields, "room", { label: "room name", max: MAX_ROOM_NAME_LENGTH });
  return requireRoom(fields);
}

function requirePlayerName(fields: Fields): string {
  return requireText(fields, "player", { label: "player name", max: MAX_PLAYER_NAME_LENGTH });
}

function requireChatText(fields: Fields): string {
  return requireText(fields, "text", { label: "message", max: MAX_CHAT_LENGTH });
}

/** Spaces are kept, because they may be part of the password. */
function readPassword({ pw }: Fields): string {
  if (pw === undefined || pw === null) return "";
  if (typeof pw !== "string") throw new RoomError(400, "The password must be text.");
  if (pw.length > MAX_PASSWORD_LENGTH) {
    throw new RoomError(400, `The password can be at most ${MAX_PASSWORD_LENGTH} characters long.`);
  }
  return pw;
}

function requireSessionId(fields: Fields): string {
  const sessionId = requireText(fields, "sessionId", { label: "session id", max: 64 });
  if (!/^[\w-]+$/.test(sessionId)) throw new RoomError(400, "The session id is not valid.");
  return sessionId;
}

function requirePlayerId(fields: Fields, name = "playerId"): number {
  const value = fields[name];
  // Query strings carry numbers as text.
  const isDigits = typeof value === "string" && /^\d{1,9}$/.test(value);
  const playerId = isDigits || typeof value === "number" ? Number(value) : Number.NaN;
  if (!Number.isSafeInteger(playerId) || playerId <= 0) {
    throw new RoomError(400, `The ${name} must be a player number.`);
  }
  return playerId;
}

function requireBoolean(fields: Fields, name: string): boolean {
  const value = fields[name];
  if (typeof value !== "boolean")
    throw new RoomError(400, `The ${name} value must be true or false.`);
  return value;
}

export type { Fields };
export {
  readPassword,
  requireBoolean,
  requireChatText,
  requireNewRoom,
  requirePlayerId,
  requirePlayerName,
  requireRoom,
  requireSessionId,
};
