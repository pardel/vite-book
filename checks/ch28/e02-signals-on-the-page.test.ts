import { beforeAll, describe, test } from 'vitest'
import { exercise, signal } from '../support/rail'
import { buildHandbook, type Handbook } from '../support/handbook'

const dir = exercise('ch28/e02-signals-on-the-page')
let book: Handbook

beforeAll(async () => {
  book = await buildHandbook(dir)
}, 60_000)

describe('28.2 Signals on the page', () => {
  test('the handbook builds', () => {
    signal(!book.error, `vitepress build failed: ${book.error?.slice(0, 400)}`)
  })

  test('each aspect is drawn, in the HTML the build writes', () => {
    const html = book.page('signals.html')
    signal(!/<signalaspect/i.test(html), 'the page still has <SignalAspect> tags in it, as unknown elements: register the component in .vitepress/theme/index.ts')
    for (const [aspect, name] of [
      ['danger', 'Danger: one red'],
      ['caution', 'Caution: one yellow'],
      ['clear', 'Clear: one green'],
    ]) {
      const found = new RegExp(`<p class="aspect aspect-${aspect}"[^>]*><span class="lamp"[^>]*></span> ${name}</p>`).test(html)
      signal(found, `signals.html does not have <p class="aspect aspect-${aspect}"><span class="lamp"></span> ${name}</p>`)
    }
  })
})
