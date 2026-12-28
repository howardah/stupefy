import type { SQL } from "bun";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { createSqlRooms, createTables } from "./sql-rooms";
import type { RoomDatabase } from "./types";

const SCHEMA_LOCK_ID = 7_883_733;

function createSql(options: SQL.Options): SQL {
  if (typeof Bun === "undefined") {
    throw new Error(
      "SQLite and PostgreSQL need the server to run on Bun. Node.js has MongoDB only.",
    );
  }
  return new Bun.SQL(options);
}

async function prepare(sql: SQL, setUp: () => Promise<unknown>): Promise<RoomDatabase> {
  try {
    await setUp();
    return createSqlRooms(sql, () => sql.close());
  } catch (error) {
    await sql.close();
    throw error;
  }
}

export async function openSqliteDatabase(filename: string): Promise<RoomDatabase> {
  if (filename !== ":memory:") await mkdir(dirname(filename), { recursive: true });

  const sql = createSql({ adapter: "sqlite", filename });
  return prepare(sql, async () => {
    // Waits for another process's write instead of failing. Set first, as the next line can wait too.
    await sql`pragma busy_timeout = 5000`;
    await sql`pragma journal_mode = wal`;
    await sql`pragma synchronous = normal`;
    await createTables(sql);
  });
}

export async function openPostgresDatabase(url: string): Promise<RoomDatabase> {
  const sql = createSql({ adapter: "postgres", url });
  return prepare(sql, () =>
    sql.begin(async (transaction) => {
      // Servers starting together would otherwise collide while creating the same tables.
      await transaction`select pg_advisory_xact_lock(${SCHEMA_LOCK_ID})`;
      await createTables(transaction);
    }),
  );
}
