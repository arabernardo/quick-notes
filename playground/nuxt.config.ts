export default defineNuxtConfig({
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      supabaseUrl: '',
      supabaseKey: '',
      summaryApiBase: ''
    },
    geminiApiKey: ''
  },
  routeRules: {
    '/api/summary': {
      headers: {
        'Access-Control-Allow-Origin': 'https://localhost',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type'
      }
    }
  },
  compatibilityDate: 'latest'
})
