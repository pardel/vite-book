import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch13/e01-announcer')
const FILE = 'src/announcer.ts'

const mutants = [
  { rule: 'nothing is said about a train that is on time', change: mutate("if (row.status === 'On time') continue", "if (row.status === 'on time') continue") },
  { rule: '"1 minute", not "1 minutes"', change: mutate("minutes === 1 ? 'minute' : 'minutes'", "'minutes'") },
  { rule: 'a cancellation is announced once', change: mutate('has been cancelled.`)\n      continue', 'has been cancelled.`)') },
  { rule: 'a cancellation apologises', change: mutate('say(`We are sorry to announce that the', 'say(`Please note that the') },
]

describe('13.1 The announcer', () => {
  test('your tests pass against announcer.ts as it is', async () => {
    const run = await runTests(dir)
    signal(run.files.length > 0, 'Vitest found no test files')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [FILE]: change } })
      signal(run.tests.length > 0, 'Vitest found no tests to run')
      signal(run.failed.length > 0, `announcer.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
