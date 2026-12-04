import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch07/e01-planner-on-request')

/** The file the built index.html loads first. */
function entryOf(html: string): string {
  return html.match(/<script type="module"[^>]*src="\/([^"]+)"/)?.[1] ?? ''
}

describe('7.1 The planner, on request', () => {
  test('the first script a visitor downloads has no planner in it', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const entry = out.file(entryOf(out.file('index.html')))
    signal(entry, 'could not find the entry script in dist/index.html')
    signal(!entry.includes('Journey planner'), 'the planner is in the entry script, so every visitor downloads it')
    signal(!entry.includes('HH:mm') && entry.length < 8_000, 'date-fns is still in the entry script')
  })

  test('the planner is a chunk of its own, with its stylesheet', async () => {
    const out = await buildExercise(dir)
    const entryName = entryOf(out.file('index.html'))
    const planner = out.names(/\.js$/).filter((name) => name !== entryName && out.file(name).includes('Journey planner'))
    expect(planner.length, 'chunks containing the planner, apart from the entry').toBe(1)
    signal(!out.file('index.html').includes('.css'), 'the planner stylesheet is loaded by index.html: it should load with the planner')
  })
})
