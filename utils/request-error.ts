import type { GameState } from "./types";

function readStatusMessage(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null || !("statusMessage" in value)) return undefined;
  return typeof value.statusMessage === "string" ? value.statusMessage : undefined;
}

/**
 * The message a route sent with a failed request, or a fallback when it sent none. The shape is
 * checked by hand because Nuxt rewraps fetch errors that happen while a page loads.
 */
export function requestErrorMessage(error: unknown, fallback: string): string {
  const body = (error as { data?: unknown } | null | undefined)?.data;
  return readStatusMessage(body) || readStatusMessage(error) || fallback;
}

/** True when the server no longer accepts this browser's seat, or the room is gone. */
export function isSeatLost(error: unknown): boolean {
  const status = (error as { statusCode?: number } | null | undefined)?.statusCode;
  return status === 401 || status === 404;
}

/** On a conflict the server sends the latest table inside the error body, as its own `data`. */
export function conflictRoom(error: unknown): GameState | null {
  const body = (error as { data?: { data?: { room?: GameState } } } | null | undefined)?.data;
  return body?.data?.room ?? null;
}
