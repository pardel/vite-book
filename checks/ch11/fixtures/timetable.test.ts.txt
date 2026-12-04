import { expect, test } from 'vitest'
import { heading, stationName } from './timetable'

test('the heading names the edition', () => {
  expect(heading()).toBe('Larkspur Line timetable, Spring 2027 edition')
})

test('station codes have names', () => {
  expect(stationName('GWC')).toBe('Gullwing Cove')
})
