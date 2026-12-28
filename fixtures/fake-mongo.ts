import type { MongoClient } from "mongodb";

type Doc = Record<string, unknown>;

/**
 * Stands in for the one-document collections rooms are kept in. `beforeWrite` runs between a read
 * and its write, which is where another player's save would land.
 */
export function createFakeCollection(initial: Doc | null = null) {
  let doc = structuredClone(initial);
  const hooks: { beforeWrite?: () => void | Promise<void> } = {};

  async function runHook() {
    const hook = hooks.beforeWrite;
    await hook?.();
  }

  const collection = {
    findOne: async () => structuredClone(doc),
    insertOne: async (next: Doc) => {
      await runHook();
      if (doc) throw Object.assign(new Error("duplicate key"), { code: 11000 });
      doc = structuredClone(next);
    },
    replaceOne: async (filter: Doc, next: Doc) => {
      await runHook();
      // Like MongoDB, a `null` in the filter also matches a missing field.
      const matches = Object.entries(filter).every(
        ([key, value]) => (doc?.[key] ?? null) === value,
      );
      if (!doc || !matches) return { matchedCount: 0 };
      doc = structuredClone(next);
      return { matchedCount: 1 };
    },
    /** Supports only `$set` on a field of a nested object, such as `lastSeen.11`. */
    updateOne: async (_filter: Doc, { $set }: { $set: Doc }) => {
      for (const [path, value] of Object.entries($set)) {
        const [field, key] = path.split(".") as [string, string];
        if (doc) doc[field] = { ...(doc[field] as Doc | undefined), [key]: value };
      }
    },
  };

  return {
    client: { db: () => ({ collection: () => collection }) } as unknown as MongoClient,
    collection,
    current: () => doc,
    hooks,
    set: (next: Doc) => {
      doc = structuredClone(next);
    },
  };
}
