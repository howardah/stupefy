import { getDatabase, setDatabase, setDatabaseOpener } from "~/utils/storage/database";
import { createD1Database, type D1Binding } from "~/utils/storage/d1-database";

interface CloudflareEnv {
  DB?: D1Binding;
}

/**
 * For Cloudflare Workers. A Worker may not connect or start timers before a request, so the D1
 * binding is picked up from the first one, and Cloudflare's scheduler asks for the hourly cleanup.
 */
export default defineNitroPlugin((nitroApp) => {
  let isBound = false;

  function bind(env: CloudflareEnv | undefined) {
    if (isBound || !env?.DB) return;
    setDatabase(createD1Database(env.DB));
    isBound = true;
  }

  setDatabaseOpener(async () => {
    throw new Error('No D1 database is bound as "DB". See "Deploy to Cloudflare" in README.md.');
  });

  nitroApp.hooks.hook("request", (event) => bind(event.context.cloudflare?.env));
  nitroApp.hooks.hook("cloudflare:scheduled", async ({ env }) => {
    bind(env as CloudflareEnv);
    await (await getDatabase()).deleteExpired(Date.now());
  });
});
