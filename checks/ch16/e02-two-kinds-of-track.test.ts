import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch16/e02-two-kinds-of-track')
const fixture = (name: string) => readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8')
const BROWSER_FILE = 'src/board-view.browser.test.ts'
const missing = (name: string, output: string) =>
  !/The filter matched no projects/.test(output) || signal(false, `there is no project called "${name}": give it test: { name: '${name}' }`)

describe('16.2 Two kinds of track', () => {
  test('every test passes, each on its own kind of track', async () => {
    const run = await runTests(dir)
    expect(run.failed.map((t) => `${t.file} > ${t.name}`), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run npx vitest run in the exercise folder and read them')
  })

  test('the unit project runs every test file except the browser ones, in Node', async () => {
    const run = await runTests(dir, { args: ['--project=unit'] })
    missing('unit', run.output)
    signal(run.files.length > 0, 'npx vitest run --project unit ran no files: define a project called unit in test.projects')
    signal(!run.files.includes(BROWSER_FILE), 'the unit project ran the browser tests too: exclude *.browser.test.ts from it')
    for (const file of ['src/fares.test.ts', 'src/live.test.ts']) {
      signal(run.files.includes(file), `the unit project did not run ${file}`)
    }
    expect(run.failed.map((t) => t.name), 'unit tests that failed').toEqual([])
  })

  test('the browser project runs only the browser tests, in Chromium', async () => {
    const run = await runTests(dir, { args: ['--project=browser', '--reporter=verbose'] })
    missing('browser', run.output)
    expect(run.files, 'files the browser project ran').toEqual([BROWSER_FILE])
    expect(run.failed.map((t) => t.name), 'browser tests that failed').toEqual([])
    signal(/chromium/.test(run.output), 'the browser project did not run in Chromium')
  })

  test('the setup file stops real network requests in every unit test file', async () => {
    const run = await runTests(dir, { args: ['--project=unit'], change: { 'src/zz-check.test.ts': fixture('network-check.test.ts.txt') } })
    const mine = run.tests.filter((t) => t.file === 'src/zz-check.test.ts')
    signal(mine.length > 0, 'the check could not add its own test file to the unit project')
    expect(mine.filter((t) => t.status !== 'passed').map((t) => t.name), 'in a new unit test file').toEqual([])
  })
})
