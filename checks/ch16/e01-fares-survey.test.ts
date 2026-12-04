import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch16/e01-fares-survey')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')
const FILE = 'src/quote.ts'
const SUMMARY = 'coverage/coverage-summary.json'
const coverage = ['--coverage', '--coverage.reporter=json-summary', '--coverage.reporter=text']

const mutants = [
  { rule: 'a distance of 0 is refused', change: mutate('!(journey.miles > 0)', '!(journey.miles >= 0)') },
  { rule: 'off-peak is rounded to the nearest penny', change: mutate('Math.round(single * 0.8)', 'Math.floor(single * 0.8)') },
  { rule: 'a child never pays less than 150', change: mutate('Math.max(150, ', 'Math.max(100, ') },
  { rule: 'the senior railcard is off-peak only', change: mutate("journey.railcard === 'senior' && !journey.peak", "journey.railcard === 'senior'") },
  { rule: 'a return is rounded up to 10p', change: mutate('Math.ceil((single * 1.8) / 10)', 'Math.round((single * 1.8) / 10)') },
]

describe('16.1 Surveying the fares office', () => {
  test('every line and every branch of quote.ts is covered', async () => {
    const run = await runTests(dir, { args: coverage, read: [SUMMARY] })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    const summary = run.read[SUMMARY]
    signal(summary !== undefined, 'Vitest wrote no coverage summary: run npx vitest run --coverage and read what it says')
    const file = Object.entries(JSON.parse(summary!)).find(([name]) => name.endsWith('quote.ts'))
    signal(file !== undefined, 'quote.ts is not in the coverage report: is it in coverage.include?')
    const { lines, branches } = file![1] as { lines: { pct: number }; branches: { pct: number } }
    signal(lines.pct === 100, `${lines.pct}% of the lines of quote.ts are covered: npx vitest run --coverage lists the lines no test reaches`)
    signal(branches.pct === 100, `${branches.pct}% of the branches of quote.ts are covered: each if needs a test that takes it, and one that does not`)
  })

  test('with only one test, the coverage thresholds fail the run', async () => {
    const run = await runTests(dir, { args: coverage, change: { 'src/quote.test.ts': fixture('quote-one-test.test.ts.txt') } })
    signal(run.tests.length > 0, 'Vitest ran no tests')
    signal(
      /does not meet global threshold/.test(run.output) && !run.ok,
      'with one test left, coverage fell, and the run still passed: set coverage.thresholds for lines and branches in vite.config.ts',
    )
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { change: { [FILE]: change } })
      signal(run.tests.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `quote.ts was changed so that it breaks "${rule}", and every test still passed. Covering a line is not the same as checking it`)
    })
  }
})
