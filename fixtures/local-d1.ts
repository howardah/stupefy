import { Glob } from "bun";
import { join } from "node:path";
import { getPlatformProxy } from "wrangler";
import type { D1Binding } from "../utils/storage/d1-database";

const ROOT = join(import.meta.dir, "..");

/** An empty D1 database in Cloudflare's local runtime, with the real migrations applied. */
export async function openLocalD1() {
  const { dispose, env } = await getPlatformProxy<{ DB: D1Binding }>({
    configPath: join(ROOT, "wrangler.jsonc"),
    persist: false,
  });

  const files = [...new Glob("*.sql").scanSync(join(ROOT, "migrations"))].sort();
  for (const file of files) {
    const text = (await Bun.file(join(ROOT, "migrations", file)).text()).replace(/^--.*$/gm, "");
    for (const statement of text.split(";").filter((part) => part.trim())) {
      await env.DB.prepare(statement).bind().all();
    }
  }
  return { binding: env.DB, dispose };
}
