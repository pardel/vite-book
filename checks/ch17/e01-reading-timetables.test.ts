import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withHotRunner } from '../support/rail'

const dir = exercise('ch17/e01-reading-timetables')

async function load(url: string): Promise<{ default?: unknown; error?: string }> {
  return withHotRunner(dir, async (hot) => {
    try {
      return await hot.load<{ default: unknown }>(url)
    } catch (error) {
      return { error: String((error as Error).message ?? error).split('\n')[0] }
    }
  })
}

describe('17.1 Reading timetables', () => {
  test('a timetable imports as one object per row, keyed by the header', async () => {
    const mod = await load('/src/timetables/LKQ.csv')
    signal(!mod.error, `importing LKQ.csv failed: ${mod.error}. Give the plugin a transform hook for .csv files`)
    expect(mod.default, 'the default export of LKQ.csv').toEqual([
      { time: '07:15', destination: 'Brackenbridge Junction', platform: '2' },
      { time: '08:40', destination: 'Saltmarsh Halt', platform: '1' },
      { time: '10:15', destination: 'Brackenbridge Junction', platform: '2' },
    ])
  })

  test('the columns come from each file, not from one fixed list', async () => {
    const mod = await load('/src/timetables/fares.csv')
    signal(!mod.error, `importing fares.csv failed: ${mod.error}`)
    expect(mod.default, 'the default export of fares.csv').toEqual([
      { from: 'LKQ', to: 'BBJ', adult: '444', child: '220' },
      { from: 'LKQ', to: 'SMH', adult: '192', child: '150' },
    ])
  })

  test('the site still builds, and only .csv files are changed', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error}`)
    const js = result.js()
    signal(js.includes('Saltmarsh Halt'), 'the built page has no timetable in it')
    signal(js.includes('Departures from Larkspur Quay'), "main.ts's own code is missing from the build: is the plugin rewriting files that are not .csv?")
  })
})
