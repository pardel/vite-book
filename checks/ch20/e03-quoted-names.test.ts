import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch20/timetable-site')
const porter = readFileSync(join(import.meta.dirname, 'fixtures/parse-csv-porter.ts.txt'), 'utf8')

describe('20.3 Quoted names', () => {
  test('a value in quotes keeps its commas', async () => {
    const { parseCsv } = await import(pathToFileURL(join(dir, 'plugins/parse-csv.ts')).href + `?t=${Date.now()}`)
    const rows = parseCsv(readFileSync(join(dir, 'src/timetables/FPK.csv'), 'utf8'))
    expect(rows[1], 'the 08:45 from Finsbury Park').toEqual({
      time: '08:45',
      to: 'Alexandra Palace, for the exhibition',
      platform: '1',
      note: 'The exhibition opens at 09:30',
    })
    expect(rows[3].note, 'the note on the 11:45').toBe('Saturdays only, from April')
  })

  test("the site's own tests pass", async () => {
    const run = await runTests(dir)
    signal(run.ok, `npx vitest run fails in the exercise folder:\n${run.output.slice(-1500)}`)
  })

  test("the site's own tests fail on PORTER's parser", async () => {
    const run = await runTests(dir, { change: { 'plugins/parse-csv.ts': porter } })
    signal(
      !run.ok,
      "with PORTER's parser put back, every test in plugins/ still passes: the tests should say what a quoted value reads as, and the snapshot should not record the bug",
    )
  })
})
