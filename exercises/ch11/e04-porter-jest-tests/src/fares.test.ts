import { describe, expect, test } from 'vitest'
import { singleFare } from './fares'

describe('singleFare', () => {
  test('Finsbury Park to Alexandra Palace is £4.44', () => {
    expect(singleFare('FPK', 'APL')).toBe(444)
  })

  test('costs the same in either direction', () => {
    expect(singleFare('APL', 'FPK')).toBe(444)
    expect(singleFare('MSH', 'SGR')).toBe(singleFare('SGR', 'MSH'))
  })

  test('halves the fare for a child, rounded down to 10p', () => {
    // 444 / 2 is 222, which rounds down to 220.
    expect(singleFare('FPK', 'APL', { child: true })).toBe(220)
  })

  test('never charges less than £1.50', () => {
    // Four miles is 192p; half of that is 96p, rounded down to 90p.
    expect(singleFare('FPK', 'SGR', { child: true })).toBe(150)
  })

  test('throws a RangeError for a station code it does not know', () => {
    expect(() => singleFare('FPK', 'XYZ')).toThrow(RangeError)
    expect(() => singleFare('XYZ', 'FPK')).toThrow(RangeError)
  })
})
