import { expect, test } from 'vitest'
import { printTimetable } from './timetable'

const departures = [
  { time: '07:15', destination: 'Brackenbridge Junction', platform: 1 },
  { time: '08:40', destination: 'Saltmarsh Halt', platform: 2 },
]

test('prints the timetable for Larkspur Quay', () => {
  // Run the tests once, and Vitest fills in the snapshot.
  // Then read what it wrote, and decide whether it is right.
  expect(printTimetable('Larkspur Quay', departures)).toMatchInlineSnapshot()
})

test.todo('prints "No departures" when there are none')
