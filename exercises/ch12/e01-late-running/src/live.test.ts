import { describe, expect, test } from 'vitest'
import { CancelledError, minutesLate } from './live'

describe('minutesLate', () => {
  test('the 07:15 is seven minutes late', async () => {
    expect(await minutesLate('07:15 FPK')).toBe(7)
  })

  test.todo('an early train is on time')
  test.todo('rejects a service the feed does not know')
  test.todo('rejects a cancelled service with a CancelledError')
})
