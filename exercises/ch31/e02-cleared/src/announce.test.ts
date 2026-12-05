import { describe, expect, test, vi } from 'vitest'
import { announce } from './announce'

const speak = vi.fn()

describe('announcements', () => {
  test('reads out each departure', () => {
    announce(
      [
        { at: '09:10', to: 'Crouch End' },
        { at: '09:25', to: 'Stroud Green' },
      ],
      speak,
    )
    expect(speak).toHaveBeenCalledTimes(2)
    expect(speak).toHaveBeenCalledWith('The 09:25 to Stroud Green departs from platform one.')
  })

  test('apologises for a late train', () => {
    announce([{ at: '09:40', to: 'Highgate', late: 5 }], speak)
    expect(speak).toHaveBeenCalledTimes(4)
    expect(speak).toHaveBeenLastCalledWith('We are sorry for the delay to the 09:40 to Highgate.')
  })

  test('does not apologise for a train on time', () => {
    announce([{ at: '10:05', to: 'Crouch End' }], speak)
    expect(speak).toHaveBeenCalledTimes(5)
  })
})
