import { describe, expect, test } from 'vitest'
import { delayRepay } from './delay-repay'

const late = (minutes: number) => ({ kind: 'late', minutes }) as const

describe('delayRepay', () => {
  test('pays nothing under 15 minutes', () => {
    expect(delayRepay(444, late(0))).toBe(0)
    expect(delayRepay(444, late(14))).toBe(0)
  })

  test('pays a quarter from 15 to 29 minutes', () => {
    expect(delayRepay(444, late(15))).toBe(111)
    expect(delayRepay(445, late(29))).toBe(111)
  })

  test('pays half from 30 to 59 minutes', () => {
    expect(delayRepay(444, late(30))).toBe(222)
    expect(delayRepay(445, late(59))).toBe(222)
  })

  test('pays the whole fare from 60 minutes', () => {
    expect(delayRepay(444, late(60))).toBe(444)
    expect(delayRepay(444, late(180))).toBe(444)
  })

  test('pays the whole fare for a cancelled train', () => {
    expect(delayRepay(444, { kind: 'cancelled' })).toBe(444)
  })

  test('refuses a negative delay', () => {
    expect(() => delayRepay(444, late(-5))).toThrow(RangeError)
  })
})
