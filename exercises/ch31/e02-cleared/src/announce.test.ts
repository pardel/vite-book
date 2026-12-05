import { describe, expect, test, vi } from 'vitest'
import { announce } from './announce'

const speak = vi.fn()

describe('announcements', () => {
  test('reads out each departure', () => {
    announce(
      [
        { at: '09:10', to: 'Gullwing Cove' },
        { at: '09:25', to: 'Saltmarsh' },
      ],
      speak,
    )
    expect(speak).toHaveBeenCalledTimes(2)
    expect(speak).toHaveBeenCalledWith('The 09:25 to Saltmarsh departs from platform one.')
  })

  test('apologises for a late train', () => {
    announce([{ at: '09:40', to: 'Fernhaven', late: 5 }], speak)
    expect(speak).toHaveBeenCalledTimes(4)
    expect(speak).toHaveBeenLastCalledWith('We are sorry for the delay to the 09:40 to Fernhaven.')
  })

  test('does not apologise for a train on time', () => {
    announce([{ at: '10:05', to: 'Gullwing Cove' }], speak)
    expect(speak).toHaveBeenCalledTimes(5)
  })
})
