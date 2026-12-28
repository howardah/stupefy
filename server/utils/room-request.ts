import type { H3Event } from "h3";
import {
  createError,
  defineEventHandler,
  deleteCookie,
  getCookie,
  getQuery,
  getRequestProtocol,
  readBody,
  setCookie,
  setResponseHeader,
} from "h3";
import { type PlayerSession, sessionCookieName } from "~/utils/auth/player-session";
import { type Fields, requirePlayerId, requireRoom } from "~/utils/request-fields";
import { RoomError } from "~/utils/room-error";

const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/** Wraps a route so expected failures become HTTP errors and nothing player-specific is cached. */
export function defineRoomHandler<Result>(handler: (event: H3Event) => Promise<Result>) {
  return defineEventHandler(async (event) => {
    setResponseHeader(event, "Cache-Control", "no-store");

    try {
      return await handler(event);
    } catch (error) {
      if (error instanceof RoomError) {
        throw createError({
          data: error.data,
          statusCode: error.statusCode,
          statusMessage: error.message,
        });
      }
      throw error;
    }
  });
}

function asFields(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

export async function readFields(event: H3Event): Promise<Fields> {
  return asFields(event.method === "GET" ? getQuery(event) : await readBody(event));
}

export function readToken(event: H3Event, room: string, playerId: number): string | undefined {
  return getCookie(event, sessionCookieName(room, playerId));
}

/** Reads who is calling. The room lookup still has to check the token with `assertPlayer`. */
export function readSession(event: H3Event, fields: Fields): PlayerSession {
  const room = requireRoom(fields);
  const playerId = requirePlayerId(fields);
  return { playerId, room, token: readToken(event, room, playerId) };
}

export function clearSession(event: H3Event, session: PlayerSession) {
  deleteCookie(event, sessionCookieName(session.room, session.playerId), { path: "/" });
}

/** On Cloudflare only the original request knows, because Nitro passes on neither socket nor scheme. */
function isHttps(event: H3Event): boolean {
  const { request } = (event.context.cloudflare ?? {}) as { request?: Request };
  return getRequestProtocol(event) === "https" || request?.url.startsWith("https:") === true;
}

export function writeSession(event: H3Event, session: PlayerSession & { token: string }) {
  setCookie(event, sessionCookieName(session.room, session.playerId), session.token, {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: isHttps(event),
  });
}
