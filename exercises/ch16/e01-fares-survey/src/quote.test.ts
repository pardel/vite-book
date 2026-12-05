import { describe, expect, test } from 'vitest'
import { quote } from './quote'

describe('quote', () => {
  test('an adult single in the peak', () => {
    expect(quote({ miles: 3.5, peak: true })).toBe(192)
  })
})
