import { expect, test } from 'vitest'
import { printTimetable } from './timetable'

const departures = [
  { time: '07:15', destination: 'Brackenbridge Junction', platform: 1 },
  { time: '08:40', destination: 'Saltmarsh Halt', platform: 2 },
]

test('prints the timetable for Larkspur Quay', () => {
  expect(printTimetable('Larkspur Quay', departures)).toMatchInlineSnapshot(`
    "LARKSPUR QUAY
    =============
    07:15  Brackenbridge Junction  Platform 1
    08:40  Saltmarsh Halt          Platform 2

    Times are subject to change."
  `)
})

test('prints "No departures" when there are none', () => {
  expect(printTimetable('Fernhaven', [])).toMatchInlineSnapshot(`
    "FERNHAVEN
    =========
    No departures

    Times are subject to change."
  `)
})
