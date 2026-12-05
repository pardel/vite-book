import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
import { describe, test } from 'vitest'
import { buildSite, lineCopy } from '../support/line'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch32/northern-heights')

describe('32.5 The preview banner', () => {
  test('the public site has no preview banner', () => {
    const copy = lineCopy(dir)
    try {
      signal(!buildSite(copy).html.includes('Preview:'), 'the built index.html says "Preview: these times are not final." The public site shows it on opening day')
    } finally {
      clean(copy)
    }
  })

  test('the dev server still shows it', async () => {
    const copy = lineCopy(dir)
    const site = join(copy, 'apps', 'site')
    const server = await createServer({ root: site, configFile: join(site, 'vite.config.ts'), logLevel: 'silent', server: { middlewareMode: true, ws: false } })
    try {
      const html = await server.transformIndexHtml('/', readFileSync(join(site, 'index.html'), 'utf8'))
      signal(html.includes('Preview:'), 'the dev server no longer shows the preview banner: keep it for the people writing the site')
    } finally {
      await server.close()
      clean(copy)
    }
  })
})
