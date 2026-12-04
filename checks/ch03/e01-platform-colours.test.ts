import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch03/e01-platform-colours')

/** Every class selector in a stylesheet, e.g. ['board', 'row', 'time']. */
const classes = (css: string) => [...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1])

describe('3.1 Platform colours', () => {
  test('no stylesheet sets a global .row', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(
      !classes(out.css()).includes('row'),
      'the built CSS still has a plain .row selector, so the notices panel and the departure board share it',
    )
  })

  test('the board and the notices each have their own row class', async () => {
    const out = await buildExercise(dir)
    const rows = new Set(classes(out.css()).filter((name) => name.includes('row')))
    signal(rows.size >= 2, 'expected two different row classes in the built CSS, one from each stylesheet')
    for (const name of rows) signal(out.js().includes(name), `the page never uses the class ${name}`)
  })

  test('the board is still amber and the notices still grey', async () => {
    const css = (await buildExercise(dir)).css()
    signal(css.includes('#ffb000'), 'the amber board colour has gone')
    signal(css.includes('#333'), 'the notices text colour has gone')
  })
})
