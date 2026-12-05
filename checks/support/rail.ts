// Shared helpers for the checks. They run real Vite builds and real dev
// servers against an exercise folder, the way you would from a terminal.
//
// You do not need to read this file to do the course, but you are welcome
// to: everything here uses Vite's public JavaScript API.
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  build,
  createServer,
  createServerModuleRunner,
  type InlineConfig,
  type Logger,
  type ViteDevServer,
} from 'vite'
import { expect } from 'vitest'

/** The repository root (or the copy of it that `npm run verify` makes). */
export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

/**
 * A check with a plain-English message and no long diff: use it when the
 * thing being tested is a whole file that would flood the report.
 */
export function signal(condition: unknown, message: string): void {
  expect(Boolean(condition), message).toBe(true)
}

/** Absolute path of an exercise folder, e.g. `exercise('ch01/e02-second-platform')`. */
export function exercise(rel: string): string {
  return join(REPO, 'exercises', rel)
}

/** Read a file from an exercise folder. */
export function source(dir: string, file: string): string {
  return readFileSync(join(dir, file), 'utf8')
}

/** The same text with `//` and `/* *\/` comments removed, for code checks. */
export function withoutComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1')
}

/** HTML without `<!-- -->` comments. */
export function withoutHtmlComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '')
}

function configFileIn(dir: string): string | false {
  for (const name of ['vite.config.ts', 'vite.config.js', 'vite.config.mjs', 'vite.config.mts']) {
    if (existsSync(join(dir, name))) return join(dir, name)
  }
  return false
}

/** A logger that records warnings and errors instead of printing them. */
function quietLogger(warnings: string[]): Logger {
  const seen = new Set<string>()
  return {
    info() {},
    warn(msg) {
      warnings.push(msg.trim())
    },
    warnOnce(msg) {
      if (!seen.has(msg)) warnings.push(msg.trim())
      seen.add(msg)
    },
    error(msg) {
      warnings.push(msg.trim())
    },
    clearScreen() {},
    hasErrorLogged() {
      return false
    },
    hasWarned: false,
  }
}

/** Run `fn` with the working directory set to `dir`, like a terminal opened there. */
async function inDirectory<T>(dir: string, fn: () => Promise<T>): Promise<T> {
  const before = process.cwd()
  process.chdir(dir)
  try {
    return await fn()
  } finally {
    process.chdir(before)
  }
}

export interface BuildResult {
  /** Every output file, keyed by its path inside the output folder. */
  files: Map<string, string>
  /** Warnings Vite printed while building. */
  warnings: string[]
  /** The build error, if the build failed. */
  error?: string
  /** One output file, or '' if there is no such file. */
  file(name: string): string
  /** All JavaScript output, joined. */
  js(): string
  /** All CSS output, joined. */
  css(): string
  /** Output file names that match a pattern. */
  names(pattern?: RegExp): string[]
}

export interface BuildOptions {
  /** `--mode`, e.g. 'staging'. */
  mode?: string
  /** Extra inline config, merged over the exercise's own config file. */
  config?: InlineConfig
  /** Directory to run the build from. Defaults to the exercise folder. */
  cwd?: string
  /** Write files to disk instead of keeping them in memory. */
  write?: boolean
}

/**
 * Run a production build of an exercise, the way `vite build` would when
 * run in that folder. Nothing is written to disk unless `write` is set.
 */
export async function buildExercise(dir: string, options: BuildOptions = {}): Promise<BuildResult> {
  const warnings: string[] = []
  const files = new Map<string, string>()
  const configFile = configFileIn(dir)
  let error: string | undefined

  // Vitest runs with NODE_ENV=test. `vite build` in a terminal runs with
  // NODE_ENV=production, so set that for the duration of the build.
  const nodeEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'production'
  try {
    await inDirectory(options.cwd ?? dir, async () => {
      const result = await build({
        configFile,
        // Without a config file there is nothing to say where the project
        // is, so point Vite at the exercise folder.
        ...(configFile ? {} : { root: dir }),
        mode: options.mode,
        logLevel: 'warn',
        customLogger: quietLogger(warnings),
        ...options.config,
        build: { write: options.write ?? false, ...options.config?.build },
      })
      const outputs = Array.isArray(result) ? result : 'output' in result ? [result] : []
      for (const out of outputs) {
        for (const item of out.output) {
          files.set(item.fileName, item.type === 'chunk' ? item.code : String(typeof item.source === 'string' ? item.source : Buffer.from(item.source).toString('utf8')))
        }
      }
    })
  } catch (e) {
    error = e instanceof Error ? e.message : String(e)
  } finally {
    process.env.NODE_ENV = nodeEnv
  }

  const pick = (re: RegExp) => [...files].filter(([name]) => re.test(name)).map(([, text]) => text).join('\n')
  return {
    files,
    warnings,
    error,
    file: (name) => files.get(name) ?? '',
    js: () => pick(/\.m?js$/),
    css: () => pick(/\.css$/),
    names: (pattern) => [...files.keys()].filter((name) => !pattern || pattern.test(name)),
  }
}

