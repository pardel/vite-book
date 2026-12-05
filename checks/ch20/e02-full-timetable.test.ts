import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch20/timetable-site')

describe('20.2 The whole line', () => {
  test('every file in assets/ has a hash in its name', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const unhashed = out.names(/^assets\//).filter((name) => !/-[\w-]{8}\.\w+$/.test(name))
    signal(
      unhashed.length === 0,
      `${unhashed.join(', ')} is in assets/ with no hash in its name, and the station server caches assets/ for a year: a new edition would not reach anyone who has fetched it`,
    )
  })

  test('the whole line is still published at a fixed address', async () => {
    const out = await buildExercise(dir)
    const file = out.names(/(^|\/)timetable\.json$/)[0]
    signal(file, 'the build no longer writes timetable.json: the station screens and the events office at Alexandra Palace fetch it by name')
    const timetable = JSON.parse(out.file(file))
    expect(Object.keys(timetable).sort(), 'the stations in timetable.json').toEqual(['APL', 'FPK', 'SGR'])
  })

  test("the page's link points at it", async () => {
    const out = await buildExercise(dir)
    const file = out.names(/(^|\/)timetable\.json$/)[0]
    const js = out.js()
    signal(file && js.includes(file) && !(file !== 'assets/timetable.json' && js.includes('assets/timetable.json')), `the link "The whole line, for developers" should point at ${file}`)
  })
})
