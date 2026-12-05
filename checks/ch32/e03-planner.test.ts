import { describe, test } from 'vitest'
import { buildSite, lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

describe('32.3 The planner', () => {
  test('the opening-week timetable is loaded only when the planner opens', () => {
    const copy = lineCopy(dir)
    try {
      const site = buildSite(copy)
      const warning = site.run.output.split('\n').find((line) => line.includes('INEFFECTIVE_DYNAMIC_IMPORT'))
      signal(!warning, `the build warns:\n${warning}`)
      signal(!site.entry.includes('Opening week'), 'the whole opening-week timetable is in the script every visitor downloads')
      signal([...site.chunks.values()].some((c) => c.includes('Opening week')), 'the opening-week timetable is not in a chunk of its own')
      signal(site.entry.includes('Plan a journey'), "the header's button has lost its label")
    } finally {
      clean(copy)
    }
  })
})
