import { expect, test } from 'vitest'
import { singleFare } from './fares'

test('Larkspur Quay to Brackenbridge Junction', () => {
  expect(singleFare('LKQ', 'BBJ')).toBe(444)
})

test('a child pays half, rounded down to 10p', () => {
  expect(singleFare('LKQ', 'BBJ', { child: true })).toBe(220)
})

test('a child never pays less than 150', () => {
  expect(singleFare('LKQ', 'SMH', { child: true })).toBe(150)
})

test('an unknown station is a RangeError', () => {
  expect(() => singleFare('LKQ', 'XYZ')).toThrow(RangeError)
  expect(() => singleFare('XYZ', 'LKQ')).toThrow(RangeError)
})
