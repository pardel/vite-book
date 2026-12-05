import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source } from '../support/rail'

const dir = exercise('ch10/station-website')

describe('10.3 Tickets', () => {
  test('the ticketing key is not in the bundle', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(!out.js().includes('lk_live_'), 'the private ticketing key is in the JavaScript every visitor downloads')
  })

  test('the key is not in a variable that Vite publishes', () => {
    const env = source(dir, '.env')
    signal(!/^\s*VITE_\w*\s*=\s*lk_live_/m.test(env), '.env still has the key in a VITE_ variable: anything named VITE_ is published')
  })

  test('the tickets page still knows where the fares are', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('https://tickets.northern-heights.example/api'), 'the bundle should still contain the public ticketing address')
  })
})
