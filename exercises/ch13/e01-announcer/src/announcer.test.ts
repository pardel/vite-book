import { describe, expect, test, vi } from 'vitest'
import { announce } from './announcer'

describe('announce', () => {
  test('announces a late train', () => {
    const say = vi.fn()
    announce([{ service: '07:15', destination: 'Brackenbridge Junction', status: '7 min late' }], say)
    expect(say).toHaveBeenCalledWith('The 07:15 to Brackenbridge Junction is delayed by 7 minutes.')
  })

  test.todo('says nothing about a train that is on time')
  test.todo('says "1 minute", not "1 minutes"')
  test.todo('apologises once for a cancelled train')
})
