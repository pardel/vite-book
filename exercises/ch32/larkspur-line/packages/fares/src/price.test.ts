import { describe, expect, test } from 'vite-plus/test'
import { priceFor } from './price'

describe('priceFor', () => {
  test('an adult single across two zones', () => {
    expect(priceFor('LKQ', 'GWC')).toBe(360)
  })

  test('a child pays half', () => {
    expect(priceFor('LKQ', 'GWC', { age: 8 })).toBe(180)
  })

  test('a 16-year-old', () => {
    expect(priceFor('LKQ', 'GWC', { age: 16 })).toBe(180)
  })

  test('a senior railcard takes a third off', () => {
    expect(priceFor('LKQ', 'GWC', { age: 67, railcard: 'senior' })).toBe(240)
  })

  test("a railcard does not reduce a child's fare", () => {
    expect(priceFor('LKQ', 'GWC', { age: 12, railcard: 'young-person' })).toBe(180)
  })
})
