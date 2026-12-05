import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch03/e03-poster-link')

describe('3.3 The poster link', () => {
  test('the built page loads its script from /northern-heights/', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const src = out.file('index.html').match(/<script type="module"[^>]*src="([^"]+)"/)?.[1] ?? ''
    expect(src, 'the script URL in dist/index.html').toMatch(/^\/northern-heights\/assets\//)
  })

  test('the timetable is served from public/, under its own name', async () => {
    signal(existsSync(join(dir, 'public/timetable.pdf')), 'public/timetable.pdf does not exist')
    const out = await buildExercise(dir)
    expect(out.names(/\.pdf$/), 'an imported PDF is renamed with a hash, which would break the posters').toEqual([])
    signal(!out.js().includes('data:application/pdf'), 'the PDF has been inlined into the JavaScript as a data: URL')
  })

  test('the link points at /northern-heights/timetable.pdf', async () => {
    const out = await buildExercise(dir)
    signal(out.js().includes('/northern-heights/timetable.pdf'), 'the bundle does not contain /northern-heights/timetable.pdf')
  })

  test('main.ts takes the base from Vite, not from a hard-coded string', () => {
    const code = withoutComments(source(dir, 'src/main.ts'))
    signal(!code.includes('northern-heights/'), 'main.ts spells out /northern-heights/: if the base ever changes, this link will not')
    signal(code.includes('import.meta.env.BASE_URL'), 'use import.meta.env.BASE_URL to build the link')
  })
})
