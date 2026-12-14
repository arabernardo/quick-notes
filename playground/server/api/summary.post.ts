import { GoogleGenAI } from '@google/genai'
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  // if (!import.meta.dev) {
  //   throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  // }

  const authorization = getHeader(event, 'authorization')
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : ''

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  }

  const { public: config } = useRuntimeConfig(event)
  const supabase = createClient(config.supabaseUrl, config.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  })

  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  }

  const body = await readBody<{ text?: unknown } | null>(event)
  const text = typeof body?.text === 'string' ? body.text.trim() : ''

  if (text.length === 0 || text.length > 4000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Send a note between 1 and 4000 characters'
    })
  }

  const { data: allowed, error: quotaError } = await supabase.rpc('reserve_summary_request')

  if (quotaError) {
    throw createError({ statusCode: 500, statusMessage: 'Could not check summary limit' })
  }

  if (!allowed) {
    throw createError({ statusCode: 429, statusMessage: 'Daily summary limit reached' })
  }

  const { geminiApiKey } = useRuntimeConfig(event)
  const gemini = new GoogleGenAI({ apiKey: geminiApiKey })

  const result = await gemini.interactions.create({
    model: 'gemini-3.5-flash-lite',
    input: `Summarize this note in one sentence:\n${text}`
  })

  return { summary: result.output_text }
})
