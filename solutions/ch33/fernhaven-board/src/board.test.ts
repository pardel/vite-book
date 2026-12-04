import { describe, expect, test } from 'vitest'
import { nextDepartures, sortDepartures, statusOf } from './board'

const trains = [
  { time: '14:30', to: 'Larkspur Quay', platform: 1 },
  { time: '13:55', to: 'Saltmarsh', platform: 2 },
  { time: '15:10', to: 'Gullwing Cove', platform: 1 },
]

describe('statusOf', () => {
  test('a train with no delay is on time', () => {
    expect(statusOf({ time: '14:30', to: 'Larkspur Quay', platform: 1 })).toBe('On time')
  })

  test('a late train shows its delay', () => {
    expect(statusOf({ time: '14:30', to: 'Larkspur Quay', platform: 1, late: 7 })).toBe("Delayed 7'")
  })

  test('a cancelled train says so, even if it was late', () => {
    expect(statusOf({ time: '14:30', to: 'Larkspur Quay', platform: 1, late: 7, cancelled: true })).toBe('Cancelled')
  })
})

describe('sortDepartures', () => {
  test('puts the earliest first', () => {
    expect(sortDepartures(trains).map((t) => t.time)).toEqual(['13:55', '14:30', '15:10'])
  })

  // Fernhaven's report: at nine in the morning, the 10:15 was shown above
  // the 9:05. The feed's hours have no leading zero, and "1" sorts before "9".
  test("puts a train before ten o'clock above one after it", () => {
    const morning = [
      { time: '10:15', to: 'Larkspur Quay', platform: 1 },
      { time: '9:40', to: 'Gullwing Cove', platform: 2 },
      { time: '9:05', to: 'Saltmarsh', platform: 1 },
    ]
    expect(sortDepartures(morning).map((t) => t.time)).toEqual(['9:05', '9:40', '10:15'])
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
