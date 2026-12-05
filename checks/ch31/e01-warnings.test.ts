import { mkdirSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveConfig } from 'vite'
import { describe, test } from 'vitest'
import { REPO, clean, exercise, signal } from '../support/rail'
import { viteCli } from '../support/station'

const dir = exercise('ch31/e01-warnings')

describe('31.1 Read the warnings', () => {
  test('Vite 8 builds the widget without a single warning', () => {
    mkdirSync(join(REPO, '.signal', 'runs'), { recursive: true })
    const out = mkdtempSync(join(REPO, '.signal', 'runs', 'widget-'))
    try {
      const run = viteCli(dir, ['build', '--outDir', out, '--emptyOutDir'])
      signal(run.code === 0, `the build failed:\n${run.output.trim().split('\n').slice(-8).join('\n')}`)
      const warnings = [...new Set(run.output.split('\n').filter((line) => /deprecated|removed|instead|no longer/i.test(line)))]
      signal(warnings.length === 0, `the build still warns:\n${warnings.join('\n')}`)
      const js = readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(out, 'assets', f), 'utf8')).join('\n')
      signal(!js.includes('relList'), 'the script includes the modulepreload polyfill, which the widget turned off')
    } finally {
      clean(out)
    }
  })

  test('the widget is configured as it was: no "browser" builds, `global` defined for old dependencies, no polyfill', async () => {
    const config = await resolveConfig({ root: dir, configFile: join(dir, 'vite.config.ts'), logLevel: 'silent' }, 'build')
    const fields = config.resolve.mainFields
    signal(!fields.includes('browser'), `resolve.mainFields is ${JSON.stringify(fields)}: it still includes 'browser', which browserField: false turned off`)
    signal(fields.includes('module'), `resolve.mainFields is ${JSON.stringify(fields)}: packages' "module" builds are no longer used. Keep the rest of Vite's default list`)
    const define = (config.optimizeDeps.rolldownOptions as { transform?: { define?: Record<string, string> } } | undefined)?.transform?.define
    signal(define?.global === 'globalThis', 'dependencies are no longer pre-bundled with `global` defined as globalThis: move the define, do not drop it')
    signal(config.build.modulePreload !== false && config.build.modulePreload.polyfill === false, 'the modulepreload polyfill is back on: the widget turned it off')
  })
})
