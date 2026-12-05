import { describe, test } from 'vitest'
import { controlCopy, tail, vp } from '../support/control'
import { buildExercise, clean, exercise, signal } from '../support/rail'

const dir = exercise('ch31/e03-porter-drop')

describe('31.3 Three major versions', () => {
  test("passengers' browsers get no booking details in the console", async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error}`)
    const js = out.js()
    signal(js.includes('Booking confirmed'), 'the booking page is missing from the build')
    signal(!/console\.log\s*\(/.test(js), 'the built script still calls console.log: every booking, with the passenger\'s name, is written to the browser\'s console')
  })

  test('the config type-checks against Vite 8, so no option in it is ignored', () => {
    const copy = controlCopy(dir, 'upgrade')
    try {
      const run = vp(copy, ['lint', '--type-aware', '--type-check', 'vite.config.ts'])
      signal(run.code === 0, `vite.config.ts does not type-check against Vite 8:\n${tail(run, 12)}`)
    } finally {
      clean(copy)
    }
  })
})
