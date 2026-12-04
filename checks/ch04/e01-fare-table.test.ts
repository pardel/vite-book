import { afterEach, describe, expect, test } from 'vitest'
import { exercise, fakePage, signal, withHotRunner, type FakePage } from '../support/rail'

const dir = exercise('ch04/e01-fare-table')
let page: FakePage
afterEach(() => page?.remove())

describe('4.1 The fare table', () => {
  test('saving fares.ts is a hot update, not a reload', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/main.ts')
      expect(await hot.save('src/fares.ts'), 'what the dev server did when fares.ts was saved').toBe('update')
    })
  })

  test('the table is drawn again with the new fares, and the rest of the page is left alone', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/main.ts')
      await hot.save('src/fares.ts')
      const table = page.element('#fares')!
      expect(table.writes, 'times the fare table was drawn').toBe(2)
      signal(table.innerHTML.includes('Brackenbridge Junction'), 'the redrawn table should list the fares')
      expect(
        page.queries,
        'main.ts ran again from the top. Accept the update to ./fares and redraw the table, instead of re-running the whole page',
      ).toBe(1)
    })
  })

  test('saving render.ts still reloads the page', async () => {
    page = fakePage()
    await withHotRunner(dir, async (hot) => {
      await hot.load('/src/main.ts')
      expect(
        await hot.save('src/render.ts'),
        'only fares.ts should be accepted: nothing here knows how to swap in a new render function',
      ).toBe('full-reload')
    })
  })
})
