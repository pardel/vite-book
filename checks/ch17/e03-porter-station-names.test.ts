import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withHotRunner } from '../support/rail'

const dir = exercise('ch17/e03-porter-station-names')

describe("17.3 PORTER's patch: station names", () => {
  test('the timetable shows station names', async () => {
    const mod = await withHotRunner(dir, (hot) => hot.load<{ default: { destination: string }[] }>('/src/timetables/finsbury-park.csv'))
    expect(mod.default.map((row) => row.destination), 'destinations in finsbury-park.csv').toEqual([
      'Alexandra Palace',
      'Stroud Green',
      'Alexandra Palace',
    ])
  })

  test('code that is not a timetable keeps its station codes', async () => {
    const feed = await withHotRunner(dir, (hot) => hot.load<{ HOME: string; departuresUrl: () => string }>('/src/feed.ts'))
    signal(
      feed.HOME === 'FPK',
      `feed.ts says HOME = 'FPK', but the page receives ${JSON.stringify(feed.HOME)}: the plugin is rewriting files that are not timetables`,
    )
    expect(feed.departuresUrl(), 'the live feed URL').toBe('https://feed.northern-heights.example/departures/FPK')
  })

  test('the site builds, with the right feed URL', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(result.js().includes('Alexandra Palace'), 'the built page has no station names in its timetable')
    signal(/FPK/.test(result.js()), "the built page has no 'FPK' left anywhere: the feed URL now asks for a station called Finsbury Park")
  })
})
