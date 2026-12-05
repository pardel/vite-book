import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { controlCopy, tail, vp, type Vp } from './control'
import { signal } from './rail'

// Helpers for Audit 3. The checks work on a copy of the whole line, with the
// workspace linked and the fares library built, as `vp run -r build` would.

/** A copy of the line, with the fares library packed. */
export function lineCopy(dir: string, name = 'line'): string {
  const copy = controlCopy(dir, name)
  const pack = vp(join(copy, 'packages', 'fares'), ['pack'])
  signal(pack.code === 0, `the fares library does not build:\n${tail(pack)}`)
  return copy
}

export interface BuiltSite {
  run: Vp
  html: string
  /** The script index.html loads. */
  entry: string
  /** Every other script in dist/assets, by name. */
  chunks: Map<string, string>
  /** Every file name in dist/assets. */
  assets: string[]
}

/** Run `vp build` in the site, in a copy made by lineCopy. */
export function buildSite(copy: string): BuiltSite {
  const site = join(copy, 'apps', 'site')
  const run = vp(site, ['build'])
  signal(run.code === 0, `the site does not build:\n${tail(run)}`)
  const html = readFileSync(join(site, 'dist', 'index.html'), 'utf8')
  const entryName = html.match(/<script[^>]*src="\/assets\/([^"]+\.js)"/)?.[1]
  const dir = join(site, 'dist', 'assets')
  const assets = existsSync(dir) ? readdirSync(dir) : []
  const chunks = new Map<string, string>()
  for (const name of assets.filter((f) => f.endsWith('.js') && f !== entryName)) chunks.set(name, readFileSync(join(dir, name), 'utf8'))
  return { run, html, entry: entryName ? readFileSync(join(dir, entryName), 'utf8') : '', chunks, assets }
}
