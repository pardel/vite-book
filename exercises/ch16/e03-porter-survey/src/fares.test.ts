import { expect, test } from 'vitest'
import { singleFare } from './fares'

test('Finsbury Park to Alexandra Palace', () => {
  expect(singleFare('FPK', 'APL')).toBe(444)
})

test('a child pays half, rounded down to 10p', () => {
  expect(singleFare('FPK', 'APL', { child: true })).toBe(220)
})

test('a child never pays less than 150', () => {
  expect(singleFare('FPK', 'SGR', { child: true })).toBe(150)
})

test('an unknown station is a RangeError', () => {
  expect(() => singleFare('FPK', 'XYZ')).toThrow(RangeError)
  expect(() => singleFare('XYZ', 'FPK')).toThrow(RangeError)
})
