import { describe, expect, test } from "bun:test";
import { readDatabaseConfig } from "./config";

describe("choosing the database", () => {
  for (const [url, kind, expected] of [
    ["sqlite://data/stupefy.db", "sqlite", "data/stupefy.db"],
    ["sqlite:///data/stupefy.db", "sqlite", "/data/stupefy.db"],
    ["sqlite:stupefy.db", "sqlite", "stupefy.db"],
    ["postgres://host/stupefy", "postgres", "postgres://host/stupefy"],
    ["postgresql://host/stupefy", "postgres", "postgresql://host/stupefy"],
    ["mongodb://host", "mongodb", "mongodb://host"],
    ["mongodb+srv://host", "mongodb", "mongodb+srv://host"],
  ] as const) {
    test(`${url} uses ${kind}`, () => {
      expect(readDatabaseConfig({ DATABASE_URL: url })).toEqual({ kind, url: expected });
    });
  }

  test("the older MongoDB settings still work", () => {
    expect(readDatabaseConfig({ MONGO_URI: "mongodb://mongo-db:27017/stupefy" })).toEqual({
      kind: "mongodb",
      url: "mongodb://mongo-db:27017/stupefy",
    });
    expect(
      readDatabaseConfig({
        MONGO_STUPEFY_CLUSTER: "cluster",
        MONGO_STUPEFY_PW: "pw",
        MONGO_STUPEFY_UN: "un",
      }).url,
    ).toBe("mongodb+srv://un:pw@cluster.mongodb.net/stupefy?retryWrites=true&w=majority");
  });

  test("DATABASE_URL wins over the older settings", () => {
    const env = { DATABASE_URL: "sqlite://a.db", MONGO_URI: "mongodb://host" };
    expect(readDatabaseConfig(env).kind).toBe("sqlite");
  });

  test("a missing or unsupported setting explains itself without repeating the value", () => {
    expect(() => readDatabaseConfig({})).toThrow("No database is configured");
    expect(() => readDatabaseConfig({ MONGO_STUPEFY_UN: "un" })).toThrow("No database");
    expect(() => readDatabaseConfig({ DATABASE_URL: "sqlite://" })).toThrow("no file path");

    const unsupported = () => readDatabaseConfig({ DATABASE_URL: "mysql://root:hunter2@host/db" });
    expect(unsupported).toThrow("not a supported database");
    expect(unsupported).not.toThrow("hunter2");
  });
});
