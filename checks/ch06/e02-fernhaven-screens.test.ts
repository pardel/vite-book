import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch06/e02-fernhaven-screens')

describe('6.2 Fernhaven screens', () => {
  test('the bundle has no syntax that Chrome 87 cannot parse', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(!/static\s*\{/.test(js), 'the bundle has a static { } block, which Chrome 87 cannot parse (it arrived in Chrome 94)')
  })

  test('the bundle calls no array method that Chrome 87 does not have', async () => {
    const js = (await buildExercise(dir)).js()
    signal(
      !/\.at\(/.test(js),
      'the bundle calls .at(), which Chrome 87 does not have (it arrived in Chrome 92). A target lowers syntax; it does not add missing methods',
    )
  })

  test('the board still shows the last train', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('Last train today'), 'the board lost its last-train line')
  })
})
