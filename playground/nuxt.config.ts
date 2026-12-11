export default defineNuxtConfig({
  modules: ['my-module'],
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      supabaseUrl: '',
      supabaseKey: ''
    }
  },
  compatibilityDate: 'latest',
  myModule: {}
})
