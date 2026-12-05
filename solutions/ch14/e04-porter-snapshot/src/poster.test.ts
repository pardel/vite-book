import { expect, test } from 'vitest'
import { byTime, printPoster } from './poster'

const SUMMER = [
  { time: '7:15', destination: 'Brackenbridge Junction' },
  { time: '13:30', destination: 'Larkspur Quay' },
  { time: '9:40', destination: 'Brackenbridge Junction' },
  { time: '10:15', destination: 'Larkspur Quay' },
  { time: '17:05', destination: 'Brackenbridge Junction' },
]

test('prints the summer poster for Fernhaven', () => {
  expect(printPoster('Fernhaven', SUMMER)).toMatchSnapshot()
})

test('puts the morning before the afternoon', () => {
  expect(byTime(SUMMER).map((d) => d.time)).toEqual(['7:15', '9:40', '10:15', '13:30', '17:05'])
})
