import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch03/e04-porter-route-map')

describe("3.4 PORTER's patch: the route map", () => {
  test('the built page asks for no file under /src/', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(
      !/\/src\//.test(out.js() + out.file('index.html')),
      'the bundle still asks for a URL under /src/. There is no src folder in dist/, so the map is a broken image in production',
    )
  })

  test('the route map is part of the build', async () => {
    const out = await buildExercise(dir)
    const [map] = out.names(/^assets\/route-map-[\w-]+\.svg$/)
    signal(map, 'the build has no assets/route-map-[hash].svg')
    signal(out.js().includes(`/${map}`), `the page should point at /${map}`)
  })
})
