<script setup lang="ts">
// The Settings page: sync between devices (through Cloudflare), backup files
// and resetting progress.
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { progress, resetProgress } from '../progress'
import {
  cleanCode,
  downloadBackup,
  joinSync,
  loadBackup,
  showCode,
  startSync,
  stopSync,
  syncNow,
  syncStatus,
} from '../sync'

const ready = ref(false)
const message = ref('')
const codeInput = ref('')
const fileInput = ref<HTMLInputElement>()
const askReset = ref(false)

const on = computed(() => !!progress.sync?.code)
const code = computed(() => (progress.sync?.code ? showCode(progress.sync.code) : ''))
const doneCount = computed(() => Object.keys(progress.done).length)

onMounted(() => {
  ready.value = true
  // A link from another device: settings#sync=NH-… (the part after # never leaves the browser).
  const match = /[#&]sync=([^&]+)/.exec(window.location.hash)
  if (match) {
    codeInput.value = decodeURIComponent(match[1])
    history.replaceState(null, '', window.location.pathname + window.location.search)
    message.value = 'Press Connect to bring in your progress from your other device.'
  }
})

function ago(iso: string | null | undefined): string {
  if (!iso) return 'not yet'
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  return new Date(iso).toLocaleDateString()
}

async function turnOn() {
  message.value = 'Turning on sync…'
  const result = await startSync()
  message.value =
    result === 'synced'
      ? 'Sync is on. Enter this code on your other devices.'
      : 'Sync is on, but the first copy could not be sent yet. It will try again.'
}

async function connect() {
  const clean = cleanCode(codeInput.value)
  if (!clean) {
    message.value = "That doesn't look like a sync code. It has 20 letters and numbers after NH."
    return
  }
  message.value = 'Connecting…'
  const result = await joinSync(clean)
  if (result === 'synced') {
    codeInput.value = ''
    message.value = 'Connected. Your progress from your other device is here.'
  } else if (result === 'unknown-code') {
    message.value = 'No progress was found for that code. Check it and try again.'
  } else {
    message.value = "Couldn't reach the sync service. Check your connection and try again."
  }
}

async function syncAgain() {
  message.value = 'Syncing…'
  const result = await syncNow()
  if (result === 'synced') message.value = 'Synced.'
}

function turnOff() {
  if (!window.confirm('Turn off sync here? Your progress stays in this browser, and your other devices keep theirs.')) return
  stopSync()
  message.value = 'Sync is off on this device.'
}

function copy(text: string, what: string) {
  const done = () => (message.value = `${what} copied.`)
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => window.prompt('Copy this:', text))
  else window.prompt('Copy this:', text)
}

const shareLink = computed(() => `${window.location.origin}${withBase('/settings')}#sync=${code.value}`)

const backupMessage = ref('')
async function load(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!window.confirm('Add the progress from this file to this browser? Nothing here will be lost.')) return
  try {
    const count = await loadBackup(file)
    backupMessage.value = `Loaded. ${count} ${count === 1 ? 'item is' : 'items are'} done now.`
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : 'That file could not be read.'
  }
}

const resetMessage = ref('')
function reset() {
  resetProgress()
  askReset.value = false
  resetMessage.value = on.value
    ? 'Progress reset, here and, at the next sync, on your other devices.'
    : 'Progress reset. A fresh start.'
}
</script>

