import { describe, expect, test } from 'vite-plus/test'
import { fare } from './fares'

describe('fares', () => {
  test('a short single costs the minimum', () => {
    expect(fare(1, 'single')).toBe(150)
  })

  test('a return is 1.8 singles', () => {
    expect(fare(4, 'return')).toBe(504)
  })

  test('a railcard takes off a third', () => {
    expect(fare(6, 'single', true)).toBe(280)
  })

  test('a rover is the same price however far you go', () => {
    expect(fare(1, 'rover')).toBe(fare(9, 'rover'))
  })
})
