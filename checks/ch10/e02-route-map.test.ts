import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch10/station-website')

describe('10.2 Route map', () => {
  test('the built site asks for no file under /src/', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(
      !/\/src\//.test(out.js() + out.file('index.html')),
      'the bundle still asks for a URL under /src/. There is no src folder in dist/, so something is broken in production',
    )
  })

  test('the route map is part of the build', async () => {
    const out = await buildExercise(dir)
    const [map] = out.names(/^assets\/route-map-[\w-]+\.svg$/)
    signal(map, 'the build has no assets/route-map-[hash].svg')
    signal(out.js().includes(`/${map}`), `the front page should point at /${map}`)
  })
})
