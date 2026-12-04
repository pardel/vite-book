import { describe, expect, test } from 'vitest'
import { formatDeparture, minutesUntil } from '../../exercises/ch01/e01-departure-line/src/departure'

describe('1.1 Departure line', () => {
  test('minutesUntil counts the minutes to a later train', () => {
    expect(minutesUntil('10:35', '10:42'), "from 10:35 to 10:42").toBe(7)
    expect(minutesUntil('09:50', '11:05'), "from 09:50 to 11:05 crosses an hour").toBe(75)
  })

  test('minutesUntil is negative for a train that has left', () => {
    expect(minutesUntil('10:50', '10:42'), "from 10:50 back to 10:42").toBe(-8)
    expect(minutesUntil('12:00', '12:00'), 'the same time').toBe(0)
  })

  test('formatDeparture builds the line from the example', () => {
    const line = formatDeparture({ time: '10:42', destination: 'Saltmarsh Halt', platform: 2 }, '10:35')
    expect(line).toBe('10:42  Saltmarsh Halt    P2  in 7 min')
  })

  test('the destination always takes exactly 16 characters', () => {
    const short = formatDeparture({ time: '11:00', destination: 'Fernhaven', platform: 1 }, '10:00')
    expect(short).toBe('11:00  Fernhaven         P1  in 60 min')
    const long = formatDeparture({ time: '11:00', destination: 'Brackenbridge Junction', platform: 3 }, '10:00')
    expect(long, 'a long name is cut to 15 characters and an ellipsis').toBe('11:00  Brackenbridge J…  P3  in 60 min')
  })

  test('the status says Due, then Departed', () => {
    const at = (now: string) => formatDeparture({ time: '10:42', destination: 'Gullwing Cove', platform: 1 }, now)
    expect(at('10:40'), 'two minutes to go').toMatch(/in 2 min$/)
    expect(at('10:41'), 'one minute to go').toMatch(/  Due$/)
    expect(at('10:42'), 'leaving now').toMatch(/  Due$/)
    expect(at('10:43'), 'a minute after it left').toMatch(/  Departed$/)
  })
})
