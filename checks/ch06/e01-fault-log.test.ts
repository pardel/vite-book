import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch06/e01-fault-log')

describe('6.1 The fault log', () => {
  test('every JavaScript file has a source map', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const scripts = out.names(/\.js$/)
    signal(scripts.length > 0, 'the build has no JavaScript')
    const missing = scripts.filter((name) => !out.files.has(`${name}.map`))
    expect(missing, 'these files have no .map beside them').toEqual([])
  })

  test('the maps can turn a minified stack trace back into platforms.ts', async () => {
    const out = await buildExercise(dir)
    const maps = out.names(/\.map$/).map((name) => JSON.parse(out.file(name)) as { sources: string[] })
    signal(
      maps.some((map) => map.sources.some((source) => source.endsWith('src/platforms.ts'))),
      'no source map mentions src/platforms.ts',
    )
  })

  test('the published JavaScript does not point browsers at the maps', async () => {
    const out = await buildExercise(dir)
    const pointing = out.names(/\.js$/).filter((name) => out.file(name).includes('sourceMappingURL'))
    expect(pointing, 'these files end with a sourceMappingURL comment, so any browser can fetch your source').toEqual([])
  })
})
