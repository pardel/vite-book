import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch11/e01-first-signal')
const FARES = 'src/fares.ts'

// Each mutant breaks one rule in fares.ts. Your tests should notice.
const mutants = [
  { rule: 'the same fare in either direction', change: mutate('Math.abs(b - a)', '(b - a)') },
  { rule: 'children pay half, rounded down to 10p', change: mutate('Math.floor(fare / 2 / 10) * 10', 'fare / 2') },
  { rule: 'no fare is less than 150p', change: mutate('Math.max(fare, 150)', 'fare') },
  { rule: 'an unknown station is a RangeError', change: mutate('if (b === undefined) throw new RangeError', 'if (b === null) throw new RangeError') },
  { rule: 'part of a mile counts as a whole mile', change: mutate('Math.ceil(', 'Math.floor(') },
]

describe('11.1 First signal', () => {
  test('your tests pass against fares.ts as it is', async () => {
    const run = await runTests(dir)
    signal(run.files.length > 0, 'Vitest found no test files')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when the rule "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [FARES]: change } })
      signal(run.tests.length > 0, 'Vitest found no tests to run')
      signal(run.failed.length > 0, `fares.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
