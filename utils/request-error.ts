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
