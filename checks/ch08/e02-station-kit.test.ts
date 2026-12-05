import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch08/e02-station-kit')

describe('8.2 The station kit', () => {
  test('the icons are not in a page that shows no icons', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(!out.js().includes('data-icon'), 'every station icon is still in the bundle')
  })

  test('the sign lettering is not in a page that shows no signs', async () => {
    const js = (await buildExercise(dir)).js()
    signal(!js.includes('Larkspur Gill'), 'the sign styles are still in the bundle')
  })

  test('the page still has its station names', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('Brackenbridge Junction'), 'the station names have gone from the bundle')
  })
})
