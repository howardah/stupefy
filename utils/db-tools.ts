import { randomInt } from "node:crypto";

type HasId = {
  id: number;
};

/** The waiting room chat signs its own messages with this id, so no player may have it. */
export const SYSTEM_PLAYER_ID = 100;

const MAX_PLAYER_ID = 1_000_000;

export function idGenerator(taken: HasId[], pick = () => randomInt(1, MAX_PLAYER_ID)): number {
  let id = pick();

  while (id < 1 || id === SYSTEM_PLAYER_ID || taken.some((entry) => entry.id === id)) {
    id = pick();
  }

  return id;
}
