import { afterEach, describe, expect, test } from 'vitest'
import { exercise, fakePage, withHotRunner, type FakePage } from '../support/rail'

const dir = exercise('ch04/e02-head-count')
let page: FakePage
afterEach(() => page?.remove())

const click = (selector: string, times = 1) => {
  for (let i = 0; i < times; i++) page.element(selector)!.click()
}
const shown = () => page.element('#count')!.textContent

describe('4.2 Head count', () => {
  test('saving tally.ts is still a hot update', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/tally.ts')
      expect(await hot.save('src/tally.ts')).toBe('update')
    })
  })

  test('the count survives a save', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/tally.ts')
      click('#party')
      click('#one')
      await hot.save('src/tally.ts')
      expect(shown(), 'the display after six passengers boarded and tally.ts was saved').toBe('6')
      click('#one')
      expect(shown(), 'one more passenger after the save').toBe('7')
    })
  })

  test('the count survives several saves', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/tally.ts')
      click('#one', 3)
      await hot.save('src/tally.ts')
      click('#party')
      await hot.save('src/tally.ts')
      click('#one')
      await hot.save('src/tally.ts')
      expect(shown(), 'the display after 3 + 5 + 1 passengers and three saves').toBe('9')
    })
  })
})
