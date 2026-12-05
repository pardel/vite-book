import { describe, expect, test } from 'vitest'
import { minutesToWait, nextDeparture } from './departures'

const FROM_LARKSPUR_QUAY = ['7:15', '8:45', '10:15', '11:45', '13:15', '14:45', '16:15', '17:45']

describe('nextDeparture', () => {
  test('finds a train later the same hour', () => {
    expect(nextDeparture(FROM_LARKSPUR_QUAY, '8:30')).toBe('8:45')
  })

  test('a train leaving now has not left', () => {
    expect(nextDeparture(FROM_LARKSPUR_QUAY, '7:15')).toBe('7:15')
  })

  test('finds the next train across ten o’clock', () => {
    expect(nextDeparture(FROM_LARKSPUR_QUAY, '9:30')).toBe('10:15')
  })

  test('there is no train after the last one', () => {
    expect(nextDeparture(FROM_LARKSPUR_QUAY, '18:00')).toBeUndefined()
  })
})

describe('minutesToWait', () => {
  test('counts the minutes to the next train', () => {
    expect(minutesToWait(FROM_LARKSPUR_QUAY, '13:00')).toBe(15)
  })

  test('counts across the hour', () => {
    expect(minutesToWait(FROM_LARKSPUR_QUAY, '9:50')).toBe(25)
  })
})
