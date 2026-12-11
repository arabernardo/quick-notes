import { createClient } from '@supabase/supabase-js'

export default defineNuxtPlugin(() => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public

  return {
    provide: {
      supabase: createClient(supabaseUrl, supabaseKey)
    }
  }
})
