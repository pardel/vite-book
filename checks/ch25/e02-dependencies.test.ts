import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'
import { useLibrary } from '../support/stock'

const dir = exercise('ch25/e02-dependencies')
const c = controlCopy(dir, 'dependencies')
afterAll(() => clean(c))

describe('25.2 Dependencies', () => {
  test('date-fns is something the library needs, not something it was built with', () => {
    const pkg = json(dir, 'package.json')
    const needed = { ...pkg.dependencies, ...pkg.peerDependencies }
    signal('date-fns' in needed, 'date-fns is only a devDependency: nothing tells the users of the library to install it, so vp pack copies it into dist/')
  })

  test('the built library imports date-fns instead of containing it', () => {
    const run = vp(c, ['pack'])
    signal(run.code === 0, `vp pack failed:\n${tail(run)}`)
    const code = readFileSync(join(c, 'dist/index.mjs'), 'utf8')
    signal(/from\s*["']date-fns["']/.test(code), 'dist/index.mjs does not import date-fns')
    signal(code.length < 4000, `dist/index.mjs is ${(code.length / 1000).toFixed(1)} kB: it still has a copy of date-fns in it`)
  })

  test('it works for a project that has date-fns', () => {
    const used = useLibrary(
      c,
      "import { departureText } from '@northern-heights/departures'\nconsole.log(departureText(new Date(2026, 11, 4, 9, 12), 4))\n",
      'import',
    )
    signal(used.code === 0 && used.output === '09:12, 4 min late: expected 09:16', `the library did not work:\n${used.output}`)
  })
})
