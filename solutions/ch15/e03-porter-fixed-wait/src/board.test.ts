import { beforeEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { mountBoard } from './board'

beforeEach(() => {
  mountBoard(document.body)
})

test('shows the departures once the feed answers', async () => {
  await expect.element(page.getByRole('row').nth(2)).toBeVisible()
  expect(page.getByRole('row').elements()).toHaveLength(3)
})

test('says it is loading until the feed answers', async () => {
  await expect.element(page.getByText('Loading departures…')).toBeVisible()
  await expect.element(page.getByRole('row').nth(2)).toBeVisible()
  await expect.element(page.getByText('Loading departures…')).not.toBeVisible()
})
