import { afterAll, describe, test } from 'vitest'
import { controlCopy, put, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch24/e02-ready')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'ready')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

describe('24.2 Ready on a fresh clone', () => {
  test('vp run ready passes on a fresh clone, with no dist folders', () => {
    const run = vp(copy(), ['run', 'ready'])
    signal(run.code === 0, `vp run ready fails on a fresh clone:\n${tail(run, 16)}`)
  })

  test('ready still checks the code', () => {
    const c = copy()
    put(c, 'apps/site/src/port.ts', "export const port: number = '5173'\n")
    const run = vp(c, ['run', 'ready'])
    signal(run.code !== 0 && run.output.includes('TS2322'), `ready passes with a type error in the site: it should still run vp check:\n${tail(run)}`)
  })

  test('ready still runs the tests', () => {
    const c = copy()
    put(
      c,
      'packages/fares/src/broken.spec.ts',
      "import { expect, test } from 'vite-plus/test'\nimport { priceFor } from './price'\n\ntest('a deliberately wrong price', () => {\n  expect(priceFor('FPK', 'APL')).toBe(1)\n})\n",
    )
    const run = vp(c, ['run', 'ready'])
    signal(run.code !== 0, `ready passes with a failing test in the fares library: it should still run the tests:\n${tail(run)}`)
  })
})
