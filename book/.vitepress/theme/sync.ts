// Progress sync between devices, and backup files.
//
// Sync is off until it is turned on in Settings. Then this browser makes a
// private sync code, encrypts the progress (AES-GCM, with a key made from the
// code) and keeps the encrypted copy in a small Cloudflare Worker (sync/ in
// the repository). Other devices enter the same code. The Worker only ever
// sees a hash of the code and the ciphertext.
//
// Devices merge rather than overwrite: ticks from both are kept, and
// un-ticking and "Reset my progress" carry over.
import { reactive } from 'vue'
import { inBrowser } from 'vitepress'
import { onProgressChange, progress, replaceProgress, setSync, snapshot, type Saved } from './progress'

/** The sync service: a Cloudflare Worker that stores encrypted progress in Workers KV. */
export const SYNC_URL = 'https://hollowoak-sync.paul-11f.workers.dev'

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // no I, L, O or U: easy to read aloud
const PREFIX = 'NH'
const PUSH_DELAY = 4000

/* Merging two copies of the progress ------------------------------------ */

type Shared = Omit<Saved, 'sync'>

function later(a?: string | null, b?: string | null): string | null {
  if (!a) return b || null
  if (!b) return a
  return a > b ? a : b // ISO timestamps sort as text
}

export function mergeProgress(a: Partial<Shared>, b: Partial<Shared>): Shared {
  const resetAt = later(a.resetAt, b.resetAt)
  const unticked: Record<string, string> = {}
  for (const id of new Set([...Object.keys(a.unticked ?? {}), ...Object.keys(b.unticked ?? {})])) {
    unticked[id] = later(a.unticked?.[id], b.unticked?.[id])!
  }
  const done: Saved['done'] = {}
  for (const id of new Set([...Object.keys(a.done ?? {}), ...Object.keys(b.done ?? {})])) {
    const at = later(a.done?.[id]?.at, b.done?.[id]?.at)
    // A tick without a time is older than any un-tick or reset.
    if (unticked[id] && (!at || at <= unticked[id])) continue
    if (resetAt && (!at || at <= resetAt)) continue
    done[id] = { at }
  }
  return { done, unticked, resetAt }
}

function shared(state: Partial<Saved>): Shared {
  return { done: state.done ?? {}, unticked: state.unticked ?? {}, resetAt: state.resetAt ?? null }
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical((value as Record<string, unknown>)[k])]),
    )
  }
  return value
}

function same(a: Partial<Saved>, b: Partial<Saved>): boolean {
  return JSON.stringify(canonical(shared(a))) === JSON.stringify(canonical(shared(b)))
}

/* The sync code, and encryption ----------------------------------------- */

export function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  return Array.from(bytes, (b) => ALPHABET[b % 32]).join('')
}

/** "nh-7kq2m 9pxh4-trzb3-w5n8d" -> "7KQ2M9PXH4TRZB3W5N8D", or null if it is not a code. */
export function cleanCode(text: string): string | null {
  let code = String(text || '')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
  if (code.startsWith(PREFIX) && code.length === 22) code = code.slice(2)
  code = code.replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V')
  if (code.length !== 20 || [...code].some((c) => !ALPHABET.includes(c))) return null
  return code
}

export function showCode(code: string): string {
  return `${PREFIX}-${code.match(/.{5}/g)!.join('-')}`
}

const enc = new TextEncoder()
const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

const keyCache = new Map<string, Promise<{ id: string; key: CryptoKey }>>()

function secrets(code: string) {
  let found = keyCache.get(code)
  if (!found) {
    found = (async () => {
      const id = hex(await crypto.subtle.digest('SHA-256', enc.encode(`northern-heights-id:${code}`)))
      const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey'])
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: enc.encode('northern-heights-sync'), iterations: 150000, hash: 'SHA-256' },
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      )
      return { id, key }
    })()
    keyCache.set(code, found)
  }
  return found
}

async function seal(key: CryptoKey, state: Partial<Saved>): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(shared(state))))
  const out = new Uint8Array(12 + cipher.byteLength)
  out.set(iv, 0)
  out.set(new Uint8Array(cipher), 12)
  return toBase64(out)
}

async function open(key: CryptoKey, blob: string): Promise<Shared> {
  const bytes = fromBase64(blob)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12))
  return JSON.parse(new TextDecoder().decode(plain)) as Shared
}

/* Talking to the Worker ------------------------------------------------- */

