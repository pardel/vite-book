import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'

const dir = exercise('ch03/e02-crest')

describe('3.2 The crest', () => {
  test('the crest is a file of its own, with a hash in its name', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const [crest] = out.names(/^assets\/crest-[\w-]+\.svg$/)
    signal(crest, 'the build has no assets/crest-[hash].svg: is the crest imported?')
    signal(out.js().includes(`/${crest}`), `the page should point at /${crest}`)
  })

  test('the lamp is small enough to travel inside the stylesheet', async () => {
    const out = await buildExercise(dir)
    signal(out.css().includes('data:image/svg+xml'), 'the built CSS has no inlined lamp: is url() pointing at the file?')
    expect(out.names(/lamp/), 'the lamp is under 4 KB, so it should be inlined, not a separate file').toEqual([])
  })

  test('the paths are written relative to the source file', () => {
    const code = withoutComments(source(dir, 'src/main.ts'))
    signal(!/['"`]\/(src|assets)\//.test(code), 'main.ts should import the crest, not spell out a URL for it')
  })
})
