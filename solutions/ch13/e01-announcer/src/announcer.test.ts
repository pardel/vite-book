import { describe, expect, test, vi } from 'vitest'
import { announce } from './announcer'

const BBJ = 'Brackenbridge Junction'

describe('announce', () => {
  test('announces a late train', () => {
    const say = vi.fn()
    announce([{ service: '07:15', destination: BBJ, status: '7 min late' }], say)
    expect(say).toHaveBeenCalledWith('The 07:15 to Brackenbridge Junction is delayed by 7 minutes.')
  })

  test('says nothing about a train that is on time', () => {
    const say = vi.fn()
    announce([{ service: '10:15', destination: BBJ, status: 'On time' }], say)
    expect(say).not.toHaveBeenCalled()
  })

  test('says "1 minute", not "1 minutes"', () => {
    const say = vi.fn()
    announce([{ service: '08:45', destination: BBJ, status: '1 min late' }], say)
    expect(say).toHaveBeenCalledWith('The 08:45 to Brackenbridge Junction is delayed by 1 minute.')
  })

  test('apologises once for a cancelled train', () => {
    const say = vi.fn()
    announce([{ service: '11:45', destination: BBJ, status: 'Cancelled' }], say)
    expect(say).toHaveBeenCalledTimes(1)
    expect(say).toHaveBeenCalledWith('We are sorry to announce that the 11:45 to Brackenbridge Junction has been cancelled.')
  })
})
