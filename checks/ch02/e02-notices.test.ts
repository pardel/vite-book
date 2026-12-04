import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source, withoutComments } from '../support/rail'
import { loadNotices } from '../../exercises/ch02/e02-notices/src/notices'

const dir = exercise('ch02/e02-notices')

describe('2.2 Notices', () => {
  test('every notice is loaded, newest first', () => {
    const notices = loadNotices()
    expect(notices.map((n) => n.date)).toEqual(['2027-02-21', '2027-02-02', '2027-01-18'])
  })

  test('each notice has its title and body', () => {
    const [latest] = loadNotices()
    expect(latest.title, 'the title, without the "# "').toBe('The first timetable is published')
    expect(latest.body, 'the body, trimmed').toBe(
      'Trains will run every ninety minutes from Larkspur Quay to Brackenbridge Junction, with the first departure at 07:15.',
    )
  })

  test('the files are found by import.meta.glob, not listed by hand', () => {
    const code = withoutComments(source(dir, 'src/notices.ts'))
    signal(code.includes('import.meta.glob'), 'use import.meta.glob to find the notices')
    signal(!/volunteers-wanted|engineering-works|timetable-published/.test(code), 'do not name the files: a new notice should appear without a code change')
    signal(!/node:fs|from ['"]fs['"]/.test(code), 'the page runs in a browser, which cannot read files from disk')
  })

  test('the build bundles the notices into the page', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    signal(out.js().includes('Engineering works at Saltmarsh Halt'), 'the notices should be in the bundled JavaScript')
  })
})
