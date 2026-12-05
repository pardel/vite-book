import { describe, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch31/e02-cleared')

/** A config that sets only clearMocks, in place of any config of yours. */
const clearing = (on: boolean) => `export default { test: { clearMocks: ${on} } }\n`

describe('31.2 Cleared between tests', () => {
  test('the tests pass on Vitest 5, as configured', async () => {
    const run = await runTests(dir)
    signal(run.tests.length >= 3, `expected the three announcement tests, found ${run.tests.length}`)
    signal(run.ok, `the tests fail:\n${run.failed.map((t) => `  × ${t.name}`).join('\n')}`)
  })

  for (const on of [true, false]) {
    test(`the tests pass with clearMocks: ${on}, so they do not depend on it`, async () => {
      const run = await runTests(dir, { change: { 'vitest.config.ts': clearing(on) } })
      signal(
        run.ok && run.tests.length >= 3,
        `with clearMocks: ${on}, these fail:\n${run.failed.map((t) => `  × ${t.name}`).join('\n')}\nA test that counts calls from earlier tests depends on the setting, and on the order the tests run in.`,
      )
    })
  }

  test('a test fails if the apology goes missing', async () => {
    const run = await runTests(dir, { change: { 'src/announce.ts': mutate('if (d.late) speak', 'if (false) speak') } })
    signal(!run.ok, 'the announcer stopped apologising for late trains, and every test still passed')
  })

  test('a test fails if every train gets an apology', async () => {
    const run = await runTests(dir, { change: { 'src/announce.ts': mutate('if (d.late) speak', 'if (true) speak') } })
    signal(!run.ok, 'the announcer apologised for a train on time, and every test still passed')
  })
})
