const GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * Rooms stay a day past their expiry. Counted from now if that is later, because a waiting room
 * stays open past its expiry while somebody is in it.
 */
export function purgeTime(expiresAt: number | undefined, now = Date.now()): number {
  return Math.max(expiresAt ?? now, now) + GRACE_MS;
}
