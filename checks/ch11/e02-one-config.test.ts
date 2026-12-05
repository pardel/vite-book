import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch11/e02-one-config')
const TESTS = 'src/timetable.test.ts'
// The check runs the test file as it was given, so that it cannot be
// made to pass by changing what it expects.
const original = readFileSync(join(import.meta.dirname, 'fixtures/timetable.test.ts.txt'), 'utf8')

describe('11.2 One config', () => {
  test('the timetable tests run and pass', async () => {
    const run = await runTests(dir, { change: { [TESTS]: original } })
    const output = run.output
    signal(!/Cannot find package '@line/.test(output), "the tests cannot import '@line/stations': Vitest has not been given the app's alias")
    signal(!/__EDITION__ is not defined/.test(output), '__EDITION__ is not defined in the tests: Vitest has not been given the app\'s define')
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    expect(run.passed.map((t) => t.name).sort()).toEqual(['station codes have names', 'the heading names the edition'])
  })

  test('the app is still configured in one place', () => {
    const vite = readFileSync(join(dir, 'vite.config.ts'), 'utf8')
    signal(vite.includes("'@line'") && vite.includes('__EDITION__'), 'vite.config.ts should still set the alias and the edition: the app needs them too')
  })
})
