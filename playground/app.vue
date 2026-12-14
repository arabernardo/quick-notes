<script setup lang='ts'>
import { onMounted, ref } from 'vue'

type Note = {
  id: string
  text: string
}

type UserData = {
  id: string
  email: string
  last_sign_in_at?: string
}

const { $supabase } = useNuxtApp()
const { summaryApiBase } = useRuntimeConfig().public
const notes = ref<Note[]>([])
const userData = ref<UserData>({
  id: '',
  email: ''
})
const email = ref('')
const password = ref('')
const draft = ref('')
const signInMessage = ref('')
const noteMessage = ref('')
const saving = ref(false)
const isLoggingOut = ref(false)
const logoutError = ref('')
const signingUp = ref(false)
const signUpError = ref('')
const signUpMessage = ref('')
const signUpDialog = ref<HTMLDialogElement | null>(null)
const signUpEmail = ref('')
const signUpPassword = ref('')
const authReady = ref(false)
const signInError = ref('')

onMounted(async () => {
  try {
    const { data } = await $supabase.auth.getUser()
    if (data.user) {
      userData.value = {
        id: data.user.id,
        email: data.user.email ?? ''
      }
      await loadNotes()
    }
  } finally {
    authReady.value = true
    signInMessage.value = 'Signed in'
  }
})

function openSignUp() {
  signUpEmail.value = ''
  signUpPassword.value = ''
  signUpError.value = ''
  signUpMessage.value = ''
  signUpDialog.value?.showModal()
}

async function submitSignUp() {
  if (signingUp.value) return

  signUpError.value = ''
  signUpMessage.value = ''
  signingUp.value = true

  try {
    const { error } = await $supabase.auth.signUp({
      email: signUpEmail.value.trim(),
      password: signUpPassword.value
    })

    if (error) {
      signUpError.value = error.message
      return
    }

    signUpPassword.value = ''
    signUpMessage.value = 'Check your email for a confirmation link. After confirming, come back and sign in.'
  } catch {
    signUpError.value = 'Could not create your account. Please try again.'
  } finally {
    signingUp.value = false
  }
}

async function logOut() {
  isLoggingOut.value = true
  logoutError.value = ''

  try {
    const { error } = await $supabase.auth.signOut({ scope: 'local' })

    if (error && userData.value) {
      logoutError.value = 'Could not complete logout. Please try again.'
      return
    }

    userData.value = { id: '', email: '', last_sign_in_at: '' }
  } catch {
    if (userData.value) {
      logoutError.value = 'Could not complete logout. Please try again.'
    }
  } finally {
    isLoggingOut.value = false
  }
}

async function signIn() {
  signInError.value = ''

  const { data, error } = await $supabase.auth.signInWithPassword({
    email: email.value.trim(),
    password: password.value
  })

  password.value = ''

  if (error) {
    signInError.value = error.code === 'email_not_confirmed'
      ? 'Please verify your email before signing in. Open the confirmation link we sent you, then try again.'
      : error.message ?? 'Sign-in failed'
    return
  }

  userData.value = {
    id: data.user.id,
    email: data.user.email ?? ''
  }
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
  const ownerId = userData.value?.id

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

const summarizing = ref(false)
const summary = ref('')
const summaryError = ref('')

async function summarizeNote(text: string) {
  summarizing.value = true
  summary.value = ''
  summaryError.value = ''

  try {
    const { data, error } = await $supabase.auth.getSession()
    const token = data.session?.access_token

    if (error || !token) {
      summaryError.value = 'Please sign in to summarize a note.'
      return
    }

    const result = await $fetch<{ summary: string }>(`${summaryApiBase}/api/summary`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: { text }
    })

    summary.value = result.summary
  } catch {
    summaryError.value = 'Could not summarize this note. Try again.'
  } finally {
    summarizing.value = false
  }
}
</script>

