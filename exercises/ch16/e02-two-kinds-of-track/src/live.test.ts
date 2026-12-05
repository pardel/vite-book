import { afterEach, expect, test, vi } from 'vitest'
import { minutesLate } from './live'

afterEach(() => {
  vi.restoreAllMocks()
})

test('reads the delay from the feed', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ late: 7 }))
  expect(await minutesLate('07:15 FPK')).toBe(7)
})

test('a unit test cannot reach the real network', async () => {
  // Nothing replaces fetch here: the setup file should stop the request.
  await expect(minutesLate('07:15 FPK')).rejects.toThrow('a unit test tried to use the real network')
})
