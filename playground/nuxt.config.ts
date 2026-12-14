export default defineNuxtConfig({
  modules: ['quick-notes'],
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      supabaseUrl: '',
      supabaseKey: ''
    },
    geminiApiKey: ''
  },
  compatibilityDate: 'latest',
  myModule: {}
})
