import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch14/e03-printed-timetable')
const FILE = 'src/timetable.ts'
// As on a build server: snapshots are compared, never written.
const env = { CI: 'true' }

const mutants = [
  { rule: 'the station name is in capitals', change: mutate('station.toUpperCase()', 'station') },
  { rule: 'the destination is padded to 24 characters', change: mutate('padEnd(24)', 'padEnd(20)') },
  { rule: 'the underline is as long as the name', change: mutate("'='.repeat(title.length)", "'='.repeat(10)") },
  { rule: 'with no departures, it says "No departures"', change: mutate("lines.push('No departures')", 'lines.push()') },
]

describe('14.3 The printed timetable', () => {
  test('both tests use an inline snapshot that Vitest has filled in', () => {
    const code = readFileSync(join(dir, 'src/timetable.test.ts'), 'utf8')
    signal(!/test\.todo/.test(code), 'there is still a test.todo in timetable.test.ts')
    const filled = code.match(/toMatchInlineSnapshot\(\s*`/g) ?? []
    signal(filled.length >= 2, `${filled.length} filled-in inline snapshot(s): run npx vitest run once, and Vitest writes them into the file`)
  })

  test('your tests pass, with snapshots compared and not written', async () => {
    const run = await runTests(dir, { env })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run CI=true npx vitest run in the exercise folder and read them')
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { env, change: { [FILE]: change } })
      signal(run.tests.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `timetable.ts was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
