import { describe, expect, test } from "bun:test";
import { createCommandQueue } from "./queue";
import type { GameplayCommand } from "./types";

const draw: GameplayCommand = { type: "deck", pile: "draw" };
const endTurn: GameplayCommand = { type: "end-turn" };
const takeHit: GameplayCommand = { type: "popup", action: "takeHit", index: 0 };

function recorder(succeed = true) {
  const sent: string[] = [];
  let open = 0;
  let mostOpen = 0;
  const { send } = createCommandQueue(async (command) => {
    open += 1;
    mostOpen = Math.max(mostOpen, open);
    sent.push(command.type);
    await Bun.sleep(1);
    open -= 1;
    return succeed;
  });
  return { mostOpen: () => mostOpen, send, sent };
}

describe("command queue", () => {
  test("sends two quick draws, one after the other", async () => {
    const { mostOpen, send, sent } = recorder();
    await Promise.all([send(draw), send(draw), send(endTurn)]);

    expect(sent).toEqual(["deck", "deck", "end-turn"]);
    expect(mostOpen()).toBe(1);
  });

  test("counts a double click on a prompt once, but accepts it again later", async () => {
    const { send, sent } = recorder();
    await Promise.all([send(takeHit), send(takeHit)]);
    expect(sent).toHaveLength(1);

    await send(takeHit);
    expect(sent).toHaveLength(2);
  });

  test("drops what was waiting when a move fails", async () => {
    const { send, sent } = recorder(false);
    await Promise.all([send(draw), send(endTurn)]);
    expect(sent).toEqual(["deck"]);
  });
});
