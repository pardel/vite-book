import { describe, expect, test } from 'vitest'
import { countHooks } from '../support/engine'
import { exercise, signal } from '../support/rail'

const dir = exercise('ch19/e01-filters')
const short = (ids: string[]) => [...new Set(ids.map((id) => id.replace(/^.*\/src\//, 'src/')))].sort()

describe('19.1 Filters', () => {
  test('the CSV transform is only called for .csv files', async () => {
    const { calls, filtered, result } = await countHooks(dir, 'larkspur:csv-timetable')
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(filtered.transform === true, 'the transform hook has no filter: write it as { filter, handler }')
    expect(short(calls.transform), 'the modules the CSV handler was called for').toEqual(['src/timetables/LKQ.csv'])
  })

  test('the station list is only asked about virtual:stations', async () => {
    const { calls, filtered, result } = await countHooks(dir, 'larkspur:station-list')
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(filtered.resolveId === true, 'resolveId has no filter')
    signal(filtered.load === true, 'load has no filter')
    expect([...new Set(calls.resolveId)], 'what resolveId was called with').toEqual(['virtual:stations'])
    expect([...new Set(calls.load)], 'what load was called with').toEqual(['\0virtual:stations'])
  })

  test('the page still has its timetable and its stations', async () => {
    const { result } = await countHooks(dir, 'larkspur:csv-timetable')
    signal(result.js().includes('Brackenbridge Junction'), 'the built page has no timetable')
    signal(/BBJ.{1,4}LKQ.{1,4}SMH/.test(result.js()), 'the built page has no station list')
  })
})
