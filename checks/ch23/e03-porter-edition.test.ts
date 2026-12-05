import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch23/e03-porter-edition')
const c = controlCopy(dir, 'edition')
afterAll(() => clean(c))

/** The edition the built site shows. */
function builtEdition(): string {
  const assets = join(c, 'dist/assets')
  const js = readdirSync(assets)
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(join(assets, f), 'utf8'))
    .join('\n')
  return js.match(/The (\w+) timetable/)?.[1] ?? '(none)'
}

function build(edition: string) {
  const run = vp(c, ['run', 'site'], { NORTHERN_HEIGHTS_EDITION: edition })
  signal(run.code === 0, `NORTHERN_HEIGHTS_EDITION=${edition} vp run site failed:\n${tail(run)}`)
  return run
}

describe('23.3 The winter timetable', () => {
  test('the build shows the edition CI asks for', () => {
    build('winter')
    signal(builtEdition() === 'winter', `NORTHERN_HEIGHTS_EDITION=winter vp run site built the ${builtEdition()} timetable. A cached task only sees the environment variables it declares`)
  })

  test('a new edition is a new build', () => {
    const run = build('summer')
    signal(builtEdition() === 'summer', `after the winter build, NORTHERN_HEIGHTS_EDITION=summer vp run site still shows the ${builtEdition()} timetable:\n${tail(run, 6)}`)
    signal(/cache miss: env 'NORTHERN_HEIGHTS_EDITION' changed/.test(run.output), `the cache should miss because NORTHERN_HEIGHTS_EDITION changed:\n${tail(run, 6)}`)
  })

  test('the same edition again is still a cache hit', () => {
    const run = build('summer')
    signal(/cache hit/.test(run.output), `building the same edition twice should replay the cache:\n${tail(run, 6)}`)
    signal(builtEdition() === 'summer', 'the replayed build should be the summer timetable')
  })
})
