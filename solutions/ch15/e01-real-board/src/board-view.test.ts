import { beforeEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { drawBoard } from './board-view'

const departures = [
  { time: '07:15', destination: 'Brackenbridge Junction', platform: 2, status: 'On time' },
  { time: '08:45', destination: 'Brackenbridge Junction', platform: 1, status: '7 min late' },
]

const column = (name: string) => page.getByRole('columnheader', { name, includeHidden: true })

beforeEach(async () => {
  await page.viewport(1024, 768)
  drawBoard(document.body, 'Larkspur Quay', departures)
})

test('shows every column on a wide screen', async () => {
  for (const name of ['Time', 'Destination', 'Platform', 'Status']) {
    await expect.element(column(name)).toBeVisible()
  }
})

test('hides the platform on a phone', async () => {
  await page.viewport(375, 667)
  await expect.element(column('Platform')).not.toBeVisible()
  await expect.element(page.getByRole('cell', { name: '2', includeHidden: true })).not.toBeVisible()
})

test('keeps the status on a phone', async () => {
  await page.viewport(375, 667)
  for (const name of ['Time', 'Destination', 'Status']) {
    await expect.element(column(name)).toBeVisible()
  }
  await expect.element(page.getByText('7 min late')).toBeVisible()
})