<template>
  <main class="notes-app">
    <h1>Quick Notes</h1>
    <p v-if="!authReady" role="status">Loading Quick Notes…</p>

    <form v-else-if="!userData?.id" class="sign-in-form" @submit.prevent="signIn">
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

      <p v-if="signInError" role="alert">{{ signInError }}</p>

      <div class="auth-actions">
        <button type="button" class="auth-secondary" @click="openSignUp">
          Sign up
        </button>
        <button type="submit">Sign in</button>
      </div>

      <p v-if="signUpError" role="alert">{{ signUpError }}</p>
      <p v-if="signUpMessage" role="status">{{ signUpMessage }}</p>
    </form>

    <template v-else>
      <div v-if="userData" class="account-bar">
        <p>
          Signed in as <strong>{{ userData.email }}</strong>
        </p>

        <button
          type="button"
          class="logout-button"
          :disabled="isLoggingOut"
          @click="logOut"
        >
          {{ isLoggingOut ? 'Logging out…' : 'Log out' }}
        </button>
      </div>
    </template>

    <!-- Sign up dialog -->
    <dialog ref="signUpDialog" class="auth-dialog" aria-labelledby="sign-up-title">
      <h2 id="sign-up-title">Create an account</h2>

      <form v-if="!signUpMessage" @submit.prevent="submitSignUp">
        <label for="sign-up-email">Email</label>
        <input
          id="sign-up-email"
          v-model="signUpEmail"
          type="email"
          autocomplete="email"
          required
        >

        <label for="sign-up-password">Password</label>
        <input
          id="sign-up-password"
          v-model="signUpPassword"
          type="password"
          autocomplete="new-password"
          required
        >

        <p v-if="signUpError" role="alert">{{ signUpError }}</p>

        <div class="auth-actions">
          <button type="button" class="auth-secondary" @click="signUpDialog?.close()">
            Cancel
          </button>
          <button type="submit" :disabled="signingUp">
            {{ signingUp ? 'Creating account…' : 'Create account' }}
          </button>
        </div>
      </form>

      <p v-else role="status">{{ signUpMessage }}</p>

      <button v-if="signUpMessage" type="button" @click="signUpDialog?.close()">
        Back to sign in
      </button>
    </dialog>

    <p v-if="logoutError" role="alert">{{ logoutError }}</p>

    <template v-if="userData?.id">
      <form class="note-form" @submit.prevent="addNote">
        <label for="note">New note</label>
        <input id="note" v-model="draft" :disabled="saving" />
        <button type="submit" :disabled="saving">Save</button>
      </form>

      <p v-if="noteMessage" role="alert">{{ noteMessage }}</p>

      <ul class="note-list">
        <li v-for="note in notes" :key="note.id" class="note-card">
          <div class="note-row">
            {{ note.text }}
            <button type="button" class="summary-button" :disabled="summarizing" @click="summarizeNote(note.text)">
              Summarize
            </button>
          </div>
        </li>
      </ul>

      <p role="status">{{ summarizing ? 'Summarizing…' : summary }}</p>
      <p v-if="summaryError" role="alert" class="note-summary">{{ summaryError }}</p>
    </template>
  </main>
</template>

<style>
body {
  margin: 0;
  min-width: 0;
  background: #f5f3fc;
  color: #262239;
  font: 16px/1.5 system-ui, sans-serif;
}

.notes-app {
  box-sizing: border-box;
  width: min(100%, 40rem);
  margin-inline: auto;
  padding: clamp(1rem, 5vw, 2.5rem);
}

.notes-app h1 {
  margin: 0 0 0.75rem;
  font-size: clamp(2rem, 7vw, 3rem);
  line-height: 1.15;
  letter-spacing: -0.04em;
}

.notes-app [role='alert'] {
  color: #b91c1c;
}

.sign-in-form,
.note-form,
.note-card {
  padding: 1rem;
  border: 1px solid #e4dff0;
  border-radius: 1rem;
  background: #fff;
}

.sign-in-form,
.note-form,
.note-list {
  display: grid;
  gap: 0.75rem;
}

.note-list {
  margin: 1rem 0;
  padding: 0;
  list-style: none;
}

.note-card {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  overflow-wrap: anywhere;
}

.notes-app input,
.notes-app button {
  box-sizing: border-box;
  min-height: 44px;
  padding: 0.625rem 0.875rem;
  border-radius: 0.625rem;
  font: inherit;
}

.notes-app input {
  width: 100%;
  min-width: 0;
  border: 1px solid #bcb4d1;
  color: inherit;
}

.notes-app button {
  border: 1px solid transparent;
  background: #5b4bc4;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.notes-app .summary-button {
  justify-self: start;
  align-self: start;
  width: fit-content;
  padding-inline: 1rem;
  background: #eeebfc;
  color: #4635a1;
}

.notes-app button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.notes-app :is(input, button):focus-visible {
  outline: 2px solid #5b4bc4;
  outline-offset: 3px;
}

.note-summary {
  margin: 0;
  padding: 0.75rem;
  border-inline-start: 3px solid #746dd6;
  border-radius: 0.375rem;
  background: #f5f3fc;
  white-space: pre-wrap;
}

.note-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.note-text {
  margin: 0;
}

.notes-app .note-row .summary-button {
  justify-self: end;
  align-self: center;
}

@media (max-width: 480px) {
  .note-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

.account-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  margin-bottom: 1rem;
}

.account-bar p {
  flex: 1 1 12rem;
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.notes-app .logout-button {
  margin-inline-start: auto;
  border-color: #d9d1f0;
  background: transparent;
  color: #4635a1;
}

.auth-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.auth-actions > button {
  width: auto;
  padding-inline: 20px;
}

.auth-actions > .auth-secondary {
  background: transparent;
  border: 1px solid #c9c4df;
  color: #5545b8;
}

.auth-dialog {
  box-sizing: border-box;
  width: min(420px, calc(100% - 32px));
  padding: 24px;
  border: 1px solid #e0ddeb;
  border-radius: 16px;
}

.auth-dialog form {
  display: grid;
  gap: 12px;
}

.auth-dialog::backdrop {
  background: rgb(32 27 49 / 45%);
}
</style>
