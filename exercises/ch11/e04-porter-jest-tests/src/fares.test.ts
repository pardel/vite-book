import { describe, expect, test } from 'vitest'
import { singleFare } from './fares'

describe('singleFare', () => {
  test('Larkspur Quay to Brackenbridge Junction is £4.44', () => {
    expect(singleFare('LKQ', 'BBJ')).toBe(444)
  })

  test('costs the same in either direction', () => {
    expect(singleFare('BBJ', 'LKQ')).toBe(444)
    expect(singleFare('ULK', 'SMH')).toBe(singleFare('SMH', 'ULK'))
  })

  test('halves the fare for a child, rounded down to 10p', () => {
    // 444 / 2 is 222, which rounds down to 220.
    expect(singleFare('LKQ', 'BBJ', { child: true })).toBe(220)
  })

  test('never charges less than £1.50', () => {
    // Four miles is 192p; half of that is 96p, rounded down to 90p.
    expect(singleFare('LKQ', 'SMH', { child: true })).toBe(150)
  })

  test('throws a RangeError for a station code it does not know', () => {
    expect(() => singleFare('LKQ', 'XYZ')).toThrow(RangeError)
    expect(() => singleFare('XYZ', 'LKQ')).toThrow(RangeError)
  })
})