async function download(id: string): Promise<{ blob: string } | null> {
  const response = await fetch(`${SYNC_URL}/v1/progress/${id}`, { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`The sync service answered ${response.status}.`)
  return (await response.json()) as { blob: string }
}

async function upload(id: string, blob: string, keepalive: boolean): Promise<void> {
  const response = await fetch(`${SYNC_URL}/v1/progress/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blob, updated: new Date().toISOString() }),
    keepalive,
  })
  if (!response.ok) throw new Error(`The sync service answered ${response.status}.`)
}

export type SyncResult = 'off' | 'synced' | 'unknown-code' | 'error'

/** What the Settings page shows about sync. */
export const syncStatus = reactive({ busy: false, error: '' })

let running: Promise<SyncResult> | null = null
let again = false
let timer: ReturnType<typeof setTimeout> | undefined
let applying = false

/** Pull, merge, save here, and push the merged copy back if the service's copy differs. */
export function syncNow(options: { mustExist?: boolean; keepalive?: boolean; fresh?: boolean } = {}): Promise<SyncResult> {
  if (running) {
    again = true
    return running
  }
  const code = progress.sync?.code
  if (!code) return Promise.resolve('off')
  clearTimeout(timer)
  timer = undefined
  syncStatus.busy = true
  running = (async (): Promise<SyncResult> => {
    try {
      const s = await secrets(code)
      // A code made a moment ago cannot have a copy on the service yet.
      const remote = options.fresh ? null : await download(s.id)
      if (!remote && options.mustExist) return 'unknown-code'
      const theirs = remote ? await open(s.key, remote.blob) : null
      const current = snapshot()
      const merged: Saved = { ...(theirs ? mergeProgress(current, theirs) : shared(current)), sync: null }
      merged.sync = { code, last: new Date().toISOString() }
      const changedHere = !same(merged, current)
      const push = !theirs || !same(merged, theirs)
      applying = true
      try {
        replaceProgress(merged, !changedHere)
      } finally {
        applying = false
      }
      if (push) await upload(s.id, await seal(s.key, merged), !!options.keepalive)
      syncStatus.error = ''
      return 'synced'
    } catch (error) {
      const text = error instanceof Error ? error.message : ''
      syncStatus.error = text.startsWith('The sync service')
        ? text
        : "Couldn't reach the sync service (are you offline?)."
      return 'error'
    }
  })().finally(() => {
    running = null
    syncStatus.busy = false
    if (again) {
      again = false
      schedule()
    }
  })
  return running
}

function schedule(): void {
  if (applying || !progress.sync?.code) return
  clearTimeout(timer)
  timer = setTimeout(syncNow, PUSH_DELAY)
}

/** Turn sync on with a new code, and send this device's progress. */
export function startSync(): Promise<SyncResult> {
  setSync({ code: newCode(), last: null })
  return syncNow({ fresh: true })
}

/** Join the progress already synced under `code`. Undoes itself if that fails. */
export async function joinSync(code: string): Promise<SyncResult> {
  const before = progress.sync
  setSync({ code, last: null })
  const result = await syncNow({ mustExist: true })
  if (result !== 'synced') setSync(before)
  return result
}

export function stopSync(): void {
  clearTimeout(timer)
  setSync(null)
}

let started = false

/** Start syncing in the background, if it is on. Safe to call many times. */
export function startBackgroundSync(): void {
  if (!inBrowser || started) return
  started = true
  onProgressChange(schedule)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timer) void syncNow({ keepalive: true })
  })
  if (progress.sync?.code) void syncNow()
}

/* Backups --------------------------------------------------------------- */

const BACKUP_KIND = 'northern-heights-progress'

export function downloadBackup(): void {
  const data = { kind: BACKUP_KIND, saved: new Date().toISOString(), ...shared(snapshot()) }
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `northern-heights-progress-${data.saved.slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  setTimeout(() => {
    URL.revokeObjectURL(link.href)
    link.remove()
  }, 1000)
}

/** Add the progress in a backup file to this browser's. Returns the number of items done afterwards. */
export async function loadBackup(file: File): Promise<number> {
  let data: (Partial<Shared> & { kind?: string }) | null = null
  try {
    data = JSON.parse(await file.text())
  } catch {
    data = null
  }
  if (!data || data.kind !== BACKUP_KIND) throw new Error("That file isn't a Northern Heights progress file.")
  const merged = mergeProgress(snapshot(), data)
  replaceProgress({ ...merged, sync: progress.sync })
  return Object.keys(merged.done).length
}
