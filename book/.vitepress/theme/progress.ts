// Progress through the book: checkpoints answered, patches reviewed and
// exercises ticked. Stored in this browser only.
import { reactive } from 'vue'
import { inBrowser } from 'vitepress'

const KEY = 'northern-heights:v1'

interface Saved {
  done: Record<string, true>
}

export const progress = reactive<Saved>({ done: {} })
let loaded = false

/** Read saved progress. Safe to call many times; it only reads once. */
export function loadProgress(): void {
  if (!inBrowser || loaded) return
  loaded = true
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>
    Object.assign(progress.done, saved.done ?? {})
  } catch {
    // Unreadable or blocked storage: start afresh.
  }
}

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ done: progress.done }))
  } catch {
    // Private browsing and similar: progress lasts for this visit only.
  }
}

export function isDone(id: string): boolean {
  return progress.done[id] === true
}

export function setDone(id: string, done: boolean): void {
  if (done) progress.done[id] = true
  else delete progress.done[id]
  save()
}

export function resetProgress(): void {
  for (const id of Object.keys(progress.done)) delete progress.done[id]
  save()
}
