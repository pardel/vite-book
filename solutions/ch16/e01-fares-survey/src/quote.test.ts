import { describe, expect, test } from 'vitest'
import { quote } from './quote'

describe('quote', () => {
  test('an adult single in the peak', () => {
    expect(quote({ miles: 3.5, peak: true })).toBe(192)
  })

  test('refuses a journey of no distance', () => {
    expect(() => quote({ miles: 0, peak: true })).toThrow(RangeError)
    expect(() => quote({ miles: -2, peak: false })).toThrow(RangeError)
  })

  test('off-peak is 20% less, to the nearest penny', () => {
    // 120 + 18 * 4 = 192; 192 * 0.8 = 153.6
    expect(quote({ miles: 3.5, peak: false })).toBe(154)
  })

  test('a child pays half, rounded down to 10p', () => {
    // 120 + 18 * 18 = 444; half is 222
    expect(quote({ miles: 17.75, peak: true, child: true })).toBe(220)
  })

  test('a child never pays less than 150', () => {
    expect(quote({ miles: 1, peak: true, child: true })).toBe(150)
  })

  test('a senior railcard takes a third off off-peak', () => {
    // 444 * 0.8 = 355.2, so 355; two thirds is 236.67
    expect(quote({ miles: 17.75, peak: false, railcard: 'senior' })).toBe(236)
  })

  test('a senior railcard does nothing in the peak', () => {
    expect(quote({ miles: 17.75, peak: true, railcard: 'senior' })).toBe(444)
  })

  test('a return is 1.8 singles, rounded up to 10p', () => {
    // 120 + 18 * 3 = 174; 174 * 1.8 = 313.2, up to 320
    expect(quote({ miles: 3, peak: true, return: true })).toBe(320)
  })
})
