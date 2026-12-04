import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch14/e01-board-on-screen')
const FILE = 'src/board-view.ts'

const mutants = [
  { rule: 'the caption names the station', change: mutate('`Departures from ${station}`', '`Departures`') },
  { rule: 'the column headings are Time, Destination and Status', change: mutate("['Time', 'Destination', 'Status']", "['Time', 'To', 'Status']") },
  { rule: 'no departures means "No more departures today" and no table', change: mutate('if (departures.length === 0) {', 'if (departures.length < 0) {') },
  { rule: 'text from the feed is never treated as HTML', change: mutate('row.insertCell().textContent = text', 'row.insertCell().innerHTML = text') },
]

describe('14.1 The board on screen', () => {
  test('your tests pass against board-view.ts as it is', async () => {
    const run = await runTests(dir)
    signal(!/document is not defined/.test(run.output), 'the tests have no page to draw in: "document is not defined". Give them a DOM environment')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [FILE]: change } })
      signal(run.passed.length + run.failed.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `board-view.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
