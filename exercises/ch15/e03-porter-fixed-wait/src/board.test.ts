import { expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { mountBoard } from './board'

test('shows the departures once the feed answers', async () => {
  mountBoard(document.body)
  await new Promise((resolve) => setTimeout(resolve, 1000))
  expect(page.getByRole('row').elements()).toHaveLength(3)
})
