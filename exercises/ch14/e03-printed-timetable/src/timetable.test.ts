import { expect, test } from 'vitest'
import { printTimetable } from './timetable'

const departures = [
  { time: '07:15', destination: 'Alexandra Palace', platform: 1 },
  { time: '08:40', destination: 'Stroud Green', platform: 2 },
]

test('prints the timetable for Finsbury Park', () => {
  // Run the tests once, and Vitest fills in the snapshot.
  // Then read what it wrote, and decide whether it is right.
  expect(printTimetable('Finsbury Park', departures)).toMatchInlineSnapshot()
})

test.todo('prints "No departures" when there are none')
