import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch15/e01-real-board')
const CSS = 'src/board.css'
// A failing expect.element waits for the whole test timeout: keep it short here.
const args = ['--testTimeout=4000']

const mutants = [
  { rule: 'on a phone, the Platform column is hidden', change: mutate('max-width: 600px', 'max-width: 300px') },
  { rule: 'on a phone, the Status column stays', change: mutate('.board .platform { display: none; }', '.board .platform, .board .status { display: none; }') },
  { rule: 'the board is shown on screen', change: mutate('@media print {', '@media screen {') },
]

describe('15.1 The board on real track', () => {
  test('your tests run in a real browser, and pass', async () => {
    const run = await runTests(dir, { args })
    signal(
      !/can be imported only inside the Browser Mode/.test(run.output),
      'the tests did not start in a browser: give vite.config.ts a test.browser section with the playwright provider',
    )
    signal(run.tests.length > 0, 'Vitest ran no tests: run npx vitest run in the exercise folder and read the error')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(/chromium/.test(run.output), 'the tests ran, but not in Chromium: set test.browser.instances to [{ browser: "chromium" }]')
    signal(run.passed.length >= 3, `only ${run.passed.length} test(s) passed: write a test for each rule`)
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { args, change: { [CSS]: change } })
      signal(run.tests.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `board.css was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
