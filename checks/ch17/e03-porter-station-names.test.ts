import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withHotRunner } from '../support/rail'

const dir = exercise('ch17/e03-porter-station-names')

describe("17.3 PORTER's patch: station names", () => {
  test('the timetable shows station names', async () => {
    const mod = await withHotRunner(dir, (hot) => hot.load<{ default: { destination: string }[] }>('/src/timetables/larkspur-quay.csv'))
    expect(mod.default.map((row) => row.destination), 'destinations in larkspur-quay.csv').toEqual([
      'Brackenbridge Junction',
      'Saltmarsh Halt',
      'Brackenbridge Junction',
    ])
  })

  test('code that is not a timetable keeps its station codes', async () => {
    const feed = await withHotRunner(dir, (hot) => hot.load<{ HOME: string; departuresUrl: () => string }>('/src/feed.ts'))
    signal(
      feed.HOME === 'LKQ',
      `feed.ts says HOME = 'LKQ', but the page receives ${JSON.stringify(feed.HOME)}: the plugin is rewriting files that are not timetables`,
    )
    expect(feed.departuresUrl(), 'the live feed URL').toBe('https://feed.larkspur.example/departures/LKQ')
  })

  test('the site builds, with the right feed URL', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(result.js().includes('Brackenbridge Junction'), 'the built page has no station names in its timetable')
    signal(/LKQ/.test(result.js()), "the built page has no 'LKQ' left anywhere: the feed URL now asks for a station called Larkspur Quay")
  })
})
