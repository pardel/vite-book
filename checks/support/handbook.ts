import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { REPO, clean } from './rail'

export interface Handbook {
  /** The build error, if the build failed. */
  error?: string
  /** A built page, e.g. 'signals.html', or '' if there is none. */
  page(name: string): string
  /** Every file the build wrote, relative to the output folder. */
  files: string[]
}

/** A copy of an exercise, inside the course folder so that it finds node_modules. */
export function copyOf(dir: string): string {
  const runs = join(REPO, '.signal', 'runs')
  mkdirSync(runs, { recursive: true })
  const copy = mkdtempSync(join(runs, 'handbook-'))
  cpSync(dir, copy, { recursive: true, filter: (src) => !/[\\/](node_modules|dist|cache)([\\/]|$)/.test(src.slice(dir.length)) })
  return copy
}

/** `vitepress build` on a copy of an exercise. */
export async function buildHandbook(dir: string): Promise<Handbook> {
  const { build } = await import('vitepress')
  const copy = copyOf(dir)
  const out = join(copy, '.vitepress', 'dist')
  const log = console.log
  const warn = console.warn
  let error: string | undefined
  try {
    console.log = () => {}
    console.warn = () => {}
    await build(copy)
  } catch (e) {
    error = e instanceof Error ? e.message : String(e)
  } finally {
    console.log = log
    console.warn = warn
  }
  const files: string[] = []
  const walk = (folder: string) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name)
      if (entry.isDirectory()) walk(path)
      else files.push(relative(out, path).split('\\').join('/'))
    }
  }
  if (existsSync(out)) walk(out)
  const pages = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(join(out, f), 'utf8')]))
  clean(copy)
  return { error, files, page: (name) => pages.get(name) ?? '' }
}
