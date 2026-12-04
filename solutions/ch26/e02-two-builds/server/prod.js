import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * The whole page for a URL, from a build: the same steps as the dev
 * server's renderPage, with no Vite in sight.
 *
 * - The template is dist/client/index.html, which the build has already
 *   transformed: it points at the hashed files in dist/client/assets.
 * - render() comes from dist/server/entry-server.js, which is plain
 *   JavaScript that Node can import.
 *
 * @param {string} dist the build's output folder, holding client/ and server/
 * @param {string} url
 * @returns {Promise<{ status: number, html: string }>}
 */
export async function renderProductionPage(dist, url) {
  const template = await readFile(join(dist, 'client/index.html'), 'utf8')
  const { render } = await import(pathToFileURL(join(dist, 'server/entry-server.js')).href)
  const { status, html } = render(url)
  return { status, html: template.replace('<!--app-html-->', html) }
}
