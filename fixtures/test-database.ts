import { setDatabase } from "../utils/storage/database";
import { openSqliteDatabase } from "../utils/storage/sql-database";
import type { RoomTable } from "../utils/storage/types";

type Hook = () => void | Promise<void>;

/** Runs `hook` between a read and its save, which is where another player's save would land. */
function withHook(table: RoomTable, hooks: { beforeSave?: Hook }): RoomTable {
  return {
    ...table,
    replace: async (record, previousVersion) => {
      await hooks.beforeSave?.();
      return table.replace(record, previousVersion);
    },
  };
}

/** Points the app at an empty in-memory database until the next call. */
export async function useTestDatabase() {
  const database = await openSqliteDatabase(":memory:");
  const hooks: { beforeSave?: Hook } = {};
  setDatabase({ ...database, games: withHook(database.games, hooks) });
  return { database, hooks };
}
