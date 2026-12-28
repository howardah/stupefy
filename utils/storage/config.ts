export type DatabaseKind = "mongodb" | "postgres" | "sqlite";

export interface DatabaseConfig {
  kind: DatabaseKind;
  /** A connection string, or a file path for SQLite. */
  url: string;
}

type Env = Record<string, string | undefined>;

const EXAMPLES =
  "Use sqlite://data/stupefy.db, postgres://user:password@host/database or mongodb://host/database. See .env.example.";

const KIND_BY_PROTOCOL: Record<string, DatabaseKind> = {
  mongodb: "mongodb",
  "mongodb+srv": "mongodb",
  postgres: "postgres",
  postgresql: "postgres",
  sqlite: "sqlite",
};

/** Never repeats the setting in errors, because it can hold a password. */
function parseDatabaseUrl(url: string): DatabaseConfig {
  const [, protocol = "", rest = ""] = /^([a-z+]+):(.*)$/i.exec(url) ?? [];
  const kind = KIND_BY_PROTOCOL[protocol.toLowerCase()];
  if (!kind) throw new Error(`DATABASE_URL is not a supported database. ${EXAMPLES}`);
  if (kind !== "sqlite") return { kind, url };

  const path = rest.replace(/^\/\//, "");
  if (!path) throw new Error(`DATABASE_URL has no file path for SQLite. ${EXAMPLES}`);
  return { kind, url: path };
}

/** The settings used before `DATABASE_URL` existed. */
function readMongoUrl(env: Env): string | undefined {
  if (env.MONGO_URI) return env.MONGO_URI;

  const { MONGO_STUPEFY_CLUSTER, MONGO_STUPEFY_PW, MONGO_STUPEFY_UN } = env;
  if (!MONGO_STUPEFY_CLUSTER || !MONGO_STUPEFY_PW || !MONGO_STUPEFY_UN) return undefined;
  return `mongodb+srv://${MONGO_STUPEFY_UN}:${MONGO_STUPEFY_PW}@${MONGO_STUPEFY_CLUSTER}.mongodb.net/stupefy?retryWrites=true&w=majority`;
}

export function readDatabaseConfig(env: Env = process.env): DatabaseConfig {
  if (env.DATABASE_URL) return parseDatabaseUrl(env.DATABASE_URL);

  const url = readMongoUrl(env);
  if (!url) throw new Error(`No database is configured. Set DATABASE_URL. ${EXAMPLES}`);
  return { kind: "mongodb", url };
}
