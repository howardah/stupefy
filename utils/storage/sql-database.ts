import type { SQL } from "bun";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { CHECK_IN_TTL_MS, type RoomDatabase, type RoomTable } from "./types";

interface StateRow {
  state: string;
}

const SCHEMA_LOCK_ID = 7_883_733;

function createSql(options: SQL.Options): SQL {
  if (typeof Bun === "undefined") {
    throw new Error(
      "SQLite and PostgreSQL need the server to run on Bun. Node.js has MongoDB only.",
    );
  }
  return new Bun.SQL(options);
}

/** Written to mean the same in SQLite and PostgreSQL, so both share every query below. */
async function createTables(sql: SQL) {
  for (const table of ["game_rooms", "waiting_rooms"]) {
    await sql`
      create table if not exists ${sql(table)} (
        room_key text primary key,
        version bigint not null,
        is_open integer not null,
        purge_at bigint not null,
        state text not null
      )`;
  }
  await sql`create index if not exists waiting_rooms_open on waiting_rooms (is_open)`;
  await sql`
    create table if not exists player_check_ins (
      room_key text not null,
      player_id bigint not null,
      checked_in_at bigint not null,
      primary key (room_key, player_id)
    )`;
}

function createRoomTable(sql: SQL, name: string): RoomTable {
  const parse = (row: StateRow): unknown => JSON.parse(row.state);

  return {
    async find(key) {
      const [row] = await sql<StateRow[]>`select state from ${sql(name)} where room_key = ${key}`;
      return row ? parse(row) : null;
    },
    async insert({ isOpen, key, purgeAt, state, version }) {
      const rows = await sql`
        insert into ${sql(name)} (room_key, version, is_open, purge_at, state)
        values (${key}, ${version}, ${Number(isOpen)}, ${purgeAt}, ${JSON.stringify(state)})
        on conflict (room_key) do nothing
        returning room_key`;
      return rows.length === 1;
    },
    async listOpen() {
      const rows = await sql<StateRow[]>`select state from ${sql(name)} where is_open = 1`;
      return rows.map(parse);
    },
    async replace({ isOpen, key, purgeAt, state, version }, previousVersion) {
      const rows = await sql`
        update ${sql(name)}
        set version = ${version}, is_open = ${Number(isOpen)}, purge_at = ${purgeAt},
          state = ${JSON.stringify(state)}
        where room_key = ${key} and version = ${previousVersion}
        returning room_key`;
      return rows.length === 1;
    },
  };
}

function createDatabase(sql: SQL): RoomDatabase {
  return {
    close: () => sql.close(),
    async deleteExpired(now) {
      await sql`delete from game_rooms where purge_at <= ${now}`;
      await sql`delete from waiting_rooms where purge_at <= ${now}`;
      await sql`delete from player_check_ins where checked_in_at <= ${now - CHECK_IN_TTL_MS}`;
    },
    games: createRoomTable(sql, "game_rooms"),
    async readCheckIns(key) {
      const rows = await sql<Array<{ checked_in_at: number | string; player_id: number | string }>>`
        select player_id, checked_in_at from player_check_ins where room_key = ${key}`;
      // PostgreSQL returns bigint columns as text.
      return Object.fromEntries(rows.map((row) => [row.player_id, Number(row.checked_in_at)]));
    },
    async recordCheckIn(key, playerId, at) {
      await sql`
        insert into player_check_ins (room_key, player_id, checked_in_at)
        values (${key}, ${playerId}, ${at})
        on conflict (room_key, player_id) do update set checked_in_at = excluded.checked_in_at`;
    },
    waitingRooms: createRoomTable(sql, "waiting_rooms"),
  };
}

async function prepare(sql: SQL, setUp: () => Promise<unknown>): Promise<RoomDatabase> {
  try {
    await setUp();
    return createDatabase(sql);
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
