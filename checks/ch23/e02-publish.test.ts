import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch23/e02-publish')
const c = controlCopy(dir, 'publish')
afterAll(() => clean(c))

const published = () => (existsSync(join(c, 'published.log')) ? readFileSync(join(c, 'published.log'), 'utf8').trim().split('\n') : [])

describe('23.2 Publish', () => {
  test('the first vp run publish builds and publishes', () => {
    const run = vp(c, ['run', 'publish'])
    signal(run.code === 0, `vp run publish failed:\n${tail(run)}`)
    signal(published().length === 1, 'published.log should have one line after one publish')
  })

  test('the second vp run publish publishes again', () => {
    const run = vp(c, ['run', 'publish'])
    signal(run.code === 0, `the second vp run publish failed:\n${tail(run)}`)
    signal(
      published().length === 2,
      `published.log has ${published().length} line(s) after two publishes. The second run replayed publish from the cache: it printed what it printed last time, and put back the log as it was, without publishing anything`,
    )
    signal(!/publish\.mjs ◉ cache hit/.test(run.output), 'publish was replayed from the cache')
  })

  test('the timetable and the site still come from the cache', () => {
    const run = vp(c, ['run', 'publish'])
    signal(/\$ node scripts\/timetable\.mjs ◉ cache hit/.test(run.output), `the timetable task should still be cached:\n${tail(run)}`)
    signal(/\$ vp build ◉ cache hit/.test(run.output), `the site task should still be cached:\n${tail(run)}`)
    signal(published().length === 3, 'published.log should have three lines after three publishes')
  })
})
