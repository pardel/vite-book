import { describe, expect, test } from 'vite-plus/test'
import { priceFor } from './price'

// Expected values come from the rules in price.ts's comment, worked out by
// hand: LKQ is in zone 1 and GWC in zone 3, so an adult pays 180 + 2 × 90.
describe('priceFor', () => {
  test('an adult single across two zones', () => {
    expect(priceFor('LKQ', 'GWC')).toBe(360)
  })

  test('a child pays half', () => {
    expect(priceFor('LKQ', 'GWC', { age: 8 })).toBe(180)
  })

  // "Under 16" has two ends: the last child's birthday, and the first adult's.
  test('a 15-year-old is still a child', () => {
    expect(priceFor('LKQ', 'GWC', { age: 15 })).toBe(180)
  })

  test('a 16-year-old pays the adult fare', () => {
    expect(priceFor('LKQ', 'GWC', { age: 16 })).toBe(360)
  })

  test('a senior railcard takes a third off', () => {
    expect(priceFor('LKQ', 'GWC', { age: 67, railcard: 'senior' })).toBe(240)
  })

  test("a railcard does not reduce a child's fare", () => {
    expect(priceFor('LKQ', 'GWC', { age: 12, railcard: 'young-person' })).toBe(180)
  })
})
