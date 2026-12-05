import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests } from '../support/rail'

const dir = exercise('ch11/e03-reading-the-signal')
// The tests are right; the code is wrong. The check runs the tests as
// they were given, so the fix has to be in departures.ts.
const original = readFileSync(join(import.meta.dirname, 'fixtures/departures.test.ts.txt'), 'utf8')

describe('11.3 Reading the signal', () => {
  test('every departures test passes, unchanged', async () => {
    const run = await runTests(dir, { change: { 'src/departures.test.ts': original } })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    expect(run.passed.length, 'tests that passed').toBe(6)
  })
})
