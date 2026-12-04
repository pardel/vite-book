import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch12/e01-late-running')
const LIVE = 'src/live.ts'

const mutants = [
  { rule: 'an early train is on time', change: mutate('Math.max(0, toMinutes', '(0, toMinutes') },
  { rule: 'an unknown service is rejected', change: mutate('if (!entry) throw new RangeError(`No such service: ${service}`)', 'if (!entry) return 0') },
  { rule: 'a cancelled service is rejected with a CancelledError', change: mutate('throw new CancelledError(', 'throw new RangeError(') },
  { rule: 'lateness is expected time minus due time', change: mutate('toMinutes(entry.expected) - toMinutes(entry.due)', 'toMinutes(entry.due) - toMinutes(entry.expected)') },
]

describe('12.1 Late running', () => {
  test('your tests pass against live.ts as it is', async () => {
    const run = await runTests(dir)
    signal(run.files.length > 0, 'Vitest found no test files')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run npx vitest run in the exercise folder and read them')
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [LIVE]: change } })
      signal(run.tests.length > 0, 'Vitest found no tests to run')
      signal(run.failed.length > 0, `live.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
