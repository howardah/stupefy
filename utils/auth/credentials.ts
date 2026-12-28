import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// node:crypto rather than Bun.password, because `nuxt dev` can run the server under Node.
const KEY_LENGTH = 32;
const SCHEME = "scrypt";

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // Keyboards differ in how they build accented letters, so compare one agreed form.
    scrypt(password.normalize("NFC"), salt, KEY_LENGTH, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

function isSameBuffer(left: Buffer, right: Buffer): boolean {
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return [SCHEME, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, key] = stored.split("$");
  if (scheme !== SCHEME || !salt || !key) return false;

  const derived = await deriveKey(password, Buffer.from(salt, "base64url"));
  return isSameBuffer(derived, Buffer.from(key, "base64url"));
}

export function createPlayerToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Tokens are long and random, so a plain digest is enough to keep the stored copy useless. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("base64url");
}

export function matchesToken(token: string | undefined, storedHash: string | undefined): boolean {
  if (!token || !storedHash) return false;
  return isSameBuffer(Buffer.from(hashToken(token)), Buffer.from(storedHash));
}
