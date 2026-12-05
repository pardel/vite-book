import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * The whole page for a URL, in the dev server:
 *
 * 1. read index.html;
 * 2. let Vite transform it, as it would for the browser (this adds its
 *    client script and runs every plugin's transformIndexHtml);
 * 3. load src/entry-server.ts through Vite, so that TypeScript, aliases
 *    and plugins work as they do in the browser, and call its render();
 * 4. put the result where <!--app-html--> is.
 *
 * @param {import('vite').ViteDevServer} server
 * @param {string} url
 * @returns {Promise<{ status: number, html: string }>}
 */
export async function renderPage(server, url) {
  return { status: 500, html: '' }
}
