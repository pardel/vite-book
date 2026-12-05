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
        "note": "1",
        "platform": "for the ferry"",
        "time": "08:45",
        "to": ""Saltmarsh Halt",
      },
      {
        "note": "",
        "platform": "2",
        "time": "10:15",
        "to": "Gullwing Cove",
      },
      {
        "note": ""Saturdays only",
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

test('reads Windows line endings', () => {
  expect(parseCsv('time,to\r\n07:15,Fernhaven\r\n')).toEqual([{ time: '07:15', to: 'Fernhaven' }])
})
