import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch02/e03-one-field')

describe('2.3 One field', () => {
  test('the page still shows the name and the reopening date', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(out.js().includes('The Northern Heights Line'), 'the name should be in the bundle')
    signal(out.js().includes('Saturday 3 April 2027'), 'the reopening date should be in the bundle')
  })

  test('nothing else from line.json is published', async () => {
    const js = (await buildExercise(dir)).js()
    const leaked = ['07700 900461', '07700 900178', 'Anwen Price', 'NHR-2026-PL-004417'].filter((text) => js.includes(text))
    expect(leaked, 'these private values are in the JavaScript every visitor downloads').toEqual([])
  })

  test('the values still come from line.json', () => {
    const code = withoutComments(source(dir, 'src/main.ts'))
    signal(/from\s+['"]\.\/line\.json['"]/.test(code), 'keep importing from ./line.json')
    signal(!code.includes('Saturday 3 April'), 'do not copy the values into main.ts')
  })
})
