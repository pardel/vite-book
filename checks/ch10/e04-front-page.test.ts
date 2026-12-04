import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch10/station-website')

function entryOf(html: string): string {
  return html.match(/<script type="module"[^>]*src="\/([^"]+)"/)?.[1] ?? ''
}

describe('10.4 Front page', () => {
  test('the build has no warning about an ineffective dynamic import', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    expect(out.warnings.filter((w) => /dynamic import will not move/i.test(w)), 'Vite printed').toEqual([])
  })

  test('the planner and date-fns are not loaded by the front page', async () => {
    const out = await buildExercise(dir)
    const html = out.file('index.html')
    signal(!out.file(entryOf(html)).includes('Journey planner'), 'the planner is in the entry script, so every visitor downloads it')
    signal(!/modulepreload[^>]*vendor-/.test(html), 'index.html preloads the vendor chunk (date-fns) on every page')
  })

  test('the front page still shows the journey time', async () => {
    const out = await buildExercise(dir)
    const entry = out.file(entryOf(out.file('index.html')))
    signal(entry.includes('Upper Larkspur'), 'the running times should be in the entry script, for the front page')
  })
})
