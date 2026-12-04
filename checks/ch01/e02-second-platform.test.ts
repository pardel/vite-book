import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch01/e02-second-platform')

describe('1.2 Second platform', () => {
  test('the build contains both pages', async () => {
    const out = await buildExercise(dir)
    expect(out.error, 'the build should succeed').toBeUndefined()
    expect(out.names(/\.html$/).sort(), 'HTML files in the build output').toEqual(['index.html', 'timetable.html'])
  })

  test("each page loads its own bundled script", async () => {
    const out = await buildExercise(dir)
    const script = (html: string) => html.match(/<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"/)?.[1] ?? ''
    const front = script(out.file('index.html'))
    const timetable = script(out.file('timetable.html'))
    signal(timetable, 'timetable.html should load a script from assets/')
    signal(out.file(timetable).includes('Weekday timetable ready'), "timetable.html's script should be the one that builds the table")
    signal(out.file(front).includes('Welcome aboard'), "index.html's script should be the front page's")
  })
})
