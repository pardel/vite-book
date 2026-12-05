import { expect, test } from 'vitest'
import { printPoster } from './poster'

const SUMMER = [
  { time: '7:15', destination: 'Alexandra Palace' },
  { time: '13:30', destination: 'Finsbury Park' },
  { time: '9:40', destination: 'Alexandra Palace' },
  { time: '10:15', destination: 'Finsbury Park' },
  { time: '17:05', destination: 'Alexandra Palace' },
]

test('prints the summer poster for Highgate', () => {
  expect(printPoster('Highgate', SUMMER)).toMatchSnapshot()
})
