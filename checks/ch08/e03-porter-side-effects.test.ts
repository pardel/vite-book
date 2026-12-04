import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch08/e03-porter-side-effects')

describe("8.3 PORTER's patch: side effects", () => {
  test('the departure board element is defined in the built page', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(
      js.includes('customElements.define') && js.includes('departure-board'),
      'the bundle never defines <departure-board>, so the platform display is blank',
    )
  })

  test('the update time is still shown', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('Updated '), 'the update line has gone from the bundle')
  })
})
