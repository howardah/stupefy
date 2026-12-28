import type { H3Event } from "h3";

/** Only a real `true` counts, so a typo in the environment leaves every hand hidden. */
export function isDebugMode(event: H3Event): boolean {
  return useRuntimeConfig(event).public.debugMode === true;
}
