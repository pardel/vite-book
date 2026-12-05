import { expect, test } from 'vitest'
import { boardRows } from './board'

test('shows how late each train is', async () => {
  const rows = await boardRows(['07:15 LKQ', '10:15 LKQ'])
  expect(rows.map((row) => row.status)).toEqual(['7 min late', 'On time'])
})

test('shows a cancelled train as cancelled', () => {
  boardRows(['11:45 LKQ']).then((rows) => {
    expect(rows[0].status).toBe('Cancelled')
  })
})
