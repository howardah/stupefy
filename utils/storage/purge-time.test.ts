import { expect, test } from "bun:test";
import { purgeTime } from "./purge-time";

const DAY = 24 * 60 * 60 * 1000;

test("rooms are kept for a day after they expire", () => {
  expect(purgeTime(5000, 1000)).toBe(5000 + DAY);
});

test("a room still being saved after its expiry is kept for a day from now", () => {
  expect(purgeTime(1000, 5000)).toBe(5000 + DAY);
  expect(purgeTime(undefined, 5000)).toBe(5000 + DAY);
});
