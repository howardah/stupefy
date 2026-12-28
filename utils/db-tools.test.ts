import { describe, expect, test } from "bun:test";
import { idGenerator } from "./db-tools";

describe("idGenerator", () => {
  test("skips 0, the chat's system id and ids that are taken", () => {
    const picks = [0, 100, 7, 8];
    expect(idGenerator([{ id: 7 }], () => picks.shift()!)).toBe(8);
  });

  test("only makes whole numbers above 0", () => {
    const ids = Array.from({ length: 5_000 }, () => idGenerator([]));
    expect(ids.every((id) => Number.isInteger(id) && id > 0 && id !== 100)).toBe(true);
  });
});
