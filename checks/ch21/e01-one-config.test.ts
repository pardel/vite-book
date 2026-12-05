import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { clean, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch21/e01-one-config')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'one-config')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

describe('21.1 One config', () => {
  test('vite.config.ts is the only configuration file', () => {
    signal(!existsSync(join(dir, 'vitest.config.ts')), 'vitest.config.ts is still there: move its settings into vite.config.ts and delete it')
    signal(!existsSync(join(dir, '.prettierrc')), '.prettierrc is still there: move its settings into an fmt block and delete it')
    const config = withoutComments(source(dir, 'vite.config.ts'))
    signal(/from\s+['"]vite-plus['"]/.test(config), "vite.config.ts should import defineConfig from 'vite-plus', which knows the test, fmt and lint blocks")
  })

  test('vp test runs every test, with the page set up', () => {
    const run = vp(copy(), ['test'])
    signal(run.code === 0, `vp test failed:\n${tail(run, 20)}`)
    signal(/Test Files\s+2 passed/.test(run.output), `vp test should run both .spec.ts files:\n${tail(run)}`)
  })

  test('vp fmt agrees with the code as the team writes it', () => {
    const run = vp(copy(), ['fmt', '--check'])
    signal(
      run.code === 0,
      `vp fmt --check wants to reformat files, so its settings are not the team's (no semicolons, single quotes, 100 columns):\n${tail(run)}`,
    )
  })

  test('the app still builds for /journeys/', () => {
    const c = copy()
    const run = vp(c, ['build'])
    signal(run.code === 0, `vp build failed:\n${tail(run)}`)
    const html = readFileSync(join(c, 'dist/index.html'), 'utf8')
    signal(html.includes('/journeys/assets/'), 'the built page does not load its script from /journeys/: keep base in the config')
  })

  test("package.json's scripts use vp", () => {
    const scripts: Record<string, string> = json(dir, 'package.json').scripts ?? {}
    for (const [name, command] of Object.entries(scripts)) {
      signal(!/\b(vitest|prettier)\b/.test(command), `the ${name} script still runs ${command}: Vite+ has a vp command for it`)
      signal(!/(^|&&\s*)vite(\s|$)/.test(command), `the ${name} script runs vite directly: use vp`)
    }
    for (const [name, command] of [['dev', 'vp dev'], ['build', 'vp build'], ['test', 'vp test']]) {
      signal(scripts[name]?.trim() === command, `the ${name} script should be "${command}"`)
    }
  })
})
