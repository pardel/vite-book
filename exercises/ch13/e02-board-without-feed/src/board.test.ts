import { describe, expect, test, vi } from 'vitest'
import { boardRows } from './board'
import { CancelledError, minutesLate } from './live'

// Replace the feed with a stand-in for every test in this file.
// vi.mock is moved to the top of the file, above the imports, so that
// board.ts gets the stand-in too.
vi.mock('./live', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./live')>()),
  minutesLate: vi.fn(),
}))

describe('boardRows', () => {
  test('shows a train that is running late', async () => {
    vi.mocked(minutesLate).mockResolvedValueOnce(7)
    expect(await boardRows(['07:15 LKQ'])).toEqual([{ service: '07:15 LKQ', status: '7 min late' }])
  })

  test.todo('shows a train 0 minutes late as on time')
  test.todo('shows a cancelled train as cancelled')
  test.todo('fails when the feed fails for any other reason')
  test.todo('asks the feed once for each service, in order')
})
