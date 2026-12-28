import type { BoardAlert, GameState } from "../../types";

/** A single player intent. The server decides whether it is legal and what it changes. */
export type GameplayCommand =
  | { type: "apparate"; index: number }
  | { type: "character"; playerId: number }
  | { type: "choose-character"; fileName: string }
  | { type: "deck"; pile: "draw" | "discard" }
  | { type: "end-turn" }
  /** `cardId` picks from the player's own hand, `cardIndex` from a hand they cannot see. */
  | { type: "hand"; cardId?: number; cardIndex?: number; playerId: number }
  | { type: "popup"; action: string; index: number }
  | { type: "power"; power: string }
  /** Answers for a disconnected player, so the others can play on. */
  | { type: "skip-absent"; playerId: number }
  /** `cardId: null` is the empty slot. */
  | { type: "table"; cardId: number | null }
  | { type: "tableau"; cardId: number | null; playerId: number };

export type CommandAlert = Pick<BoardAlert, "message" | "tone">;

export interface CommandResult {
  alerts: CommandAlert[];
  /** False when the command was refused or had no effect on the shared state. */
  applied: boolean;
  state: GameState;
}
