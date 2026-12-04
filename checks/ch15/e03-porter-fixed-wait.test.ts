import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch15/e03-porter-fixed-wait')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')
const args = ['--testTimeout=6000']
const slowFeed = mutate('FEED_DELAY_MS = 300', 'FEED_DELAY_MS = 2500')

describe("15.3 PORTER's patch: the board that never stops loading", () => {
  test('the loading message goes once the departures are shown', async () => {
    const run = await runTests(dir, { args, change: { 'src/zz-check.test.ts': fixture('board-check.test.ts.txt') } })
    const mine = run.tests.filter((t) => t.file === 'src/zz-check.test.ts')
    signal(mine.length > 0, 'the check could not run its own test against board.ts')
    expect(mine.filter((t) => t.status !== 'passed').map((t) => t.name), 'board.css does not yet').toEqual([])
  })

  test('your tests do not wait a fixed time', () => {
    const code = readFileSync(join(dir, 'src/board.test.ts'), 'utf8')
    signal(!/setTimeout|\bsleep\(|\bwait\(\s*\d/.test(code), 'board.test.ts still waits a fixed time: let expect.element wait for what you need instead')
  })

  test('your tests pass when the feed is slow', async () => {
    const run = await runTests(dir, { args, change: { 'src/feed.ts': slowFeed } })
    signal(run.tests.length > 0, 'Vitest ran no tests')
    expect(run.failed.map((t) => t.name), 'tests that failed with the feed taking 2.5 seconds').toEqual([])
  })

  test("your tests fail against PORTER's board.css", async () => {
    const run = await runTests(dir, { args, change: { 'src/board.css': fixture('board-porter.css.txt') } })
    signal(run.tests.length > 0, 'Vitest ran no tests')
    signal(
      run.failed.length > 0,
      "with PORTER's board.css, \"Loading departures…\" stays on screen after the departures arrive, and every test still passed",
    )
  })
})
