import type { RoomDatabase } from "./types";

type OpenDatabase = () => Promise<RoomDatabase>;

let current: Promise<RoomDatabase> | undefined;
let open: OpenDatabase = async () => {
  throw new Error("No database was set up when the server started.");
};

/** Set once at startup by the plugin for the platform the app was built for. */
export function setDatabaseOpener(opener: OpenDatabase) {
  open = opener;
}

/** The one connection this process shares. A failed attempt is forgotten, so the next call retries. */
export function getDatabase(): Promise<RoomDatabase> {
  current ??= Promise.resolve()
    .then(open)
    .catch((error: unknown) => {
      current = undefined;
      throw error;
    });
  return current;
}

/** Replaces the shared connection. */
export function setDatabase(database: RoomDatabase | undefined) {
  current = database && Promise.resolve(database);
}

export async function closeDatabase() {
  const closing = current;
  current = undefined;
  await (await closing)?.close();
}
