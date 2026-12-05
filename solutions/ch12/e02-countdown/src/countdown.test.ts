import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startCountdown } from './countdown'

const DEPARTS = new Date(2027, 3, 3, 10, 15, 0)

describe('startCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Two and a half minutes before the train leaves.
    vi.setSystemTime(new Date(2027, 3, 3, 10, 12, 30))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('shows the minutes left straight away, rounded up', () => {
    const shown: string[] = []
    startCountdown(DEPARTS, (text) => shown.push(text))
    expect(shown).toEqual(['3 min'])
  })

  test('updates every 15 seconds', () => {
    const shown: string[] = []
    startCountdown(DEPARTS, (text) => shown.push(text))
    vi.advanceTimersByTime(14_999)
    expect(shown).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(shown).toHaveLength(2)
  })

  test('shows "Due" in the last minute', () => {
    const shown: string[] = []
    startCountdown(DEPARTS, (text) => shown.push(text))
    vi.advanceTimersByTime(105_000) // 10:14:15
    expect(shown.at(-1)).toBe('Due')
  })

  test('shows "Departed" once, then stops', () => {
    const shown: string[] = []
    startCountdown(DEPARTS, (text) => shown.push(text))
    vi.advanceTimersByTime(10 * 60_000)
    expect(shown.filter((text) => text === 'Departed')).toHaveLength(1)
    expect(shown.at(-1)).toBe('Departed')
  })

  test('stops when told to', () => {
    const shown: string[] = []
    const stop = startCountdown(DEPARTS, (text) => shown.push(text))
    stop()
    vi.advanceTimersByTime(60_000)
    expect(shown).toEqual(['3 min'])
  })
})
