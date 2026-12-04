import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch14/e02-fare-finder')
const FILE = 'src/fare-finder.ts'

const mutants = [
  { rule: 'a ticked "Child ticket" gives the child fare', change: mutate("{ child: data.get('child') === 'on' }", '{ child: false }') },
  { rule: 'pounds are shown with two decimal places', change: mutate('(pence / 100).toFixed(2)', 'pence / 100') },
  { rule: 'the same station twice asks for two different stations', change: mutate('if (from === to) {', 'if (from === to && from === "none") {') },
  { rule: 'each answer replaces the one before', change: mutate('status.textContent = `£', 'status.textContent += `£') },
]

describe('14.2 The fare finder', () => {
  test('your tests pass against fare-finder.ts as it is', async () => {
    const run = await runTests(dir)
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [FILE]: change } })
      signal(run.passed.length + run.failed.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `fare-finder.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
