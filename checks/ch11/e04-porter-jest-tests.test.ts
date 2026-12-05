import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch11/e04-porter-jest-tests')

const REFUND_TESTS = [
  'refund > refunds an unused single, less the £1 fee',
  'refund > refunds half of a part-used return, less the fee',
  'refund > refunds nothing for a used single',
  'refund > never refunds less than nothing',
]

describe("11.4 PORTER's patch: the Jest tests", () => {
  test('Vitest runs the refund tests', async () => {
    const run = await runTests(dir)
    const ran = run.tests.map((t) => t.name)
    const missing = REFUND_TESTS.filter((name) => !ran.includes(name))
    signal(missing.length === 0, `Vitest ran ${run.files.length} test file(s): ${run.files.join(', ')}. The refund tests were not among them`)
  })

  test('the refund tests pass', async () => {
    const run = await runTests(dir)
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    const passed = run.passed.map((t) => t.name)
    expect(REFUND_TESTS.filter((name) => !passed.includes(name)), 'refund tests that did not pass').toEqual([])
  })
})
