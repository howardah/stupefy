import type { DatabaseConfig } from "./config";
import type { RoomDatabase } from "./types";

/** Loads only the driver in use. Cloudflare never imports this file, so it ships without them. */
export async function openDatabase({ kind, url }: DatabaseConfig): Promise<RoomDatabase> {
  if (kind === "mongodb") {
    const { openMongoDatabase } = await import("./mongo-database");
    return openMongoDatabase(url);
  }

  const { openPostgresDatabase, openSqliteDatabase } = await import("./sql-database");
  return kind === "sqlite" ? openSqliteDatabase(url) : openPostgresDatabase(url);
}
