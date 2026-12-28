import { createSqlRooms, type RoomSql } from "./sql-rooms";
import type { RoomDatabase } from "./types";

/** The part of Cloudflare's D1 binding the app uses. */
export interface D1Binding {
  prepare(query: string): {
    bind(...values: unknown[]): { all(): Promise<{ results: unknown[] }> };
  };
}

class Name {
  constructor(readonly text: string) {}
}

/** Writes a tagged query the way D1 wants it: names in the text, and every value bound. */
function createD1Sql(binding: D1Binding): RoomSql {
  async function run(strings: TemplateStringsArray, values: unknown[]) {
    const bound: unknown[] = [];
    const query = strings.reduce((text, part, index) => {
      const value = values[index - 1];
      if (value instanceof Name) return `${text}"${value.text}"${part}`;
      bound.push(value);
      return `${text}?${part}`;
    });
    return (
      await binding
        .prepare(query)
        .bind(...bound)
        .all()
    ).results;
  }

  return ((first: TemplateStringsArray | string, ...values: unknown[]) =>
    typeof first === "string" ? new Name(first) : run(first, values)) as RoomSql;
}

/** Sends nothing until the first query. The tables come from `migrations/`, not from the app. */
export function createD1Database(binding: D1Binding): RoomDatabase {
  return createSqlRooms(createD1Sql(binding), async () => {});
}
