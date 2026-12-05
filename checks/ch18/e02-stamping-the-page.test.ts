import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'vitest'
import { buildExercise, exercise, signal, withDevServer } from '../support/rail'

const dir = exercise('ch18/e02-stamping-the-page')
const head = (html: string) => html.split(/<\/head>/i)[0]
const META = /<meta\s+name="northern-heights:edition"\s+content="2027\.1"\s*\/?>/
const LINK = /<link\s+rel="preconnect"\s+href="https:\/\/feed\.northern-heights\.example"\s*\/?>/

function stamped(html: string, where: string): void {
  signal(META.test(head(html)), `${where}: there is no <meta name="northern-heights:edition" content="2027.1"> in the <head>`)
  signal(LINK.test(head(html)), `${where}: there is no <link rel="preconnect" href="https://feed.northern-heights.example"> in the <head>`)
  signal((html.match(/northern-heights:edition/g) ?? []).length === 1, `${where}: the edition appears more than once`)
}

describe('18.2 Stamping the page', () => {
  test('the dev server stamps the page', async () => {
    const html = await withDevServer(dir, (server) => server.transformIndexHtml('/', readFileSync(join(dir, 'index.html'), 'utf8')))
    stamped(html, 'In the dev server')
  })

  test('the build stamps the page', async () => {
    const result = await buildExercise(dir)
    signal(!result.error, `vite build failed: ${result.error}`)
    stamped(result.file('index.html'), 'In the built index.html')
    signal(result.file('index.html').includes('<h1>The Northern Heights Line</h1>'), 'the body of the page has changed')
  })
})
