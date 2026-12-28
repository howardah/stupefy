import { closeDatabase, getDatabase } from "~/utils/storage/database";
import { readDatabaseConfig } from "~/utils/storage/config";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

async function deleteExpiredRooms() {
  try {
    await (await getDatabase()).deleteExpired(Date.now());
  } catch (error) {
    console.error("[storage] Could not delete expired rooms.", error);
  }
}

function stop(error: unknown): never {
  console.error(`[storage] ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

export default defineNitroPlugin((nitroApp) => {
  let kind = "";
  try {
    kind = readDatabaseConfig().kind;
  } catch (error) {
    stop(error);
  }

  getDatabase()
    .then(() => {
      console.info(`[storage] Connected to ${kind}.`);
      return deleteExpiredRooms();
    })
    .catch((error: unknown) => {
      // A database server may still be starting, and the next request tries again. A file or a
      // runtime that does not work now never will.
      if (kind === "sqlite" || typeof Bun === "undefined") stop(error);
      console.error(`[storage] Could not connect to ${kind}. Will try again.`, error);
    });

  const timer = setInterval(deleteExpiredRooms, CLEANUP_INTERVAL_MS);
  nitroApp.hooks.hook("close", async () => {
    clearInterval(timer);
    await closeDatabase();
  });
});
