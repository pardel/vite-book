import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch06/e04-porter-quiet-console')

describe("6.4 PORTER's patch: the quiet console", () => {
  test('no passenger details are logged in production', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(!/console\.(log|debug|info)\(/.test(js), 'the production bundle still calls console.log or console.debug')
  })

  test('the page still renews the railcard', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('3 April 2028'), 'the renewal date has gone from the bundle')
    signal(js.includes('Your railcard is valid until'), 'the status message has gone from the bundle')
  })

  test('the config has no settings for a minifier that is not running', () => {
    const config = withoutComments(source(dir, 'vite.config.ts'))
    signal(
      !/terserOptions/.test(config) || /minify\s*:\s*['"]terser['"]/.test(config),
      'terserOptions only apply when build.minify is "terser". Here they do nothing, and the next reader will believe they do',
    )
  })
})
