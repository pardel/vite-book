import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch20/timetable-site')

describe('20.4 The spreadsheet link', () => {
  test('LKQ.csv?url is still a URL', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const asFile = out.names(/^assets\/LKQ-[\w-]+\.csv$/).length > 0
    const inlined = out.js().includes('data:text/csv')
    signal(
      asFile || inlined,
      'the download link has no spreadsheet behind it: LKQ.csv?url was turned into rows by the CSV plugin, whose filter also matches ids with a query after .csv',
    )
  })

  test('LKQ.csv is still read as a timetable', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('Gullwing Cove') && js.includes('Fernhaven'), "the timetable's rows are no longer in the bundle")
  })
})
