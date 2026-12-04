import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch21/e02-porter-two-vitests')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'two-vitests')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

// The Vitest that Vite+ brings with it.
const bundled: string = createRequire(import.meta.url)('vite-plus/package.json').dependencies.vitest

describe('21.2 Two copies of Vitest', () => {
  test('the project installs no Vitest of its own', () => {
    const pkg = json(dir, 'package.json')
    const deps: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies }
    signal(!('vitest' in deps), `package.json installs vitest ${deps.vitest}, a second copy next to the ${bundled} that vite-plus brings`)
    for (const [name, version] of Object.entries(deps)) {
      if (!name.startsWith('@vitest/')) continue
      signal(version === bundled, `${name} is ${version}, but vp test runs Vitest ${bundled}: a coverage provider must match it exactly`)
    }
  })

  test('the scripts run the same Vitest as vp test', () => {
    const scripts: Record<string, string> = json(dir, 'package.json').scripts ?? {}
    for (const [name, command] of Object.entries(scripts)) {
      signal(!/(^|&&\s*|npx\s+)vitest\b/.test(command), `the ${name} script runs the vitest command, which is not the Vitest that vp test runs: use vp test`)
    }
    signal(scripts.test?.trim() === 'vp test', 'the test script, which CI runs as npm test, should be "vp test"')
    signal(/^vp test\b.*--coverage/.test(scripts.coverage ?? ''), 'the coverage script should run vp test --coverage')
  })

  test("the tests import from 'vite-plus/test'", () => {
    const specs = readdirSync(join(dir, 'src')).filter((f) => f.endsWith('.spec.ts'))
    for (const spec of specs) {
      const code = readFileSync(join(dir, 'src', spec), 'utf8')
      signal(!/from\s+['"]vitest['"]/.test(code), `src/${spec} imports from 'vitest': in a Vite+ project, import from 'vite-plus/test'`)
    }
  })

  test('vp check passes', () => {
    const run = vp(copy(), ['check'])
    signal(run.code === 0, `vp check fails:\n${tail(run, 16)}`)
  })

  test('npm test and vp test --coverage both run the bundled Vitest, and pass', () => {
    const c = copy()
    const script = vp(c, ['run', 'test'])
    signal(script.code === 0, `the test script fails:\n${tail(script)}`)
    signal(script.output.includes(`v${bundled}`), `the test script does not run Vitest ${bundled}:\n${tail(script)}`)
    const coverage = vp(c, ['run', 'coverage'])
    signal(coverage.code === 0, `the coverage script fails:\n${tail(coverage)}`)
    signal(/fares\.ts\s*\|\s*100/.test(coverage.output), `the coverage report does not show fares.ts:\n${tail(coverage, 16)}`)
  })
})
