// Progress through the book: checkpoints answered, patches reviewed and
// exercises ticked, each with the time it was done. It is kept in this
// browser's localStorage. Nothing leaves the browser unless sync is turned on
// in Settings (sync.ts), and then only encrypted.
import { reactive } from 'vue'
import { inBrowser } from 'vitepress'

const KEY = 'northern-heights:v2'
const OLD_KEY = 'northern-heights:v1'

export interface Tick {
  /** When it was done, as an ISO timestamp. null for progress saved before times were kept. */
  at: string | null
}

export interface SyncSettings {
  /** The private sync code, 20 characters without the NH- prefix. */
  code: string
  /** When this device last synced. */
  last: string | null
}

export interface Saved {
  done: Record<string, Tick>
  /** When each item was last un-ticked, so that un-ticking carries across devices. */
  unticked: Record<string, string>
  /** When progress was last reset, so that a reset carries across devices. */
  resetAt: string | null
  /** This device's sync settings. Never shared with other devices. */
  sync: SyncSettings | null
}

function blank(): Saved {
  return { done: {}, unticked: {}, resetAt: null, sync: null }
}

export const progress = reactive<Saved>(blank())
let loaded = false
const listeners: Array<() => void> = []

const now = () => new Date().toISOString()

/** Read saved progress. Safe to call many times; it only reads once. */
export function loadProgress(): void {
  if (!inBrowser || loaded) return
  loaded = true
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) {
      assign(JSON.parse(saved) as Partial<Saved>)
      return
    }
    // Progress saved before times were kept: { done: { id: true } }.
    const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? '{}') as { done?: Record<string, true> }
    for (const id of Object.keys(old.done ?? {})) progress.done[id] = { at: null }
    if (Object.keys(progress.done).length) save()
  } catch {
    // Unreadable or blocked storage: start afresh.
  }
}

function assign(next: Partial<Saved>): void {
  const fresh = blank()
  progress.done = { ...fresh.done, ...(next.done ?? {}) }
  progress.unticked = { ...fresh.unticked, ...(next.unticked ?? {}) }
  progress.resetAt = next.resetAt ?? null
  progress.sync = next.sync ?? null
}

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Private browsing and similar: progress lasts for this visit only.
  }
}

function changed(): void {
  save()
  for (const fn of listeners) fn()
}

/** Called after every change to the progress (not to this device's sync settings). */
export function onProgressChange(fn: () => void): void {
  listeners.push(fn)
}

export function isDone(id: string): boolean {
  return id in progress.done
}

export function setDone(id: string, done: boolean): void {
  if (done === isDone(id)) return
  if (done) progress.done[id] = { at: now() }
  else {
    delete progress.done[id]
    progress.unticked[id] = now()
  }
  changed()
}

export function resetProgress(): void {
  progress.done = {}
  progress.unticked = {}
  progress.resetAt = now()
  changed()
}

/** A plain copy of everything saved. */
export function snapshot(): Saved {
  return JSON.parse(JSON.stringify(progress)) as Saved
}

/**
 * Replace everything saved, after a sync or when a backup is loaded.
 * `quiet` skips the change listeners (so that a sync does not schedule another).
 */
export function replaceProgress(next: Saved, quiet = false): void {
  assign(next)
  if (quiet) save()
  else changed()
}

/** Change only this device's sync settings. */
export function setSync(sync: SyncSettings | null): void {
  progress.sync = sync
  save()
}
