import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch05/e01-staging')
const LIVE = 'https://tickets.northern-heights.example/api'
const STAGING = 'https://staging.tickets.northern-heights.example/api'
const BANNER = 'Tickets bought here are not real'

describe('5.1 Staging', () => {
  test('a staging build talks to the staging ticket system', async () => {
    const out = await buildExercise(dir, { mode: 'staging' })
    expect(out.error).toBeUndefined()
    signal(out.js().includes(STAGING), `vite build --mode staging should use ${STAGING}`)
    signal(!out.js().includes(LIVE), 'the staging build still contains the live ticket system')
  })

  test('a staging build shows the banner', async () => {
    const out = await buildExercise(dir, { mode: 'staging' })
    signal(out.js().includes(BANNER), 'the staging build has no staging banner')
  })

  test('a production build talks to the live system, with no banner at all', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(out.js().includes(LIVE), `vite build should use ${LIVE}`)
    signal(!out.js().includes(STAGING), 'the production build contains the staging address')
    signal(!out.js().includes(BANNER), 'the banner text is in the production bundle: decide in code that the build can remove')
  })
})
