// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      title: 'Kalambury – Wylosuj losowe miasto z ciekawostkami',
      htmlAttrs: { lang: 'pl' },
    },
  },
  runtimeConfig: {
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-flash-lite',
  },
})
