import { describe, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch30/e02-heaviest-wagon')

describe('30.2 The heaviest wagon', () => {
  test('vite build --mode analyze writes a bundle report', async () => {
    const out = await buildExercise(dir, { mode: 'analyze' })
    signal(!out.error, `the build failed: ${out.error}`)
    const report = out.names(/analyze-data\.(md|json)$/)
    signal(report.length === 1, "vite build --mode analyze did not write analyze-data.md: add bundleAnalyzerPlugin from 'rolldown/experimental' to build.rolldownOptions.plugins")
  })

  test('an ordinary build publishes no report', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error}`)
    signal(out.names(/analyze-data/).length === 0, 'an ordinary vite build writes the bundle report into dist/, so it would be published: add the plugin only in analyze mode')
  })

  test("the home page's script is small, and the map still has its data", async () => {
    const out = await buildExercise(dir)
    const html = out.file('index.html')
    const entry = html.match(/<script type="module" crossorigin src="\/([^"]+)"/)?.[1] ?? ''
    const size = out.file(entry).length
    signal(size > 0, 'cannot find the home page script in dist/index.html')
    signal(size < 10_000, `the home page's script is ${(size / 1000).toFixed(0)} kB: something only the map needs is in it`)
    signal(out.js().includes('Northern Heights Line, surveyed 1953'), 'the surveyed track is not in the build at all: the map still needs it, when it is opened')
  })
})
