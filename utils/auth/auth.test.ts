import { describe, expect, test } from "bun:test";
import {
  createPlayerToken,
  hashPassword,
  hashToken,
  matchesToken,
  verifyPassword,
} from "./credentials";
import { assertPlayer, sessionCookieName } from "./player-session";

describe("room passwords", () => {
  test("verify with symbols, spaces and accents, and never store the original", async () => {
    const password = "Pässword #1 & ~ 魔法";
    const stored = await hashPassword(password);

    expect(stored).not.toContain(password);
    expect(await verifyPassword(password, stored)).toBe(true);
    expect(await verifyPassword("wrong", stored)).toBe(false);
    expect(await hashPassword(password)).not.toBe(stored);
  });

  test("work whatever characters they use, including only a space", async () => {
    for (const password of ["my pass", "a-b#1", "élan", "🪄✨", " ", "%20&pw=x"]) {
      const stored = await hashPassword(password);
      expect(await verifyPassword(password, stored)).toBe(true);
      expect(await verifyPassword(`${password}.`, stored)).toBe(false);
    }
  });

  test("match however the keyboard builds an accented letter", async () => {
    expect(await verifyPassword("e\u0301lan", await hashPassword("\u00e9lan"))).toBe(true);
  });

  test("a plain password from an old room never matches", async () => {
    expect(await verifyPassword("hunter2", "hunter2")).toBe(false);
  });
});

describe("player sessions", () => {
  const token = createPlayerToken();
  const other = createPlayerToken();
  const room = {
    players: [{ id: 11 }, { id: 22 }, { id: 33 }],
    tokenHashes: { "11": hashToken(token), "22": hashToken(other), "44": hashToken(token) },
  };
  const session = (playerId: number, value?: string) => ({ playerId, room: "Hall", token: value });

  test("accept only the token issued for that player", () => {
    expect(() => assertPlayer(room, session(11, token))).not.toThrow();
    expect(() => assertPlayer(room, session(22, token))).toThrow("not signed in");
    expect(() => assertPlayer(room, session(11))).toThrow("not signed in");
    expect(() => assertPlayer(room, session(33, token))).toThrow("not signed in");
    expect(() => assertPlayer(room, session(44, token))).toThrow("not signed in");
    expect(() => assertPlayer({ players: room.players }, session(11, token))).toThrow();
    expect(matchesToken(token, token)).toBe(false);
  });

  test("cookies are separate per room and player, and stable across spellings", () => {
    const name = sessionCookieName("Order of the Phoenix", 11);

    expect(name).toMatch(/^[a-z0-9-]+$/);
    expect(sessionCookieName(" order of the phoenix ", 11)).toBe(name);
    expect(sessionCookieName("Order of the Phoenix", 22)).not.toBe(name);
    expect(sessionCookieName("Great Hall", 11)).not.toBe(name);
  });
});
