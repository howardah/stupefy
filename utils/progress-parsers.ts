import type { GameLogEntry, GameOutcome, GameRoomStatus } from "./types";

type Fields = Record<string, unknown>;

const isNumber = (value: unknown): value is number => typeof value === "number";

function asFields(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

function asGameRoomStatus(value: unknown): GameRoomStatus | undefined {
  return value === "active" || value === "archived" || value === "finished" ? value : undefined;
}

function asTimestamps(value: unknown): Record<string, number> {
  return Object.fromEntries(
    Object.entries(asFields(value)).filter((entry): entry is [string, number] =>
      isNumber(entry[1]),
    ),
  );
}

function asGameLog(value: unknown): GameLogEntry[] {
  if (!Array.isArray(value)) return [];

  return value.map(asFields).map((entry, index) => ({
    id: isNumber(entry.id) ? entry.id : index + 1,
    message: typeof entry.message === "string" ? entry.message : "",
    targetMessage: typeof entry.targetMessage === "string" ? entry.targetMessage : undefined,
    targets: Array.isArray(entry.targets) ? entry.targets.filter(isNumber) : undefined,
  }));
}

function asGameOutcome(value: unknown): GameOutcome | undefined {
  const { side, winners } = asFields(value);
  if (side !== "death eaters" && side !== "ministry" && side !== "werewolf") return undefined;
  return { side, winners: Array.isArray(winners) ? winners.filter(isNumber) : [] };
}

export { asGameLog, asGameOutcome, asGameRoomStatus, asTimestamps };
