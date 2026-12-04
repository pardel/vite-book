import { afterAll, describe, expect, test } from 'vitest'
import { controlCopy, put, tail, vp } from '../support/control'
import { clean, exercise, signal, source, withDevServer } from '../support/rail'

const dir = exercise('ch22/e03-porter-disable')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'disable')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

/** vp check --no-fmt on a copy with one more file in it. */
function checkWith(code: string) {
  const c = copy()
  put(c, 'src/extra.ts', code)
  return vp(c, ['check', '--no-fmt'])
}

const CLAIMS = [
  { ref: 'DR-301', fare: 840, minutesLate: 20 },
  { ref: 'DR-302', fare: 1260, minutesLate: 45 },
  { ref: 'DR-303', fare: 420, minutesLate: 75 },
]

describe('22.3 The green check', () => {
  test('the refund rules are right', async () => {
    await withDevServer(dir, async (server) => {
      const { refund } = await server.environments.ssr.runner.import('/src/refunds.ts')
      expect(refund({ ref: 'a', fare: 840, minutesLate: 20 }), '20 minutes late on an £8.40 fare: a quarter back').toBe(210)
      expect(refund({ ref: 'b', fare: 840, minutesLate: 15 }), 'exactly 15 minutes late: a quarter back').toBe(210)
      expect(refund({ ref: 'c', fare: 840, minutesLate: 14 }), '14 minutes late: nothing').toBe(0)
      expect(refund({ ref: 'd', fare: 840, minutesLate: 30 }), '30 minutes late: half').toBe(420)
      expect(refund({ ref: 'e', fare: 840, minutesLate: 60 }), 'an hour late: all of it').toBe(840)
      const { totalOwed } = await server.environments.ssr.runner.import('/src/totals.ts')
      expect(totalOwed(CLAIMS), "the day's total, in pence").toBe(1260)
      expect(totalOwed([]), 'no claims').toBe(0)
    })
  })

  test('no comment turns the checks off', () => {
    for (const file of ['src/refunds.ts', 'src/totals.ts', 'src/main.ts']) {
      const code = source(dir, file)
      signal(!/oxlint-disable(?![-\w])|eslint-disable(?![-\w])/.test(code), `${file} still turns off every lint rule`)
      signal(!/@ts-ignore|@ts-nocheck/.test(code), `${file} still tells TypeScript to ignore an error`)
    }
  })

  test('vp check passes, honestly', () => {
    const run = vp(copy(), ['check'])
    signal(run.code === 0, `vp check fails:\n${tail(run, 20)}`)
  })

  test('a comment that turns off every rule in a file fails the check', () => {
    const run = checkWith(`/* oxlint-disable */
export function band(minutes: number): string {
  if (minutes >= 30) return 'late'
  else if (minutes >= 30) return 'very late'
  return 'on time'
}
`)
    signal(run.code !== 0 && run.output.includes('no-abusive-eslint-disable'), `a file that starts with /* oxlint-disable */ still passes: turn on unicorn/no-abusive-eslint-disable:\n${tail(run)}`)
  })

  test('@ts-ignore fails the check', () => {
    const run = checkWith(`export function port(): number {
  // @ts-ignore
  return '5173'
}
`)
    signal(run.code !== 0 && run.output.includes('ban-ts-comment'), `@ts-ignore still hides a type error: turn on typescript/ban-ts-comment:\n${tail(run)}`)
  })

  test('a disable comment that disables nothing fails the check', () => {
    const run = checkWith(`export function minutes(n: number): number {
  // oxlint-disable-next-line no-debugger
  return n
}
`)
    signal(run.code !== 0 && /Unused (oxlint|eslint)-disable directive/.test(run.output), `an old disable comment, left behind after the code changed, passes: set reportUnusedDisableDirectives to 'error' in lint.options:\n${tail(run)}`)
  })
})
