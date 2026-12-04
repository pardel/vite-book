import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch01/e04-porter-blank-page')

describe("1.4 PORTER's patch: the blank page", () => {
  test('the build prints no warnings', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    expect(out.warnings, 'Vite printed these warnings while building').toEqual([])
  })

  test('the built page loads a bundled script', async () => {
    const out = await buildExercise(dir)
    const html = out.file('index.html')
    signal(!html.includes('/src/main.ts'), 'dist/index.html still points at /src/main.ts, which does not exist in a build')
    const src = html.match(/<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"/)?.[1] ?? ''
    signal(src, 'dist/index.html should load a script from assets/')
    signal(out.file(src).includes('reopening'), 'the bundled script should contain the page')
  })
})
