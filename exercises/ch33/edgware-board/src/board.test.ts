import { describe, expect, test } from 'vitest'
import { nextDepartures, sortDepartures, statusOf } from './board'

const trains = [
  { time: '14:30', to: 'Finsbury Park', platform: 1 },
  { time: '13:55', to: 'Stroud Green', platform: 2 },
  { time: '15:10', to: 'Crouch End', platform: 1 },
]

describe('statusOf', () => {
  test('a train with no delay is on time', () => {
    expect(statusOf({ time: '14:30', to: 'Finsbury Park', platform: 1 })).toBe('On time')
  })

  test('a late train shows its delay', () => {
    expect(statusOf({ time: '14:30', to: 'Finsbury Park', platform: 1, late: 7 })).toBe("Delayed 7'")
  })

  test('a cancelled train says so, even if it was late', () => {
    expect(statusOf({ time: '14:30', to: 'Finsbury Park', platform: 1, late: 7, cancelled: true })).toBe('Cancelled')
  })
})

describe('sortDepartures', () => {
  test('puts the earliest first', () => {
    expect(sortDepartures(trains).map((t) => t.time)).toEqual(['13:55', '14:30', '15:10'])
  })

  test('does not change the list it is given', () => {
    const copy = [...trains]
    sortDepartures(trains)
    expect(trains).toEqual(copy)
  })
})

describe('nextDepartures', () => {
  test('keeps only as many as asked for', () => {
    expect(nextDepartures(trains, 2)).toHaveLength(2)
  })
})