<template>
  <div class="nh-settings">
    <p v-if="!ready">Loading your settings…</p>
    <template v-else>
      <p>
        {{ doneCount }} {{ doneCount === 1 ? 'checkpoint, review or exercise is' : 'checkpoints, reviews and exercises are' }}
        done in this browser. <a :href="withBase('/progress')">See all your progress</a>.
      </p>

      <section class="nh-card" aria-labelledby="nh-sync-title">
        <h2 id="nh-sync-title">Sync between devices</h2>
        <template v-if="!on">
          <p>
            Working through the course on more than one computer? Turn on sync, and your progress follows you.
            It is encrypted in this browser before it is sent to the sync service on <strong>Cloudflare</strong>,
            with a key made from a private sync code that only your devices know.
          </p>
          <div class="nh-actions">
            <button type="button" class="nh-btn is-primary" :disabled="syncStatus.busy" @click="turnOn">Turn on sync</button>
          </div>
          <form class="nh-connect" @submit.prevent="connect">
            <label for="nh-sync-code">Already turned it on somewhere else? Enter that device's sync code:</label>
            <div class="nh-row">
              <input
                id="nh-sync-code"
                v-model="codeInput"
                type="text"
                autocomplete="off"
                spellcheck="false"
                placeholder="NH-XXXXX-XXXXX-XXXXX-XXXXX"
              />
              <button type="submit" class="nh-btn" :disabled="syncStatus.busy">Connect</button>
            </div>
          </form>
        </template>
        <template v-else>
          <p>Sync is on. To use your progress on another device, open Settings there and enter this code, or open the link:</p>
          <p class="nh-code">{{ code }}</p>
          <div class="nh-actions">
            <button type="button" class="nh-btn" @click="copy(code, 'Code')">Copy code</button>
            <button type="button" class="nh-btn" @click="copy(shareLink, 'Link')">Copy link</button>
            <button type="button" class="nh-btn" :disabled="syncStatus.busy" @click="syncAgain">Sync now</button>
          </div>
          <p class="nh-meta">
            <template v-if="syncStatus.error">
              The last try didn't work: {{ syncStatus.error }} Your progress is safe here and will sync later.
            </template>
            <template v-else>Last synced {{ ago(progress.sync?.last) }}.</template>
          </p>
          <p class="nh-small">
            <button type="button" class="nh-linkish" @click="turnOff">Turn off sync on this device.</button>
            Keep your code somewhere safe: it is the only way to reach your synced progress.
          </p>
        </template>
        <p class="nh-status" aria-live="polite">{{ message }}</p>
      </section>

      <section class="nh-card" aria-labelledby="nh-backup-title">
        <h2 id="nh-backup-title">Backup</h2>
        <p>
          Save your progress as a file, or load one: handy for moving to a new computer without sync. Loading adds to
          what is here; it never removes anything.
        </p>
        <div class="nh-actions">
          <button type="button" class="nh-btn" @click="downloadBackup">Download my progress</button>
          <button type="button" class="nh-btn" @click="fileInput?.click()">Load from a file</button>
          <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="load" />
        </div>
        <p class="nh-status" aria-live="polite">{{ backupMessage }}</p>
      </section>

      <section class="nh-card" aria-labelledby="nh-reset-title">
        <h2 id="nh-reset-title">Start again</h2>
        <p>Clear every checkpoint, review and exercise tick.<template v-if="on"> With sync on, your other devices are reset too.</template></p>
        <div class="nh-actions">
          <button v-if="!askReset" type="button" class="nh-btn" @click="askReset = true">Reset my progress</button>
          <template v-else>
            <span>Clear everything?</span>
            <button type="button" class="nh-btn is-danger" @click="reset">Yes, reset</button>
            <button type="button" class="nh-btn" @click="askReset = false">Keep it</button>
          </template>
        </div>
        <p class="nh-status" aria-live="polite">{{ resetMessage }}</p>
      </section>
    </template>
  </div>
</template>

<style>
.nh-card { margin: 1.5rem 0; padding: 0.4rem 1.3rem 0.8rem; border-radius: 14px; border: 1px solid var(--nh-rule); background: var(--vp-c-bg-soft); }
.nh-card h2 { border-top: none !important; margin-top: 0.8rem !important; padding-top: 0 !important; }
.nh-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin: 0.8rem 0; }
.nh-btn {
  border: 1px solid var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 0.35rem 0.9rem;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.nh-btn:hover:not(:disabled) { background: var(--nh-brand-soft); }
.nh-btn:disabled { opacity: 0.55; cursor: default; }
.nh-btn.is-primary { background: var(--vp-c-brand-1); color: var(--vp-c-white); }
.nh-btn.is-primary:hover:not(:disabled) { background: var(--vp-c-brand-2); }
.nh-btn.is-danger { border-color: var(--nh-red); background: var(--nh-red); color: #fff; }
.nh-connect label { display: block; margin: 1rem 0 0.4rem; }
.nh-row { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.nh-row input {
  flex: 1;
  min-width: 15rem;
  padding: 0.35rem 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--nh-rule);
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  letter-spacing: 0.04em;
}
.nh-code {
  font-family: var(--vp-font-family-mono);
  font-size: 1.15rem;
  letter-spacing: 0.06em;
  padding: 0.5rem 0.8rem;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px dashed var(--nh-rule);
  display: inline-block;
}
.nh-meta, .nh-small { color: var(--vp-c-text-2); font-size: 0.92rem; }
.nh-status { min-height: 1.4em; font-weight: 600; color: var(--nh-green); }
</style>
