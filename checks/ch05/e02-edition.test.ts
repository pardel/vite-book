import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch05/e02-edition')

describe('5.2 The edition', () => {
  test('the page shows the edition from .env', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(!/textContent\s*=\s*void 0/.test(out.js()), 'the edition was replaced with undefined: the config never saw the .env value')
    signal(/["'`]Spring 2027["'`]/.test(out.js()), 'the bundle should contain the string "Spring 2027"')
  })

  test('a summer build shows the summer edition', async () => {
    const out = await buildExercise(dir, { mode: 'summer' })
    expect(out.error).toBeUndefined()
    signal(/["'`]Summer 2027["'`]/.test(out.js()), 'vite build --mode summer should show "Summer 2027", from .env.summer')
  })

  test('the edition is not written into the config', () => {
    const config = withoutComments(source(dir, 'vite.config.ts'))
    signal(!/Spring 2027|Summer 2027/.test(config), 'the office should be able to change the edition in .env, without editing the config')
  })
})
