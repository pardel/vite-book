import { expect, test } from 'vitest'
import { singleFare } from './fares'

test('Larkspur Quay to Brackenbridge Junction', () => {
  expect(singleFare('LKQ', 'BBJ')).toBe(444)
})

test('a child pays half, rounded down to 10p', () => {
  expect(singleFare('LKQ', 'BBJ', { child: true })).toBe(220)
})
