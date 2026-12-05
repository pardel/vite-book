import { describe, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch30/e03-porter-minify')

describe('30.3 The fast build', () => {
  test('the station screens get a minified script', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error}`)
    const size = out.js().length
    signal(size < 300_000, `the station screen's script is ${(size / 1000).toFixed(0)} kB: it is not minified`)
    signal(!/\n\s{4,}\S/.test(out.js().slice(0, 20_000)), 'the script is still laid out for reading, with indentation: minification is off')
  })
})
