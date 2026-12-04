import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch12/e03-porter-unawaited')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')

describe("12.3 PORTER's patch: the cancelled train", () => {
  test("the board tests fail against PORTER's board.ts", async () => {
    const run = await runTests(dir, { change: { 'src/board.ts': fixture('board-porter.ts.txt') } })
    signal(run.tests.length > 0, 'Vitest found no tests to run')
    signal(
      run.failed.some((t) => /cancel/i.test(t.name)),
      "with PORTER's board.ts, which shows a cancelled train as on time, no test about cancelled trains failed",
    )
  })

  test('the board tests pass', async () => {
    const run = await runTests(dir)
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run npx vitest run in the exercise folder and read them')
  })

  test('the board shows cancelled trains, and refuses unknown ones', async () => {
    const run = await runTests(dir, { change: { 'src/zz-check.test.ts': fixture('board-check.test.ts.txt') } })
    const mine = run.tests.filter((t) => t.file === 'src/zz-check.test.ts')
    expect(mine.filter((t) => t.status !== 'passed').map((t) => t.name), 'board.ts does not yet').toEqual([])
  })
})
