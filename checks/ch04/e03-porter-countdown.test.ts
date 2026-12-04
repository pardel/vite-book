import { afterEach, describe, expect, test, vi } from 'vitest'
import { exercise, fakePage, withHotRunner, type FakePage } from '../support/rail'

const dir = exercise('ch04/e03-porter-countdown')
let page: FakePage
afterEach(() => {
  page?.remove()
  vi.useRealTimers()
})

describe("4.3 PORTER's patch: the countdown", () => {
  test('one second after loading, the display shows 4:59', async () => {
    page = fakePage()
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/countdown.ts')
      vi.advanceTimersByTime(1000)
      expect(page.element('#countdown')!.textContent).toBe('Next train in 4:59')
    })
  })

  test('after two saves, one second is still one second', async () => {
    page = fakePage()
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/countdown.ts')
      expect(await hot.save('src/countdown.ts')).toBe('update')
      await hot.save('src/countdown.ts')
      vi.advanceTimersByTime(1000)
      expect(page.element('#countdown')!.textContent, 'one second after two saves').toBe('Next train in 4:59')
      expect(vi.getTimerCount(), 'intervals still running').toBe(1)
    })
  })
})
