import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, dirname, join, relative } from 'node:path'
import { REPO } from './rail'

// Helpers for Part 5, where the checks run Vite+'s `vp` the way you would
// in a terminal. They always work on a copy of the exercise, so that `vp
// check --fix`, a cache or a build never changes your files.

export interface Vp {
  code: number | null
  output: string
}

/** vite-plus's command-line script, wherever node_modules is. */
function vpBin(): string {
  const require = createRequire(import.meta.url)
  return join(dirname(require.resolve('vite-plus/package.json')), 'bin/vp')
}

/**
 * A copy of an exercise inside the course folder, so that it finds
 * node_modules. The copy is in a folder git ignores, and Oxlint and Oxfmt
 * skip ignored files, so the copy gets an empty .git folder of its own:
 * that makes it the top of a repository, as your project would be.
 */
export function controlCopy(dir: string, name = 'control'): string {
  const runs = join(REPO, '.signal', 'runs')
  mkdirSync(runs, { recursive: true })
  const copy = mkdtempSync(join(runs, `${name}-`))
  cpSync(dir, copy, {
    recursive: true,
    filter: (src) => !/[\\/](node_modules|dist|\.vite)([\\/]|$)/.test(src.slice(dir.length)),
  })
  mkdirSync(join(copy, '.git'))
  linkWorkspace(copy)
  return copy
}

/** Run `npx vp <args>` in a folder. */
export function vp(dir: string, args: string[], env: Record<string, string | undefined> = {}): Vp {
  const clean: Record<string, string | undefined> = { ...process.env }
  // vp prints a shorter format for AI agents. The checks read what you see.
  for (const name of ['CLAUDECODE', 'AI_AGENT', 'CI', 'GITHUB_ACTIONS', 'FORCE_COLOR']) delete clean[name]
  // Scripts and tasks that run `vp` find it on the PATH, as they would
  // after npm install: node_modules/.bin, wherever node_modules is.
  const bin = join(dirname(dirname(vpBin())), '..', '.bin')
  const result = spawnSync(process.execPath, [vpBin(), ...args], {
    cwd: dir,
    env: { ...clean, NO_COLOR: '1', ...env, PATH: `${bin}${delimiter}${clean.PATH ?? ''}` },
    encoding: 'utf8',
    timeout: 120_000,
  })
  return { code: result.status, output: `${result.stdout}${result.stderr}` }
}

/** The last lines of vp's output, for a message. */
export function tail(run: Vp, lines = 12): string {
  return run.output.trim().split('\n').slice(-lines).join('\n')
}

/**
 * What `vp install` (or `pnpm install`) does for a workspace's own packages:
 * link each `workspace:*` dependency into the package's node_modules. Nothing
 * is downloaded.
 */
export function linkWorkspace(root: string): void {
  const workspace = join(root, 'pnpm-workspace.yaml')
  if (!existsSync(workspace)) return
  const globs = [...readFileSync(workspace, 'utf8').matchAll(/^\s*-\s*['"]?([^'"\s]+)/gm)].map((m) => m[1])
  const folders = globs.flatMap((glob) => {
    const base = join(root, glob.replace(/\/\*$/, ''))
    if (!glob.endsWith('/*')) return [base]
    return existsSync(base) ? readdirSync(base).map((name) => join(base, name)) : []
  })
  const packages = new Map<string, string>()
  for (const folder of [root, ...folders]) {
    const file = join(folder, 'package.json')
    if (existsSync(file)) packages.set(JSON.parse(readFileSync(file, 'utf8')).name, folder)
  }
  for (const folder of packages.values()) {
    const pkg = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }
    for (const [name, range] of Object.entries(deps)) {
      const target = packages.get(name)
      if (!target || !String(range).startsWith('workspace:')) continue
      const link = join(folder, 'node_modules', name)
      if (existsSync(link)) continue
      mkdirSync(dirname(link), { recursive: true })
      symlinkSync(relative(dirname(link), target), link, 'dir')
    }
  }
}

/** Write a file into a copy. */
export function put(copy: string, file: string, text: string): void {
  mkdirSync(dirname(join(copy, file)), { recursive: true })
  writeFileSync(join(copy, file), text)
}

/** Read a JSON file from a folder. */
export function json<T = Record<string, any>>(dir: string, file: string): T {
  return JSON.parse(readFileSync(join(dir, file), 'utf8'))
}
