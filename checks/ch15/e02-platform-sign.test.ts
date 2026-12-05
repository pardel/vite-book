import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { exercise, mutate, runTests, signal } from '../support/rail'

const dir = exercise('ch15/e02-platform-sign')
const CSS = 'src/sign.css'
const args = ['--testTimeout=8000']

const mutants = [
  { rule: 'the sign is Northern Heights green', change: mutate('background: #1d3b2a;', 'background: #2f6fb0;') },
  { rule: 'a cancelled train turns the sign red', change: mutate('.sign.cancelled { background: #8f2020; }', '') },
  { rule: 'the platform number is bold', change: mutate('font-weight: 800;', 'font-weight: 400;') },
  { rule: 'the parts of the sign are spaced out', change: mutate('gap: 16px;', 'gap: 2px;') },
]

describe('15.2 The platform sign', () => {
  test('both tests photograph the sign, and the photographs are saved', () => {
    const code = readFileSync(join(dir, 'src/sign.test.ts'), 'utf8')
    signal(!/test\.todo/.test(code), 'there is still a test.todo in sign.test.ts')
    const shots = (code.match(/toMatchScreenshot\(/g) ?? []).length
    signal(shots >= 2, `${shots} call(s) to toMatchScreenshot: photograph the sign in both tests`)
    const folder = join(dir, 'src/__screenshots__/sign.test.ts')
    const saved = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.png')) : []
    signal(saved.length >= 2, 'no reference screenshots in src/__screenshots__ yet: run npx vitest run once, look at the pictures it saves, then run it again')
  })

  // Screenshots differ a little between machines (fonts, antialiasing), so the
  // rest of the check photographs the unchanged sign on this machine first,
  // and compares against those.
  test('your photographs are the same every time they are taken', async () => {
    const run = await runTests(dir, { args, prepare: ['--update'] })
    expect(run.failed.map((t) => t.name), 'tests that failed').toEqual([])
    signal(run.ok, 'Vitest reported errors: run npx vitest run in the exercise folder and read them')
  })

  for (const { rule, change } of mutants) {
    test(`a test fails when "${rule}" is broken`, async () => {
      const run = await runTests(dir, { args, prepare: ['--update'], change: { [CSS]: change } })
      signal(run.tests.length > 0, 'Vitest ran no tests')
      signal(run.failed.length > 0, `sign.css was changed so that it breaks "${rule}", and every test still passed`)
    })
  }
})