/** Remove a folder an earlier build wrote. */
export function clean(path: string): void {
  rmSync(path, { recursive: true, force: true })
}

/**
 * Start a dev server for an exercise without opening a port, run `fn`,
 * then stop it. Use `server.transformRequest(url)` to see what the
 * browser would receive for a URL.
 */
export async function withDevServer<T>(
  dir: string,
  fn: (server: ViteDevServer) => Promise<T>,
  config: InlineConfig = {},
): Promise<T> {
  const warnings: string[] = []
  const configFile = configFileIn(dir)
  return inDirectory(dir, async () => {
    const server = await createServer({
      configFile,
      ...(configFile ? {} : { root: dir }),
      logLevel: 'warn',
      customLogger: quietLogger(warnings),
      ...config,
      server: { middlewareMode: true, ws: false, watch: null, ...config.server },
    })
    try {
      return await fn(server)
    } finally {
      await server.close()
    }
  })
}

/** What the dev server sends the browser for one URL, e.g. '/src/main.ts'. */
export async function servedCode(dir: string, url: string): Promise<string> {
  return withDevServer(dir, async (server) => {
    const result = await server.transformRequest(url)
    return result?.code ?? ''
  })
}

export interface HotRunner {
  /** Import a module through the dev server, as the browser would. */
  load<T = Record<string, unknown>>(url: string): Promise<T>
  /**
   * Pretend a file was saved: send the same hot update the dev server would.
   * Resolves to what the dev server decided: 'update' if a module accepted
   * the change, 'full-reload' if the page would have reloaded.
   */
  save(file: string): Promise<'update' | 'full-reload' | 'none'>
}

/**
 * Run modules through a real dev server with hot module replacement, in
 * Node instead of a browser. `save(file)` triggers the hot update that
 * saving the file would.
 */
export async function withHotRunner<T>(dir: string, fn: (hot: HotRunner) => Promise<T>): Promise<T> {
  return withDevServer(dir, async (server) => {
    const env = server.environments.ssr
    const runner = createServerModuleRunner(env, { hmr: { logger: false } })
    // Note what the dev server sends after each save.
    const sent: string[] = []
    const send = env.hot.send.bind(env.hot)
    env.hot.send = ((...args: unknown[]) => {
      const payload = args[0] as { type?: string } | string
      if (typeof payload === 'object' && payload.type) sent.push(payload.type)
      return (send as (...a: unknown[]) => void)(...args)
    }) as typeof send
    try {
      return await fn({
        load: (url) => runner.import(url),
        async save(file) {
          const [mod] = env.moduleGraph.getModulesByFile(join(dir, file)) ?? []
          if (!mod) throw new Error(`${file} has not been loaded yet, so there is nothing to update.`)
          sent.length = 0
          await env.reloadModule(mod)
          // Give the update a moment to reach the runner and run.
          await new Promise((done) => setTimeout(done, 50))
          if (sent.includes('full-reload')) return 'full-reload'
          return sent.includes('update') ? 'update' : 'none'
        },
      })
    } finally {
      await runner.close()
    }
  })
}

/** A stand-in for one element on the page, for code run with `withHotRunner`. */
export interface FakeElement {
  innerHTML: string
  textContent: string
  /** How many times innerHTML or textContent has been set. */
  writes: number
  /** A click handler the code assigned, if any. */
  onclick: (() => void) | null
  /** Call the click handler, as a click would. */
  click(): void
  addEventListener(): void
}

