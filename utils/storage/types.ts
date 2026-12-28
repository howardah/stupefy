/** One saved room. The columns exist so databases never have to look inside `state`. */
export interface RoomRecord {
  /** Listed in "Open Rooms": waiting for players, with no password. */
  isOpen: boolean;
  key: string;
  /** When the room may be deleted, in milliseconds. */
  purgeAt: number;
  state: object;
  version: number;
}

export interface RoomTable {
  find(key: string): Promise<unknown>;
  /** Creates the room. Returns false when one already exists under that key. */
  insert(record: RoomRecord): Promise<boolean>;
  listOpen(): Promise<unknown[]>;
  /**
   * Saves over `previousVersion` only. Returns false when someone else saved first. The check and
   * the write have to be one step in the database, or two players' moves could overwrite each other.
   */
  replace(record: RoomRecord, previousVersion: number): Promise<boolean>;
}

/** Everything the app needs from a database. `contract.test.ts` checks each one against this. */
export interface RoomDatabase {
  close(): Promise<void>;
  /** Removes rooms past their `purgeAt`, and check-ins too old to matter. */
  deleteExpired(now: number): Promise<void>;
  games: RoomTable;
  /** When each player last checked in, by player id. */
  readCheckIns(key: string): Promise<Record<string, number>>;
  /** Kept apart from the game, so checking in never counts as a move. */
  recordCheckIn(key: string, playerId: number, at: number): Promise<void>;
  waitingRooms: RoomTable;
}

export const CHECK_IN_TTL_MS = 3 * 24 * 60 * 60 * 1000;
