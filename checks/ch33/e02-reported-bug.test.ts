import { describe, test } from 'vitest'
import { exercise, runTests, signal } from '../support/rail'

const dir = exercise('ch33/fernhaven-board')

/** The board's logic as Fernhaven sent it, with the bug they reported. */
const AS_SENT = `export interface Departure {
  time: string
  to: string
  platform: number
  late?: number
  cancelled?: boolean
}

export function sortDepartures(departures: Departure[]): Departure[] {
  return [...departures].sort((a, b) => a.time.localeCompare(b.time))
}

export function statusOf(departure: Departure): string {
  if (departure.cancelled) return 'Cancelled'
  if (departure.late && departure.late > 0) return \`Delayed \${departure.late}'\`
  return 'On time'
}

export function nextDepartures(departures: Departure[], count = 8): Departure[] {
  return sortDepartures(departures).slice(0, count)
}
`

/** The check's own test of the fix, added to a copy of your project. */
const CHECK = `import { expect, test } from 'vitest'
import { nextDepartures, sortDepartures } from './board'

const t = (time: string) => ({ time, to: 'Larkspur Quay', platform: 1 })

test('check: the morning is in order', () => {
  const times = ['10:15', '9:05', '12:00', '9:40', '8:55', '23:10', '11:30']
  expect(sortDepartures(times.map(t)).map((d) => d.time)).toEqual(['8:55', '9:05', '9:40', '10:15', '11:30', '12:00', '23:10'])
})

test('check: the board shows the next trains, not the ones that sort first as text', () => {
  expect(nextDepartures(['10:15', '9:05', '9:40'].map(t), 2).map((d) => d.time)).toEqual(['9:05', '9:40'])
})
`

// Every run uses jsdom, so that this check does not depend on 33.1.
const args = ['--environment', 'jsdom']

describe('33.2 The reported bug', () => {
  test('the board lists trains before ten o\'clock first', async () => {
    const run = await runTests(dir, { args, change: { 'src/check-sort.test.ts': CHECK } })
    const mine = run.tests.filter((t) => t.file === 'src/check-sort.test.ts')
    signal(mine.length === 2, `the check's own tests did not run:\n${run.output.slice(-600)}`)
    const failed = mine.filter((t) => t.status !== 'passed')
    signal(failed.length === 0, `sortDepartures still puts the trains in the wrong order:\n${failed.map((t) => `  × ${t.name}`).join('\n')}`)
  })

  test('your tests pass on your fix', async () => {
    const run = await runTests(dir, { args })
    signal(run.ok, `these tests fail:\n${run.failed.map((t) => `  × ${t.name}`).join('\n')}`)
  })

  test('one of your tests fails on the board as Fernhaven sent it', async () => {
    const run = await runTests(dir, { args, change: { 'src/board.ts': AS_SENT } })
    signal(!run.ok, 'with the original sortDepartures put back, every test still passes: write the test that shows the bug Fernhaven reported')
  })
})