export interface FakePage {
  /** The element a selector returned, or undefined if nothing asked for it. */
  element(selector: string): FakeElement | undefined
  /** How many times the code has called `document.querySelector`. */
  queries: number
  /** Take the fake `document` away again. */
  remove(): void
}

/**
 * Just enough of `document` for the exercises' modules to run in Node:
 * `querySelector` returns an element that records what is written to it.
 */
export function fakePage(): FakePage {
  const elements = new Map<string, FakeElement>()
  const page = {
    queries: 0,
    element: (selector: string) => elements.get(selector),
    remove: () => {
      delete (globalThis as { document?: unknown }).document
    },
  }
  const make = (): FakeElement => {
    let html = ''
    const el = {
      writes: 0,
      get innerHTML() {
        return html
      },
      set innerHTML(value: string) {
        html = value
        el.writes++
      },
      get textContent() {
        return html
      },
      set textContent(value: string) {
        html = value
        el.writes++
      },
      onclick: null as (() => void) | null,
      click() {
        el.onclick?.()
      },
      addEventListener() {},
    }
    return el
  }
  ;(globalThis as { document?: unknown }).document = {
    querySelector(selector: string) {
      page.queries++
      if (!elements.has(selector)) elements.set(selector, make())
      return elements.get(selector)
    },
  }
  return page
}

export interface Served {
  /** Request a path from the running server, e.g. get('/planner'). */
  get(path: string): Promise<Response>
  /** The built files, as `buildExercise` returns them. */
  build: BuildResult
}

/**
 * Build an exercise to a temporary folder (public/ included), start the
 * exercise's own `server.mjs` on it, run `fn`, and stop the server.
 */
