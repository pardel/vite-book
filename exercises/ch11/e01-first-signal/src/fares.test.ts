import { describe, expect, test } from 'vitest'
import { singleFare } from './fares'

describe('singleFare', () => {
  test('Larkspur Quay to Brackenbridge Junction is £4.44', () => {
    expect(singleFare('LKQ', 'BBJ')).toBe(444)
  })

  test.todo('costs the same in either direction')
  test.todo('halves the fare for a child, rounded down to 10p')
  test.todo('never charges less than £1.50')
  test.todo('throws a RangeError for a station code it does not know')
})
