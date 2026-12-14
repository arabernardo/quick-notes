export default defineNuxtConfig({
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      supabaseUrl: '',
      supabaseKey: ''
    },
    geminiApiKey: ''
  },
  compatibilityDate: 'latest'
})
