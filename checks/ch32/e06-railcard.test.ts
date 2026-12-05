import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'vitest'
import { tail, vp } from '../support/control'
import { lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

describe('32.6 The senior fare', () => {
  test('no comment in the site tells the type checker not to look', () => {
    const src = join(dir, 'apps', 'site', 'src')
    const told = readdirSync(src)
      .filter((f) => f.endsWith('.ts'))
      .filter((f) => /@ts-(expect-error|ignore|nocheck)/.test(readFileSync(join(src, f), 'utf8')))
    signal(told.length === 0, `${told.join(', ')} still tells TypeScript not to check a line`)
  })

  test('the fare panel type-checks against the fares library as built', () => {
    const copy = lineCopy(dir, 'railcard')
    try {
      const run = vp(copy, ['lint', '--type-aware', '--type-check', 'apps/site/src/fare-panel.ts'])
      signal(run.code === 0, `apps/site/src/fare-panel.ts does not type-check:\n${tail(run, 14)}`)
    } finally {
      clean(copy)
    }
  })
})
