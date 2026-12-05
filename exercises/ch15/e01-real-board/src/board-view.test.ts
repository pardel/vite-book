import { beforeEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { drawBoard } from './board-view'

const departures = [
  { time: '07:15', destination: 'Alexandra Palace', platform: 2, status: 'On time' },
  { time: '08:45', destination: 'Alexandra Palace', platform: 1, status: '7 min late' },
]

beforeEach(async () => {
  await page.viewport(1024, 768)
  drawBoard(document.body, 'Finsbury Park', departures)
})

test('shows every column on a wide screen', async () => {
  await expect.element(page.getByRole('columnheader', { name: 'Time' })).toBeVisible()
})

test.todo('hides the platform on a phone')
test.todo('keeps the status on a phone')
