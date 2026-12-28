import type { RoomDatabase } from "./types";
import { type DatabaseConfig, readDatabaseConfig } from "./config";

let current: Promise<RoomDatabase> | undefined;

/** Loads only the driver in use. */
export async function openDatabase({ kind, url }: DatabaseConfig): Promise<RoomDatabase> {
  if (kind === "mongodb") {
    const { openMongoDatabase } = await import("./mongo-database");
    return openMongoDatabase(url);
  }

  const { openPostgresDatabase, openSqliteDatabase } = await import("./sql-database");
  return kind === "sqlite" ? openSqliteDatabase(url) : openPostgresDatabase(url);
}

/** The one connection this process shares. A failed attempt is forgotten, so the next call retries. */
export function getDatabase(): Promise<RoomDatabase> {
  current ??= Promise.resolve()
    .then(() => openDatabase(readDatabaseConfig()))
    .catch((error: unknown) => {
      current = undefined;
      throw error;
    });
  return current;
}

/** Replaces the shared connection, for tests. */
export function setDatabase(database: RoomDatabase | undefined) {
  current = database && Promise.resolve(database);
}

export async function closeDatabase() {
  const closing = current;
  current = undefined;
  await (await closing)?.close();
}
