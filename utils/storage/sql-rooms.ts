import { CHECK_IN_TTL_MS, type RoomDatabase, type RoomTable } from "./types";

/** The part of `Bun.SQL` the queries need: a tag that binds values, and names when called plainly. */
export interface RoomSql {
  <Rows extends unknown[] = unknown[]>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): PromiseLike<Rows>;
  (name: string): unknown;
}

interface StateRow {
  state: string;
}

/**
 * Written to mean the same in SQLite, PostgreSQL and D1, so all of them share every query below.
 * D1 creates its tables from `migrations/` instead, so a change here needs a new file there.
 */
export async function createTables(sql: RoomSql) {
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

function createRoomTable(sql: RoomSql, name: string): RoomTable {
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

export function createSqlRooms(sql: RoomSql, close: () => Promise<void>): RoomDatabase {
  return {
    close,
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
