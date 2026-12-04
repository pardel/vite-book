import { describe, expect, test } from 'vitest'
import { exercise, mutate, noNetwork, runTests, signal } from '../support/rail'

const dir = exercise('ch13/e02-board-without-feed')
const BOARD = 'src/board.ts'

const mutants = [
  { rule: 'a train 0 minutes late is on time', change: mutate("late === 0 ? 'On time'", "late <= 1 ? 'On time'") },
  { rule: 'a cancelled train is shown as cancelled', change: mutate("return { service, status: 'Cancelled' }", "return { service, status: 'On time' }") },
  { rule: 'any other feed error is an error for the board', change: mutate('        throw error', "        return { service, status: 'On time' }") },
  { rule: 'the feed is asked once for each service', change: mutate('const late = await minutesLate(service)', 'await minutesLate(service)\n        const late = await minutesLate(service)') },
]

describe('13.2 The board, without the feed', () => {
  test('your tests pass against board.ts, without the network', async () => {
    const run = await runTests(dir, { env: await noNetwork() })
    signal(!run.output.includes('a test tried to use the real network'), 'a test tried to reach the signalling feed: give it a stand-in for minutesLate')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [BOARD]: change }, env: await noNetwork() })
      signal(run.tests.length > 0, 'Vitest found no tests to run')
      signal(run.failed.length > 0, `board.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
