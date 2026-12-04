import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal } from '../support/rail'

const dir = exercise('ch10/station-website')

describe('10.1 Notices', () => {
  test("this edition's notices are in the built site", async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(
      js.includes('Opening day: Saturday 3 April') && js.includes('The first timetable is published'),
      'the notices for the spring-2027 edition are not in the bundle, so the notices page says "No notices."',
    )
  })
})
