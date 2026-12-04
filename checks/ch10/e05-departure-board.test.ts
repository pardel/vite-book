import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch10/station-website')

describe('10.5 Departure board', () => {
  test('the departure board element is defined in the built site', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(
      js.includes('customElements.define') && js.includes('departure-board'),
      'the bundle never defines <departure-board>, so the board beside every page is empty',
    )
  })
})
