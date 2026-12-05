import { expect, test } from 'vitest'
import { singleFare } from './fares'

test('Finsbury Park to Alexandra Palace', () => {
  expect(singleFare('FPK', 'APL')).toBe(444)
})

test('a child pays half, rounded down to 10p', () => {
  expect(singleFare('FPK', 'APL', { child: true })).toBe(220)
})
