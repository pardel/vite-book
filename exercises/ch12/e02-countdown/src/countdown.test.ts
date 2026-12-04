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

  test.todo('updates every 15 seconds')
  test.todo('shows "Due" in the last minute')
  test.todo('shows "Departed" once, then stops')
  test.todo('stops when told to')
})
