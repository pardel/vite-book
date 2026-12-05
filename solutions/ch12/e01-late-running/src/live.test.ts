import { describe, expect, test } from 'vitest'
import { CancelledError, minutesLate } from './live'

describe('minutesLate', () => {
  test('the 07:15 is seven minutes late', async () => {
    expect(await minutesLate('07:15 FPK')).toBe(7)
  })

  test('an early train is on time', async () => {
    // The 08:45 is expected at 08:43.
    expect(await minutesLate('08:45 FPK')).toBe(0)
  })

  test('rejects a service the feed does not know', async () => {
    await expect(minutesLate('09:99 XYZ')).rejects.toThrow(RangeError)
  })

  test('rejects a cancelled service with a CancelledError', async () => {
    await expect(minutesLate('11:45 FPK')).rejects.toThrow(CancelledError)
  })
})
