// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@nuxt/ui", "dayjs-nuxt"],
  devtools: { enabled: true },

  css: ["~/assets/css/main.css"],

  compatibilityDate: "2026-12-01",
});
