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
    expect(await boardRows(['07:15 FPK'])).toEqual([{ service: '07:15 FPK', status: '7 min late' }])
  })

  test('shows a train 0 minutes late as on time', async () => {
    vi.mocked(minutesLate).mockResolvedValueOnce(0)
    expect(await boardRows(['10:15 FPK'])).toEqual([{ service: '10:15 FPK', status: 'On time' }])
  })

  test('shows a cancelled train as cancelled', async () => {
    vi.mocked(minutesLate).mockRejectedValueOnce(new CancelledError('11:45 FPK is cancelled'))
    expect(await boardRows(['11:45 FPK'])).toEqual([{ service: '11:45 FPK', status: 'Cancelled' }])
  })

  test('fails when the feed fails for any other reason', async () => {
    vi.mocked(minutesLate).mockRejectedValueOnce(new RangeError('No such service: 09:99 XYZ'))
    await expect(boardRows(['09:99 XYZ'])).rejects.toThrow(RangeError)
  })

  test('asks the feed once for each service, in order', async () => {
    vi.mocked(minutesLate).mockResolvedValueOnce(7).mockResolvedValueOnce(1)
    const rows = await boardRows(['07:15 FPK', '08:45 FPK'])
    expect(rows.map((row) => row.status)).toEqual(['7 min late', '1 min late'])
    expect(minutesLate).toHaveBeenCalledTimes(2)
    expect(vi.mocked(minutesLate).mock.calls).toEqual([['07:15 FPK'], ['08:45 FPK']])
  })
})
