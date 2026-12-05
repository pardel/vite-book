import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, describe, expect, test } from 'vitest'
import { controlCopy, put, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch22/e01-strict-check')
const copies: string[] = []
const copy = () => {
  const c = controlCopy(dir, 'strict-check')
  copies.push(c)
  return c
}
afterAll(() => copies.forEach(clean))

// Each is formatted the way the project formats code, so that only the
// linter or the type checker can object to it.
const LIKELY_BUG = `export function band(minutes: number): string {
  if (minutes >= 30) return 'late'
  else if (minutes >= 30) return 'very late'
  return 'on time'
}
`
const TYPE_ERROR = `export const port: number = '5173'
`

describe('22.1 Warnings are not enough', () => {
  test('a likely bug that Oxlint finds fails vp check', () => {
    const c = copy()
    put(c, 'src/band.ts', LIKELY_BUG)
    const run = vp(c, ['check', '--no-fmt'])
    signal(run.output.includes('no-dupe-else-if'), `Oxlint should report no-dupe-else-if in a new file src/band.ts:\n${tail(run)}`)
    signal(run.code !== 0, `vp check reports a likely bug, and passes anyway. Correctness rules are warnings until you say otherwise:\n${tail(run)}`)
  })

  test('a type error fails vp check', () => {
    const c = copy()
    put(c, 'src/port.ts', TYPE_ERROR)
    const run = vp(c, ['check', '--no-fmt'])
    signal(run.code !== 0, `vp check passes a file with a type error (a string in a number), so it is not checking types:\n${tail(run)}`)
    signal(run.output.includes('TS2322'), `vp check failed, but not on the type error:\n${tail(run)}`)
  })

  test('the departures code passes vp check', () => {
    const run = vp(copy(), ['check'])
    signal(run.code === 0, `vp check fails:\n${tail(run, 20)}`)
  })

  test('the board says when a delay is unknown, and shows platform 1', async () => {
    const { delayText } = await import(pathToFileURL(join(dir, 'src/delays.ts')).href)
    expect(delayText(Number.NaN), 'the feed sends NaN for a lost train').toBe('Delay unknown')
    expect(delayText(0)).toBe('On time')
    expect(delayText(4)).toBe('4 min late')
    const { fromPlatform } = await import(pathToFileURL(join(dir, 'src/platforms.ts')).href)
    const departures = [
      { time: '09:12', to: 'Bramble Junction', platform: '1' },
      { time: '09:20', to: 'Saltmarsh Halt', platform: '2' },
    ]
    expect(fromPlatform(departures, '1').map((d: { to: string }) => d.to), 'the departures from platform 1').toEqual(['Bramble Junction'])
  })
})
