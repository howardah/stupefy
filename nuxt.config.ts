export default defineNuxtConfig({
  app: { head: { htmlAttrs: { lang: "en" }, title: "Stupefy" } },
  compatibilityDate: "2026-03-12",
  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  modules: ["@nuxt/ui"],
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
