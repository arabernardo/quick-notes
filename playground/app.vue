<script setup lang='ts'>
import { onMounted, ref } from 'vue'

type Note = {
  id: string
  text: string
}

const { $supabase } = useNuxtApp()
const notes = ref<Note[]>([])
const userId = ref<string | null>(null)
const email = ref('')
const password = ref('')
const draft = ref('')
const signInMessage = ref('')
const noteMessage = ref('')
const saving = ref(false)

onMounted(async () => {
  const { data } = await $supabase.auth.getUser()

  if (data.user) {
    userId.value = data.user.id
    signInMessage.value = 'Signed in'
    await loadNotes()
  }
})

async function signIn() {
  const { data, error } = await $supabase.auth.signInWithPassword({
    email: email.value.trim(),
    password: password.value
  })

  password.value = ''

  if (error || !data.user) {
    signInMessage.value = error?.message ?? 'Sign-in failed'
    return
  }

  userId.value = data.user.id
  signInMessage.value = 'Signed in'
  await loadNotes()
}

async function loadNotes() {
  noteMessage.value = ''

  const { data, error } = await $supabase
    .from('notes')
    .select('id, text')

  if (error) {
    noteMessage.value = error.message
    return
  }

  notes.value = data
}

async function addNote() {
  const text = draft.value.trim()
  const ownerId = userId.value

  if (!text || !ownerId || saving.value) return

  saving.value = true
  noteMessage.value = ''

  const { data, error } = await $supabase
    .from('notes')
    .insert({ owner_id: ownerId, text })
    .select('id, text')
    .single()

  saving.value = false

  if (error) {
    noteMessage.value = error.message
    return
  }

  notes.value.push(data)
  draft.value = ''
}
</script>

<template>
  <main>
    <h1>Quick Notes</h1>

    <form v-if="!userId" @submit.prevent="signIn">
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" autocomplete="username" required />

      <label for="password">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        autocomplete="current-password"
        required
      />

      <button type="submit">Sign in</button>
    </form>

    <p role="status">{{ signInMessage }}</p>

    <template v-if="userId">
      <form @submit.prevent="addNote">
        <label for="note">New note</label>
        <input id="note" v-model="draft" :disabled="saving" />
        <button type="submit" :disabled="saving">Save</button>
      </form>

      <p v-if="noteMessage" role="alert">{{ noteMessage }}</p>

      <ul>
        <li v-for="note in notes" :key="note.id">
          {{ note.text }}
        </li>
      </ul>
    </template>
  </main>
</template>
