import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { parseCsv } from './parse-csv.ts'

test('reads a timetable', () => {
  expect(parseCsv(readFileSync('src/timetables/FPK.csv', 'utf8'))).toMatchInlineSnapshot(`
    [
      {
        "note": "",
        "platform": "2",
        "time": "07:15",
        "to": "Alexandra Palace",
      },
      {
        "note": "The exhibition opens at 09:30",
        "platform": "1",
        "time": "08:45",
        "to": "Alexandra Palace, for the exhibition",
      },
      {
        "note": "",
        "platform": "2",
        "time": "10:15",
        "to": "Crouch End",
      },
      {
        "note": "Saturdays only, from April",
        "platform": "2",
        "time": "11:45",
        "to": "Alexandra Palace",
      },
      {
        "note": "",
        "platform": "1",
        "time": "14:30",
        "to": "Highgate",
      },
    ]
  `)
})

test('skips blank lines and trims values', () => {
  expect(parseCsv('time, to\n\n07:15 , Highgate\n\n')).toEqual([{ time: '07:15', to: 'Highgate' }])
})

test('keeps commas inside quotes, and removes the quotes', () => {
  expect(parseCsv('time,to,note\n08:45,"Alexandra Palace, for the exhibition","""Fast"" service"\n')).toEqual([
    { time: '08:45', to: 'Alexandra Palace, for the exhibition', note: '"Fast" service' },
  ])
})

test('reads Windows line endings', () => {
  expect(parseCsv('time,to\r\n07:15,Highgate\r\n')).toEqual([{ time: '07:15', to: 'Highgate' }])
})
