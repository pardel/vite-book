import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { ViteDevServer } from 'vite'
import { withDevServer } from './rail'

export interface Page {
  status: number
  html: string
}

/** Import a file from an exercise afresh, as Node would. */
export async function fresh<T = Record<string, unknown>>(dir: string, file: string): Promise<T> {
  return import(`${pathToFileURL(join(dir, file)).href}?t=${Date.now()}${Math.random()}`)
}

/**
 * Start the exercise's dev server the way its server/dev.js does
 * (middleware mode, appType 'custom'), and render pages with its own
 * server/page.js.
 */
export async function withPages<T>(dir: string, fn: (page: (url: string) => Promise<Page>, server: ViteDevServer) => Promise<T>): Promise<T> {
  const { renderPage } = await fresh<{ renderPage: (s: ViteDevServer, url: string) => Promise<Page> }>(dir, 'server/page.js')
  return withDevServer(dir, (server) => fn((url) => renderPage(server, url), server), { appType: 'custom' })
}

/** Vite's command-line script, wherever node_modules is. */
function viteBin(): string {
  const require = createRequire(import.meta.url)
  return join(dirname(require.resolve('vite/package.json')), 'bin/vite.js')
}

/** Run `npx vite <args>` in an exercise folder, as you would in a terminal. */
export function viteCli(dir: string, args: string[]): { code: number | null; output: string } {
  const result = spawnSync(process.execPath, [viteBin(), ...args], {
    cwd: dir,
    env: { ...process.env, NODE_ENV: 'production', FORCE_COLOR: '0' },
    encoding: 'utf8',
  })
  return { code: result.status, output: `${result.stdout}${result.stderr}` }
}

/** The text inside <main id="app">…</main>. */
export function app(html: string): string {
  return html.match(/<main id="app">([\s\S]*?)<\/main>/)?.[1] ?? ''
}
