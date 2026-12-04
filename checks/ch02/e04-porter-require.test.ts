import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, servedCode, signal } from '../support/rail'

const dir = exercise('ch02/e04-porter-require')

describe("2.4 PORTER's patch: the station list", () => {
  test('what the dev server sends the browser has no require()', async () => {
    const code = await servedCode(dir, '/src/main.ts')
    signal(
      !/\brequire\s*\(/.test(code),
      'the browser receives require(...) as written, and browsers have no require function: the page throws "require is not defined"',
    )
  })

  test('the station list still reaches the page', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(out.js().includes('Brackenbridge Junction'), 'the stations should be in the bundle')
    signal(out.js().includes('from the Quay'), 'the page should still format the distances')
  })
})
