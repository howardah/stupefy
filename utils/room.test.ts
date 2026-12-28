import { describe, expect, test } from "bun:test";
import { normalizeRoomKey, normalizeRoomName } from "./room";

describe("room naming helpers", () => {
  test("normalizeRoomName trims outer whitespace", () => {
    expect(normalizeRoomName("  Great Hall  ")).toBe("Great Hall");
  });

  test("normalizeRoomKey camel-cases the normalized room name", () => {
    expect(normalizeRoomKey("  Great Hall Showdown  ")).toBe("greatHallShowdown");
  });

  for (const [name, key] of [
    ["GreatHall", "greatHall"],
    ["HTMLRoom", "htmlRoom"],
    ["great-hall_2", "greatHall2"],
    ["Ann's Café", "annsCafe"],
    ["大厅", "大厅"],
    ["Hall 😀", "hall😀"],
    [" -!- ", ""],
  ] as const) {
    test(`normalizeRoomKey turns "${name}" into "${key}"`, () => {
      expect(normalizeRoomKey(name)).toBe(key);
    });
  }
});
