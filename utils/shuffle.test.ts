import { describe, expect, test } from "bun:test";
import { seededRandom } from "../fixtures/seeded-random";
import roles from "./roles";
import { shuffle } from "./shuffle";

function countOrders(playerCount: number, trials: number) {
  const random = seededRandom(1);
  const counts = new Map<string, number>();
  for (let trial = 0; trial < trials; trial += 1) {
    const order = roles(playerCount, random).join(",");
    counts.set(order, (counts.get(order) ?? 0) + 1);
  }
  return [...counts.values()];
}

describe("shuffle", () => {
  test("keeps every item and leaves the input alone", () => {
    const items = [1, 2, 3, 4, 5];
    expect(shuffle(items).toSorted()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });

  for (const [playerCount, orders] of [
    [2, 2],
    [3, 6],
  ] as const) {
    test(`all ${orders} role orders for ${playerCount} players are about equally likely`, () => {
      const trials = 6000;
      const counts = countOrders(playerCount, trials);

      expect(counts).toHaveLength(orders);
      for (const count of counts) {
        expect(Math.abs(count - trials / orders)).toBeLessThan((trials / orders) * 0.15);
      }
    });
  }
});
