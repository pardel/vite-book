import { beforeEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { drawSign } from './sign'

beforeEach(async () => {
  await page.viewport(800, 600)
})

test('the sign for the next train', async () => {
  drawSign(document.body, { platform: 2, time: '07:15', destination: 'Brackenbridge Junction' })
  // Wait for the sign's font, or the photograph may be taken before it arrives.
  await document.fonts.ready
  const sign = page.getByRole('region', { name: 'Platform 2' })
  await expect.element(sign).toBeVisible()
  await expect(sign).toMatchScreenshot('next-train')
})

test('the sign for a cancelled train', async () => {
  drawSign(document.body, { platform: 1, time: '11:45', destination: 'Brackenbridge Junction', cancelled: true })
  await document.fonts.ready
  await expect(page.getByRole('region', { name: 'Platform 1' })).toMatchScreenshot('cancelled')
})
