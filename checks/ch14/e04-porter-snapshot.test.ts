import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch14/e04-porter-snapshot')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')
// As on a build server: snapshots are compared, never written.
const env = { CI: 'true' }

describe("14.4 PORTER's patch: the summer poster", () => {
  test('the poster prints departures in the order they leave', async () => {
    const run = await runTests(dir, { env, change: { 'src/zz-check.test.ts': fixture('poster-check.test.ts.txt') } })
    const mine = run.tests.filter((t) => t.file === 'src/zz-check.test.ts')
    signal(mine.length > 0, 'the check could not run its own test against poster.ts')
    expect(mine.filter((t) => t.status !== 'passed').map((t) => t.name), 'poster.ts does not yet').toEqual([])
  })

  test('your tests pass, with snapshots compared and not written', async () => {
    const run = await runTests(dir, { env })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors, or a snapshot does not match: run CI=true npx vitest run in the exercise folder and read them')
  })

  test("your tests fail against PORTER's poster.ts", async () => {
    const run = await runTests(dir, { env, change: { 'src/poster.ts': fixture('poster-porter.ts.txt') } })
    signal(run.tests.length > 0, 'Vitest found no tests to run')
    signal(
      run.failed.length > 0,
      "with PORTER's poster.ts, which puts 10:15 before 7:15, every test still passed: the snapshot still records the wrong order",
    )
  })
})
