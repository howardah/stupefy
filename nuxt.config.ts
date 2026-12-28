import { fileURLToPath } from "node:url";

export default defineNuxtConfig({
  app: { head: { htmlAttrs: { lang: "en" }, title: "Stupefy" } },
  compatibilityDate: "2026-03-12",
  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  hooks: {
    // Decided here because only Nitro knows the final preset, which some hosts choose by themselves.
    "nitro:init"({ options }) {
      const platform = options.preset.startsWith("cloudflare") ? "cloudflare" : "server";
      options.plugins.push(
        fileURLToPath(new URL(`server/database/${platform}.ts`, import.meta.url)),
      );
    },
  },
  modules: ["@nuxt/ui"],
  // Used by the Cloudflare build only: adds what it built to the settings in wrangler.jsonc.
  nitro: { cloudflare: { deployConfig: true } },
  runtimeConfig: {
    public: {
      // Set with NUXT_PUBLIC_DEBUG_MODE=true. Sends every hand to every player, so testing only.
      debugMode: false,
    },
  },
  srcDir: ".",
  // The app has one light theme, so a dark system setting must not turn Nuxt UI's text white.
  ui: { colorMode: false },
});
