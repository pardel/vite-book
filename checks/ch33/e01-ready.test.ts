import { describe, test } from 'vitest'
import { buildExercise, exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch33/fernhaven-board')

// A message from date-fns's format(), which survives minification.
const DATE_FNS = 'Invalid time value'

describe('33.1 Ready on a fresh clone', () => {
  test('every test runs, and passes', async () => {
    const run = await runTests(dir)
    signal(run.tests.length >= 7, `${run.tests.length} tests ran: the project had 7. A test that does not run does not fail`)
    const skipped = run.tests.filter((t) => t.status !== 'passed' && t.status !== 'failed')
    signal(skipped.length === 0, `these tests were skipped: ${skipped.map((t) => t.name).join(', ')}`)
    signal(run.ok, `the tests fail:\n${run.failed.map((t) => `  × ${t.name}`).join('\n')}\n${run.output.match(/\w*Error: .*/)?.[0] ?? ''}`)
  })

  test('the board builds, with date-fns still in a chunk of its own', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build fails: ${out.error}`)
    const scripts = out.names(/\.js$/)
    const withDateFns = scripts.filter((name) => out.file(name).includes(DATE_FNS))
    const withBoard = scripts.filter((name) => out.file(name).includes('Live departures are not available'))
    signal(withDateFns.length === 1, `date-fns is in ${withDateFns.length} chunks`)
    signal(withBoard.length === 1 && withBoard[0] !== withDateFns[0], "date-fns is in the same chunk as the board's own code, so every release changes it: keep it in a chunk of its own")
  })
})
