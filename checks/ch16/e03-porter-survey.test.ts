import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch16/e03-porter-survey')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')
const SUMMARY = 'coverage/coverage-summary.json'
const coverage = ['--coverage', '--coverage.reporter=json-summary', '--coverage.reporter=text']

describe("16.3 PORTER's patch: the survey that left out Delay Repay", () => {
  test('Delay Repay pays the whole fare from 60 minutes', async () => {
    const run = await runTests(dir, { change: { 'src/zz-check.test.ts': fixture('delay-repay-check.test.ts.txt') } })
    const mine = run.tests.filter((t) => t.file === 'src/zz-check.test.ts')
    signal(mine.length > 0, 'the check could not run its own test against delay-repay.ts')
    expect(mine.filter((t) => t.status !== 'passed').map((t) => t.name), 'delay-repay.ts does not yet').toEqual([])
  })

  test('the survey includes delay-repay.ts, and meets the thresholds', async () => {
    const run = await runTests(dir, { args: coverage, read: [SUMMARY] })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    const summary = run.read[SUMMARY]
    signal(summary !== undefined, 'Vitest wrote no coverage summary: run npx vitest run --coverage and read what it says')
    const file = Object.entries(JSON.parse(summary!)).find(([name]) => name.endsWith('delay-repay.ts'))
    signal(file !== undefined, 'delay-repay.ts is still left out of the coverage report: look at coverage.exclude')
    const { lines, branches } = file![1] as { lines: { pct: number }; branches: { pct: number } }
    signal(lines.pct >= 95 && branches.pct >= 90, `delay-repay.ts: ${lines.pct}% of lines and ${branches.pct}% of branches covered`)
    signal(run.ok, 'the coverage run failed: npx vitest run --coverage says which threshold was missed')
  })

  test("your tests fail against PORTER's delay-repay.ts", async () => {
    const run = await runTests(dir, { change: { 'src/delay-repay.ts': fixture('delay-repay-porter.ts.txt') } })
    signal(run.tests.length > 0, 'Vitest ran no tests')
    signal(run.failed.length > 0, "with PORTER's delay-repay.ts, which pays half for exactly 60 minutes, every test still passed")
  })
})
