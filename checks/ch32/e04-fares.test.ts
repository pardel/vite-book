import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, test } from 'vitest'
import { put, tail, vp } from '../support/control'
import { lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

/** The fares library with a given rule for children, to try your tests against. */
const fares = (child: string) => `import { zoneOf } from './zones'

export type Railcard = 'senior' | 'young-person' | 'two-together'

export interface Passenger {
  age: number
  railcard?: Railcard
}

const DISCOUNT: Record<Railcard, number> = { senior: 1 / 3, 'young-person': 1 / 3, 'two-together': 1 / 3 }

export function priceFor(from: string, to: string, passenger: Passenger = { age: 30 }): number {
  const adult = 180 + 90 * Math.abs(zoneOf(from) - zoneOf(to))
  if (${child}) return Math.round(adult / 2)
  if (passenger.railcard) return Math.round(adult * (1 - DISCOUNT[passenger.railcard]))
  return adult
}
`

/** Call the built library's priceFor, as another package would. */
function price(copy: string, passenger: object): number {
  const url = pathToFileURL(join(copy, 'packages', 'fares', 'dist', 'index.mjs')).href
  const code = `const { priceFor } = await import(${JSON.stringify(url)}); console.log(priceFor('FPK', 'CRE', ${JSON.stringify(passenger)}))`
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' })
  return Number(run.stdout.trim())
}

describe('32.4 Fares', () => {
  test('children under 16 pay half, and 16-year-olds the adult fare', () => {
    const copy = lineCopy(dir, 'fares')
    try {
      signal(price(copy, { age: 15 }) === 180, `a 15-year-old pays ${price(copy, { age: 15 })}p from FPK to CRE, not the child fare of 180p`)
      signal(price(copy, { age: 16 }) === 360, `a 16-year-old pays ${price(copy, { age: 16 })}p from FPK to CRE: the comment says under 16, so it is the adult fare, 360p`)
      signal(price(copy, { age: 67, railcard: 'senior' }) === 240, 'a senior railcard no longer takes a third off')
    } finally {
      clean(copy)
    }
  })

  test("the library's tests pass", () => {
    const copy = lineCopy(dir, 'fares')
    try {
      const run = vp(join(copy, 'packages', 'fares'), ['test'])
      signal(run.code === 0, `the fares tests fail:\n${tail(run)}`)
    } finally {
      clean(copy)
    }
  })

  for (const [rule, mistake] of [
    ['passenger.age <= 16', '16-year-olds pay half'],
    ['passenger.age < 15', '15-year-olds pay the adult fare'],
  ]) {
    test(`a test fails if ${mistake}`, () => {
      const copy = lineCopy(dir, 'fares')
      try {
        put(copy, 'packages/fares/src/price.ts', fares(rule))
        const run = vp(join(copy, 'packages', 'fares'), ['test'])
        signal(run.code !== 0, `with \`if (${rule})\`, ${mistake}, and every test still passes. Test the rule at both ends of "under 16"`)
      } finally {
        clean(copy)
      }
    })
  }
})