export async function withStationServer<T>(dir: string, fn: (served: Served) => Promise<T>): Promise<T> {
  const { mkdtempSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { pathToFileURL } = await import('node:url')
  const dist = mkdtempSync(join(tmpdir(), 'northern-heights-dist-'))
  try {
    const build = await buildExercise(dir, { write: true, config: { build: { outDir: dist, emptyOutDir: true } } })
    if (build.error) throw new Error(`The build failed: ${build.error}`)
    const server = await import(`${pathToFileURL(join(dir, 'server.mjs')).href}?t=${Date.now()}`)
    const http = server.createStationServer(dist) as import('node:http').Server
    await new Promise<void>((done) => http.listen(0, '127.0.0.1', done))
    const { port } = http.address() as import('node:net').AddressInfo
    try {
      return await fn({ build, get: (path) => fetch(`http://127.0.0.1:${port}${path}`) })
    } finally {
      http.closeAllConnections()
      await new Promise((done) => http.close(done))
    }
  } finally {
    clean(dist)
  }
}

// ------------------------------------------------------------ test runs
// From Part 3 on, you write the tests. A check then runs your tests the
// way you would, with `npx vitest run` in the exercise folder, on a copy
// of the folder. Some checks also break the code in the copy on purpose
// (a "mutant"), and expect at least one of your tests to fail: a test that
// cannot fail cannot warn anyone.

export interface TestResult {
  /** The test file, relative to the exercise folder. */
  file: string
  /** The test's full name: describe blocks, then the test. */
  name: string
  status: 'passed' | 'failed' | 'skipped' | 'pending' | 'todo' | 'disabled'
}

export interface TestRun {
  /** Vitest exited with code 0. */
  ok: boolean
  /** The test files that ran, relative to the exercise folder. */
  files: string[]
  tests: TestResult[]
  passed: TestResult[]
  failed: TestResult[]
  /** Everything Vitest printed. */
  output: string
  /** The files asked for with `read`, as Vitest left them (undefined if missing). */
  read: Record<string, string | undefined>
}

export interface TestRunOptions {
  /** Files to change in the copy before running: new contents, or a function of the old. */
  change?: Record<string, string | ((code: string) => string)>
  /** Extra command-line arguments for `vitest run`. */
  args?: string[]
  /** Extra environment variables. */
  env?: Record<string, string>
  /** Files to read from the copy after the run, such as a coverage summary. */
  read?: string[]
  /**
   * Arguments for one `vitest run` in the copy before `change` is applied,
   * such as `['--update']` to make screenshots on this machine to compare against.
   */
  prepare?: string[]
}

/** Vitest's command-line script, wherever node_modules is. */
function vitestBin(): string {
  const require = createRequire(import.meta.url)
  return join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs')
}

/** Run `npx vitest run` in a copy of an exercise folder. */
export async function runTests(dir: string, options: TestRunOptions = {}): Promise<TestRun> {
  const { cpSync, mkdirSync, writeFileSync } = await import('node:fs')
  const { spawn } = await import('node:child_process')
  const { relative } = await import('node:path')
  const runs = join(REPO, '.signal', 'runs')
  mkdirSync(runs, { recursive: true })
  const copy = join(runs, `${dir.split(/[\\/]/).pop()}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`)
  cpSync(dir, copy, { recursive: true, filter: (src) => !/[\\/](dist|node_modules|coverage|\.vitest)([\\/]|$)/.test(src.slice(dir.length)) })
  try {
    const report = join(copy, '.vitest-report.json')
    // The check itself runs inside Vitest: leave its settings behind.
    const env: Record<string, string> = {}
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && !/^(VITEST|TEST$|NODE_OPTIONS$)/.test(key)) env[key] = value
    }
    env.FORCE_COLOR = '0'
    Object.assign(env, options.env)
    const vitest = (args: string[]) =>
      new Promise<{ code: number | null; text: string }>((done) => {
        const child = spawn(process.execPath, [vitestBin(), 'run', ...args], { cwd: copy, env })
        let text = ''
        child.stdout.on('data', (d) => (text += d))
        child.stderr.on('data', (d) => (text += d))
        child.on('close', (code) => done({ code, text }))
      })
    if (options.prepare) await vitest(options.prepare)
    for (const [file, change] of Object.entries(options.change ?? {})) {
      const path = join(copy, file)
      const before = existsSync(path) ? readFileSync(path, 'utf8') : ''
      writeFileSync(path, typeof change === 'function' ? change(before) : change)
    }
    const output = await vitest(['--reporter=default', '--reporter=json', `--outputFile.json=${report}`, ...(options.args ?? [])])
    const tests: TestResult[] = []
    const files: string[] = []
    if (existsSync(report)) {
      for (const file of JSON.parse(readFileSync(report, 'utf8')).testResults ?? []) {
        const rel = relative(copy, file.name).split('\\').join('/')
        files.push(rel)
        for (const t of file.assertionResults ?? []) {
          tests.push({ file: rel, name: [...(t.ancestorTitles ?? []), t.title].join(' > '), status: t.status })
        }
      }
    }
    const read: Record<string, string | undefined> = {}
    for (const file of options.read ?? []) {
      const path = join(copy, file)
      read[file] = existsSync(path) ? readFileSync(path, 'utf8') : undefined
    }
    return {
      ok: output.code === 0,
      files,
      tests,
      passed: tests.filter((t) => t.status === 'passed'),
      failed: tests.filter((t) => t.status === 'failed'),
      output: output.text,
      read,
    }
  } finally {
    clean(copy)
  }
}

/**
 * A change for `runTests`: replace `from` with `to` in a file. Fails the
 * check if `from` is not there, which means the file has been edited when
 * the exercise asked you to leave it alone.
 */
export function mutate(from: string, to: string): (code: string) => string {
  return (code) => {
    signal(code.includes(from), `this check expects the code under test to be unchanged, but it no longer contains: ${from}`)
    if (code.split(from).length > 2) throw new Error(`mutate: ${JSON.stringify(from)} occurs more than once`)
    return code.replace(from, to)
  }
}

/**
 * Environment variables for `runTests` that make any real network request
 * from a test throw at once. A test that should have used a stand-in for
 * `fetch`, and did not, fails with "a test tried to use the real network".
 */
export async function noNetwork(): Promise<Record<string, string>> {
  const { mkdirSync, writeFileSync } = await import('node:fs')
  const { pathToFileURL } = await import('node:url')
  const dir = join(REPO, '.signal')
  mkdirSync(dir, { recursive: true })
  const guard = join(dir, 'no-network.mjs')
  writeFileSync(
    guard,
    "globalThis.fetch = async (url) => { throw new Error(`a test tried to use the real network: ${url}`) }\n",
  )
  return { NODE_OPTIONS: `--import=${pathToFileURL(guard).href}` }
}
