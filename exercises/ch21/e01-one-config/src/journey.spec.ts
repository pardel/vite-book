import { describe, expect, test } from 'vitest'
import { duration, longestChange, type Leg } from './journey'

const legs: Leg[] = [
  { from: 'LKQ', to: 'BBJ', departs: '09:12', arrives: '09:31' },
  { from: 'BBJ', to: 'SMH', departs: '09:45', arrives: '10:20' },
]

describe('a journey', () => {
  test('takes from the first departure to the last arrival', () => {
    expect(duration(legs)).toBe(68)
  })

  test('has a longest change', () => {
    expect(longestChange(legs)).toBe(14)
  })
})
