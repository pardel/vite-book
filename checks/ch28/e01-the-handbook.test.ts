import { beforeAll, describe, test } from 'vitest'
import { exercise, signal } from '../support/rail'
import { buildHandbook, type Handbook } from '../support/handbook'

const dir = exercise('ch28/e01-the-handbook')
let book: Handbook

beforeAll(async () => {
  book = await buildHandbook(dir)
}, 60_000)

describe('28.1 The handbook', () => {
  test('the handbook builds', () => {
    signal(!book.error, `vitepress build failed: ${book.error?.slice(0, 400)}`)
  })

  test("every page's title says what it is", () => {
    const title = book.page('signals.html').match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
    signal(/Volunteers(&#39;|'|&apos;|’) handbook/.test(title), `the Signals page's <title> is "${title}": set title in .vitepress/config.ts`)
  })

  test('it works under /handbook/', () => {
    const html = book.page('index.html')
    signal(/(src|href)="\/handbook\/assets\//.test(html), "the pages load their assets from /assets/, not /handbook/assets/: set base to '/handbook/'")
  })

  test('the sidebar links to the three pages, in order', () => {
    const html = book.page('safety.html')
    const sidebar = html.match(/<aside class="VPSidebar[\s\S]*?<\/aside>/)?.[0] ?? ''
    signal(sidebar.includes('>Handbook<'), 'the sidebar has no group called "Handbook"')
    // VitePress writes /signals as /signals.html unless cleanUrls is on.
    const links = [...sidebar.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/\.html$/, ''))
    signal(
      JSON.stringify(links) === JSON.stringify(['/handbook/', '/handbook/signals', '/handbook/safety']),
      `the sidebar links to ${links.join(', ') || 'nothing'}: it should link to /, /signals and /safety, in that order`,
    )
  })
})
