import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withHotRunner } from '../support/rail'

const dir = exercise('ch19/e02-order-of-working')
const SUMMER = {
  edition: '2027.2',
  departures: [
    { time: '07:15', to: 'BBJ' },
    { time: '10:15', to: 'BBJ' },
    { time: '13:30', to: 'LKQ' },
  ],
}

describe('19.2 Order of working', () => {
  test('the site builds, with the summer timetable in it', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error?.split('\n').slice(0, 4).join(' ')}`)
    signal(result.js().includes('2027.2') && result.js().includes('13:30'), 'the built page does not have the summer timetable in it')
  })

  test('the dev server reads summer.json, comments and all', async () => {
    const mod = await withHotRunner(dir, async (hot) => {
      try {
        return await hot.load<{ default: unknown }>('/src/timetables/summer.json')
      } catch (error) {
        return { error: String((error as Error).message).split('\n')[0] }
      }
    })
    signal(!('error' in mod), `importing summer.json failed: ${'error' in mod ? mod.error : ''}`)
    expect((mod as { default: unknown }).default, 'summer.json').toEqual(SUMMER)
  })
})
