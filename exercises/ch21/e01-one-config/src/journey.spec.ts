import { describe, expect, test } from 'vitest'
import { duration, longestChange, type Leg } from './journey'

const legs: Leg[] = [
  { from: 'FPK', to: 'APL', departs: '09:12', arrives: '09:31' },
  { from: 'APL', to: 'SGR', departs: '09:45', arrives: '10:20' },
]

describe('a journey', () => {
  test('takes from the first departure to the last arrival', () => {
    expect(duration(legs)).toBe(68)
  })

  test('has a longest change', () => {
    expect(longestChange(legs)).toBe(14)
  })
})
