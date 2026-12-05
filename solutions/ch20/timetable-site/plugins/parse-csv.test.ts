import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { parseCsv } from './parse-csv.ts'

test('reads a timetable', () => {
  expect(parseCsv(readFileSync('src/timetables/LKQ.csv', 'utf8'))).toMatchInlineSnapshot(`
    [
      {
        "note": "",
        "platform": "2",
        "time": "07:15",
        "to": "Brackenbridge Junction",
      },
      {
        "note": "Connects with the 09:30 sailing",
        "platform": "1",
        "time": "08:45",
        "to": "Saltmarsh Halt, for the ferry",
      },
      {
        "note": "",
        "platform": "2",
        "time": "10:15",
        "to": "Gullwing Cove",
      },
      {
        "note": "Saturdays only, from April",
        "platform": "2",
        "time": "11:45",
        "to": "Brackenbridge Junction",
      },
      {
        "note": "",
        "platform": "1",
        "time": "14:30",
        "to": "Fernhaven",
      },
    ]
  `)
})

test('skips blank lines and trims values', () => {
  expect(parseCsv('time, to\n\n07:15 , Fernhaven\n\n')).toEqual([{ time: '07:15', to: 'Fernhaven' }])
})

test('keeps commas inside quotes, and removes the quotes', () => {
  expect(parseCsv('time,to,note\n08:45,"Saltmarsh Halt, for the ferry","""Fast"" service"\n')).toEqual([
    { time: '08:45', to: 'Saltmarsh Halt, for the ferry', note: '"Fast" service' },
  ])
})

test('reads Windows line endings', () => {
  expect(parseCsv('time,to\r\n07:15,Fernhaven\r\n')).toEqual([{ time: '07:15', to: 'Fernhaven' }])
})
