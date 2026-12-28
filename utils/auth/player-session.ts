import { createHash } from "node:crypto";
import { RoomError } from "../room-error";
import { normalizeRoomKey } from "../room";
import { matchesToken } from "./credentials";

/** Who a request claims to be. The token is what proves it. */
export interface PlayerSession {
  playerId: number;
  room: string;
  token: string | undefined;
}

/** Scoped to room and player, so one browser can hold several test players at once. */
export function sessionCookieName(room: string, playerId: number): string {
  const roomHash = createHash("sha256").update(normalizeRoomKey(room)).digest("hex").slice(0, 16);
  return `stupefy-${roomHash}-${playerId}`;
}

export function assertPlayer(
  room: { players: Array<{ id: number }>; tokenHashes?: Record<string, string> },
  session: PlayerSession,
): void {
  const isPlayer = room.players.some((player) => player.id === session.playerId);

  if (!isPlayer || !matchesToken(session.token, room.tokenHashes?.[String(session.playerId)])) {
    throw new RoomError(401, "You are not signed in to this room. Join it again from the lobby.");
  }
}
