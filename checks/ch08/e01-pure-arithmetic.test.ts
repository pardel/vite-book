import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, source } from '../support/rail'

const dir = exercise('ch08/e01-pure-arithmetic')

describe('8.1 Pure arithmetic', () => {
  test('the website does not ship the fare table it never uses', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const js = out.js()
    signal(!js.includes('Senior Railcard'), 'the fare table, and everything that builds it, is still in the bundle')
    signal(!js.includes('Gullwing Cove'), 'the station list used only by the fare table is still in the bundle')
  })

  test('the page still formats a fare', async () => {
    const js = (await buildExercise(dir)).js()
    signal(js.includes('toFixed(2)'), 'formatFare has gone from the bundle')
  })

  test('the ticket office still gets FARE_TABLE', () => {
    signal(/export const FARE_TABLE\b/.test(source(dir, 'src/fares.ts')), 'keep exporting FARE_TABLE: the ticket office uses it')
  })
})
