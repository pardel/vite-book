import { describe, expect, test } from 'vitest'
import { exercise, noNetwork, runTests, signal } from '../support/rail'

const dir = exercise('ch13/e03-porter-leak')
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const title = (name: string) => name.split(' > ').pop() ?? name

describe("13.3 PORTER's patch: the leaking stand-in", () => {
  test('the ticket tests pass, without the network', async () => {
    const run = await runTests(dir, { env: await noNetwork() })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.passed.length >= 3, `only ${run.passed.length} test(s) passed`)
  })

  test('each test passes when it is run on its own', async () => {
    const all = await runTests(dir, { env: await noNetwork() })
    const alone: string[] = []
    for (const t of all.tests) {
      const run = await runTests(dir, { args: ['-t', `^${escape(title(t.name))}$`], env: await noNetwork() })
      if (run.failed.length > 0 || !run.ok) alone.push(t.name)
    }
    expect(alone, 'tests that fail when run on their own').toEqual([])
  })

  test('the tests pass in any order', async () => {
    for (const seed of [1, 2, 3, 4]) {
      const run = await runTests(dir, { args: ['--sequence.shuffle', `--sequence.seed=${seed}`], env: await noNetwork() })
      expect(run.failed.map((t) => t.name), `tests that failed in shuffled order (seed ${seed})`).toEqual([])
    }
  })
})
