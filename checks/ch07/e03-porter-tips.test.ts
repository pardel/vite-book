import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch07/e03-porter-tips')

function entryOf(html: string): string {
  return html.match(/<script type="module"[^>]*src="\/([^"]+)"/)?.[1] ?? ''
}

describe("7.3 PORTER's patch: the travel tips", () => {
  test('the build has no warning about an ineffective dynamic import', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    expect(out.warnings.filter((w) => /dynamic import will not move/i.test(w)), 'Vite printed').toEqual([])
  })

  test('the planner is back in a chunk of its own', async () => {
    const out = await buildExercise(dir)
    const entry = out.file(entryOf(out.file('index.html')))
    signal(!entry.includes('Journey planner'), 'the planner is in the entry script again, with date-fns')
  })

  test('the front page still shows a tip', async () => {
    const out = await buildExercise(dir)
    const entry = out.file(entryOf(out.file('index.html')))
    signal(entry.includes('Bicycles travel free'), 'the tips should be in the entry script, for the front page')
  })
})
