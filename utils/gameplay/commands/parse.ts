import type { GameplayCommand } from "./types";

type Fields = Record<string, unknown>;

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isCardSlot(value: unknown): value is number | null {
  return value === null || isId(value);
}

function parseHandCommand(input: Fields): GameplayCommand | null {
  const { cardId, cardIndex, playerId } = input;
  if (!isId(playerId)) return null;
  if (isId(cardId)) return { type: "hand", cardId, playerId };
  return isId(cardIndex) ? { type: "hand", cardIndex, playerId } : null;
}

/** Rebuilds a command from untrusted input, keeping only the fields it is allowed to have. */
export function parseCommand(value: unknown): GameplayCommand | null {
  if (typeof value !== "object" || value === null) return null;
  const input = value as Fields;

  switch (input.type) {
    case "end-turn":
      return { type: "end-turn" };
    case "apparate":
      return isId(input.index) ? { type: "apparate", index: input.index } : null;
    case "character":
      return isId(input.playerId) ? { type: "character", playerId: input.playerId } : null;
    case "choose-character":
      return typeof input.fileName === "string"
        ? { type: "choose-character", fileName: input.fileName }
        : null;
    case "deck":
      return input.pile === "draw" || input.pile === "discard"
        ? { type: "deck", pile: input.pile }
        : null;
    case "hand":
      return parseHandCommand(input);
    case "popup":
      return typeof input.action === "string" && isId(input.index)
        ? { type: "popup", action: input.action, index: input.index }
        : null;
    case "power":
      return typeof input.power === "string" ? { type: "power", power: input.power } : null;
    case "skip-absent":
      return isId(input.playerId) ? { type: "skip-absent", playerId: input.playerId } : null;
    case "table":
      return isCardSlot(input.cardId) ? { type: "table", cardId: input.cardId } : null;
    case "tableau":
      return isCardSlot(input.cardId) && isId(input.playerId)
        ? { type: "tableau", cardId: input.cardId, playerId: input.playerId }
        : null;
    default:
      return null;
  }
}
