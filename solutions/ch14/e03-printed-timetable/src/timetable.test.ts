import { expect, test } from 'vitest'
import { printTimetable } from './timetable'

const departures = [
  { time: '07:15', destination: 'Alexandra Palace', platform: 1 },
  { time: '08:40', destination: 'Stroud Green', platform: 2 },
]

test('prints the timetable for Finsbury Park', () => {
  expect(printTimetable('Finsbury Park', departures)).toMatchInlineSnapshot(`
    "FINSBURY PARK
    =============
    07:15  Alexandra Palace        Platform 1
    08:40  Stroud Green            Platform 2

    Times are subject to change."
  `)
})

test('prints "No departures" when there are none', () => {
  expect(printTimetable('Highgate', [])).toMatchInlineSnapshot(`
    "HIGHGATE
    ========
    No departures

    Times are subject to change."
  `)
})
