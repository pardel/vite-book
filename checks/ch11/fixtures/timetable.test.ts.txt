import { expect, test } from 'vitest'
import { heading, stationName } from './timetable'

test('the heading names the edition', () => {
  expect(heading()).toBe('Northern Heights Line timetable, Spring 2027 edition')
})

test('station codes have names', () => {
  expect(stationName('CRE')).toBe('Crouch End')
})
