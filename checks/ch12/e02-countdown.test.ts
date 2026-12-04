import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch12/e02-countdown')
const COUNTDOWN = 'src/countdown.ts'

const mutants = [
  { rule: 'it updates every 15 seconds', change: mutate('setInterval(update, 15_000)', 'setInterval(update, 60_000)') },
  { rule: 'the last minute shows "Due"', change: mutate("if (seconds < 60) show('Due')", "if (seconds < 30) show('Due')") },
  { rule: 'after "Departed" there are no more updates', change: mutate("show('Departed')\n      clearInterval(timer)", "show('Departed')") },
  { rule: 'the function it returns stops the updates', change: mutate('return () => clearInterval(timer)', 'return () => {}') },
]

describe('12.2 The countdown', () => {
  test('your tests pass against countdown.ts as it is', async () => {
    const run = await runTests(dir)
    signal(run.files.length > 0, 'Vitest found no test files')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run npx vitest run in the exercise folder and read them')
    signal(run.passed.length >= 4, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  test('the tests do not wait in real time', async () => {
    const started = Date.now()
    await runTests(dir)
    signal(Date.now() - started < 10_000, 'the tests took more than ten seconds: use fake timers instead of waiting')
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [COUNTDOWN]: change } })
      signal(run.tests.length > 0, 'Vitest found no tests to run')
      signal(run.failed.length > 0, `countdown.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
