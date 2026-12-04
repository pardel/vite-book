import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, test } from 'vitest'
import { REPO, buildExercise, clean, exercise, signal } from '../support/rail'

const dir = exercise('ch01/e03-yard-moves')

function builtScript(): string {
  const html = readFileSync(join(dir, 'dist/index.html'), 'utf8')
  const src = html.match(/src="\/(assets\/[^"]+\.js)"/)?.[1]
  return src ? readFileSync(join(dir, 'dist', src), 'utf8') : ''
}

describe('1.3 The yard moves', () => {
  beforeEach(() => {
    clean(join(dir, 'dist'))
    clean(join(dir, 'site/dist'))
  })

  test('run from the exercise folder, the build goes to dist/', async () => {
    const out = await buildExercise(dir, { write: true })
    expect(out.error, 'the build should succeed (is the root set to site/?)').toBeUndefined()
    expect(existsSync(join(dir, 'site/dist')), 'nothing should be written to site/dist/').toBe(false)
    expect(existsSync(join(dir, 'dist/index.html')), 'dist/index.html next to vite.config.ts').toBe(true)
    signal(builtScript().includes('Volunteer rota loaded'), 'the built page should load the rota script')
  })

  test('the build prints no warnings', async () => {
    const out = await buildExercise(dir, { write: true })
    expect(out.warnings, 'Vite printed these warnings').toEqual([])
  })

  test('run from the repository root, the build is the same', async () => {
    const out = await buildExercise(dir, { write: true, cwd: REPO })
    expect(out.error, 'the build failed when run from the repository root').toBeUndefined()
    expect(existsSync(join(dir, 'dist/index.html')), 'dist/index.html next to vite.config.ts').toBe(true)
    expect(readdirSync(join(dir, 'dist/assets')).length, 'dist/assets/ should hold the script').toBeGreaterThan(0)
  })
})
