import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch06/e03-ticket-office')

interface Chunk {
  file: string
  css?: string[]
  isEntry?: boolean
}

describe('6.3 The ticket office', () => {
  test('the build starts from src/main.ts', async () => {
    const out = await buildExercise(dir)
    expect(out.error, 'the build failed').toBeUndefined()
    signal(!out.files.has('index.html'), 'there should be no index.html in the output: the ticket office writes its own pages')
  })

  test('there is a manifest for the ticket office server to read', async () => {
    const out = await buildExercise(dir)
    signal(out.files.has('.vite/manifest.json'), 'the build wrote no .vite/manifest.json')
  })

  test('the manifest says which files src/main.ts became', async () => {
    const out = await buildExercise(dir)
    const manifest = JSON.parse(out.file('.vite/manifest.json') || '{}') as Record<string, Chunk>
    const entry = manifest['src/main.ts']
    signal(entry, 'the manifest has no entry for src/main.ts')
    signal(entry.isEntry, 'src/main.ts should be marked as an entry')
    signal(out.files.has(entry.file) && entry.file.endsWith('.js'), `the manifest names ${entry.file}, which is not a JavaScript file in the build`)
    expect(entry.css?.length, 'stylesheets listed for src/main.ts').toBe(1)
    signal(out.files.has(entry.css![0]), `the manifest names ${entry.css![0]}, which is not in the build`)
  })
})
