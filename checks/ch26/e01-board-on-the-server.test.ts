import { describe, expect, test } from 'vitest'
import { exercise, signal } from '../support/rail'
import { app, withPages } from '../support/station'

const dir = exercise('ch26/e01-board-on-the-server')

describe('26.1 The board on the server', () => {
  test('render() draws the board for the station in the URL', async () => {
    await withPages(dir, async (_page, server) => {
      const { render } = await server.ssrLoadModule('/src/entry-server.ts')
      const lkq = render('/')
      signal(lkq.status === 200, `render('/') returned status ${lkq.status}, not 200`)
      signal(lkq.html.includes('Departures from Larkspur Quay') && lkq.html.includes('07:15'), "render('/') should return Larkspur Quay's board, from boardHtml()")
      const bbj = render('/BBJ')
      signal(bbj.html.includes('Departures from Brackenbridge Junction'), "render('/BBJ') should return Brackenbridge Junction's board")
      const xyz = render('/XYZ')
      expect(xyz, "render('/XYZ')").toEqual({ status: 404, html: '<h1>No such station</h1>' })
    })
  })

  test('the page has the board in it, before any JavaScript runs', async () => {
    await withPages(dir, async (page) => {
      const { status, html } = await page('/')
      signal(status === 200, `renderPage(server, '/') returned status ${status}, not 200`)
      signal(!html.includes('<!--app-html-->'), 'the page still has <!--app-html--> in it: replace it with what render() returns')
      signal(app(html).includes('Departures from Larkspur Quay'), 'the board is not inside <main id="app"> in the page the server sends')
      const bbj = await page('/BBJ')
      signal(app(bbj.html).includes('Departures from Brackenbridge Junction'), "the page for /BBJ should have Brackenbridge Junction's board")
    })
  })

  test('the page has been through Vite', async () => {
    await withPages(dir, async (page) => {
      const { html } = await page('/')
      signal(html.includes('/@vite/client'), "the page has no /@vite/client script: pass index.html through server.transformIndexHtml(url, html), so that the dev server's client and every plugin's changes are in it")
    })
  })

  test('an unknown station is a 404 page', async () => {
    await withPages(dir, async (page) => {
      const { status, html } = await page('/XYZ')
      signal(status === 404, `renderPage(server, '/XYZ') returned status ${status}, not 404`)
      signal(app(html).includes('No such station'), 'the 404 page should say "No such station"')
    })
  })
})
